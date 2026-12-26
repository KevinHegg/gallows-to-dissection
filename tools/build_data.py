#!/usr/bin/env python3
"""Rebuild the site's data files from the master workbook.

Usage:
    python3 tools/build_data.py "path/to/COMPREHENSIVE MASTER - Virginia executions and the State Anatomical Board.xlsx"

Download the comprehensive master Google Sheet as .xlsx, run this, then commit the changed files in data/.
The build combines five tabs with tools/hegg-index.csv and the early returns in tools/death-registers.json and writes:

    from "Executions" and "Articles"
    data/site-data.js      everything the page loads (executions and articles)
    data/executions.csv    one record per execution, for download
    data/articles.csv      one record per newspaper article, for download

    from "Certificates"
    data/certificates.js   the death certificates shown on the site
    data/certificates.csv  the same, for download

    from "Appeals"
    data/appeals.js        appellate decisions matched to people
    data/kin.js            relatives, with the names of possible survivors left out
    data/appeals.csv       the same, for download

    from "Pardon review"
    selected trial facts and public sources only, keyed by Execution ID

Other tabs (About, Summary, Follow-up, Appeal leads, Photograph holdings) are for people and are not read.

What is deliberately left out of the public files:
  * newspaper items and executions after the end of the study period
  * links to private Google Drive files
Clip images in clips/ are attached to an article when a file with the matching name exists
and the issue falls within the study period.
"""
import csv
import datetime
import json
import os
import re
import sys

from openpyxl import load_workbook
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAST_YEAR = 1962  # The Board comparison and animated map have a separate endpoint.
BOARD_FROM = '1884-01-28'

# Map placement only: rows whose FIPS is missing or obsolete, matched on the county text.
PLACE_FIPS = {
    'Montgomery': '51121', 'Boydton': '51117', 'Boydton/Suffolk': '51117', 'Lexington': '51163',
    'Fincastle': '51023', 'Bowling Green': '51033', 'Petersburg City': '51730', 'Norfolk City': '51710',
    'Dinwiddie': '51053', 'Henry County': '51089', 'Madison County': '51113', 'Lovingston': '51125',
    'Newcastle': '51045', 'Emporia': '51081', 'Bedford City': '51019', 'King William': '51101',
    'Lynchburg City': '51680', 'Nansemond': '51800',  # modern Suffolk, for plotting only
}

# Corrections that the workbook's derived columns get wrong. Keep this list short and explain each one.
OVERRIDES = {
    # Richmond papers name the Medical College of Virginia; the Staunton Vindicator says the University of Virginia.
    'anat-18950424-unknown-01': {'school': 'Medical College of Virginia (one paper says the University of Virginia)'},
    # Richmond Dispatch and Alexandria Gazette both name the University College of Medicine.
    'anat-19020224-51680-01': {'school': 'University College of Medicine (Richmond)'},
    # Shipped to the University College of Medicine, seized by the Medical College of Virginia, then released.
    'anat-18960703-51147-01': {'school': 'University College of Medicine, then Medical College of Virginia (Richmond)',
                               'outcome': 'Board took custody, later released to family'},
}

SUFFIXES = {'jr', 'jr.', 'sr', 'sr.', 'ii', 'iii'}


def display_name(raw):
    """'Mccue, J., Samuel' -> 'Samuel J. McCue'."""
    parts = [p.strip() for p in str(raw).split(',') if p.strip()]
    if not parts:
        return ''
    last, rest = parts[0], parts[1:]
    suffix = ''
    rest2 = []
    for p in rest:
        if p.lower() in SUFFIXES:
            suffix = p if p.endswith('.') else p + '.'
        else:
            rest2.append(p)
    if len(rest2) == 2 and re.fullmatch(r'[A-Z]\.?', rest2[0]) and len(rest2[1]) > 2:
        rest2 = [rest2[1], rest2[0]]
    last = re.sub(r'^Mc([a-z])', lambda m: 'Mc' + m.group(1).upper(), last)
    name = ' '.join(rest2 + [last]).strip()
    return (name + ' ' + suffix).strip()


def clean(v):
    if v is None:
        return ''
    if isinstance(v, float) and v == int(v):
        return int(v)
    if isinstance(v, str):
        v = public_text(v)
        # Research links in free text as well as in dedicated link columns.
        return re.sub(r'https?://(?:drive|docs)\.google\.com/[^\s)\]]+', '', v).strip()
    return v


READING_CODES = (('excerpt', 'excerpt'), ('summary', 'summary'), ('search', 'search'), ('kevin', 'kevin'), ('quoted', 'quoted'))


def reading_code(value, who):
    """How far an article has been read. Blank = read from the page or the clip.
    Anything else is a lead: the site lists it and never shows it as a transcription."""
    s = str(value or '').strip().lower()
    if not s or s.startswith(('excerpt from page image', 'read', 'yes', 'checked', 'transcribed from clipping', 'selected passages transcribed')):
        return ''
    for start, code in READING_CODES:
        if s.startswith(start):
            return code
    note('value to check', '%s: Reading is "%s". Treated as not yet read. Use blank, Excerpt, Summary only, Search result only, '
         'Kevin Hegg\'s clipping note, or Quoted in.' % (who, value))
    return 'summary'


# Keep the master unchanged. Exports cite indexes in plain text and point to local scans.
ANCESTRY_URL = re.compile(r'https?://(?:[\w-]+\.)*ancestry(?:library)?\.com/[^\s)\]]+', re.I)


def public_citation(match):
    url = match.group()
    record = re.search(r'/collections/(\d+)/(images|records)/([\w-]+)', url)
    if record:
        collection, kind, number = record.groups()
        return f'Ancestry collection {collection}, {kind[:-1]} {number}'
    return 'Ancestry index'


def public_text(value):
    if isinstance(value, str):
        return ANCESTRY_URL.sub(public_citation, value).replace('AncestryLibrary.com', 'Ancestry Library')
    return value


def scan_exists(key):
    path = os.path.join(ROOT, 'img', 'certs', key + '.jpg')
    return os.path.isfile(path) and os.path.getsize(path) > 0


def slug(name):
    s = re.sub(r'\.png$', '', name.strip(), flags=re.I)
    s = re.sub(r'[^A-Za-z0-9]+', '-', s).strip('-').lower()
    return s + '.png'


def read_tab(ws):
    it = ws.iter_rows(values_only=True)
    head = [str(h).strip() if h is not None else '' for h in next(it)]
    out = []
    for row in it:
        if not any(v not in (None, '') for v in row):
            continue
        out.append({h: clean(v) for h, v in zip(head, row) if h})
    return out


def iso(v):
    """A date cell as YYYY-MM-DD text, whether the sheet stored text or a date."""
    if isinstance(v, (datetime.date, datetime.datetime)):
        return v.strftime('%Y-%m-%d')
    return str(v or '').strip()[:10]


def build_certificates(rows, ids):
    out = []
    for r in rows:
        cid = str(r.get('Certificate ID') or '').strip()
        if not cid:
            continue
        eid = str(r.get('Execution ID') or '').strip()
        if eid not in ids:
            print('  certificate', cid, 'points to an execution ID that is not in the Executions tab:', eid)
        lines = []
        for line in str(r.get('Burial and undertaker lines (label | what is written | how)') or '').split('\n'):
            parts = [p.strip() for p in line.split('|')]
            if parts and parts[0]:
                lines.append((parts + ['', ''])[:3])
        size = re.match(r'(\d+)\s*x\s*(\d+)', str(r.get('Line image size') or ''))
        c = {'file': cid, 'eid': eid, 'name': str(r.get('Name on certificate') or '').strip(),
             'date': iso(r.get('Date of death on certificate')), 'kind': str(r.get('Kind') or '').strip().lower(),
             'w': [int(size.group(1)), int(size.group(2))] if size else [1300, 320],
             'form': str(r.get('Form') or '').strip(), 'lines': lines, 'note': str(r.get('Note') or '').strip()}
        if str(r.get('Show first') or '').strip().lower() in ('yes', 'y', 'true', '1'):
            c['key'] = True
        out.append(c)
    with open(os.path.join(ROOT, 'tools', 'death-registers.json')) as source:
        for entry in json.load(source):
            if entry['eid'] in ids and not any(c['eid'] == entry['eid'] for c in out):
                entry['w'] = []
                out.append(entry)
    # A sparse checkout may reuse scan dimensions from the same revision.
    # Never reuse certificate descriptions or assume a new image is present.
    previous = os.environ.get('GTD_CERT_MANIFEST')
    if previous:
        with open(previous) as source:
            layouts = {c['file']: c for c in json.loads(source.read().split(' = ',1)[1].rstrip(';\n'))}
        with open(os.path.join(ROOT,'data','source-assets.csv'), encoding='utf-8-sig') as source:
            assets = {r['File'] for r in csv.DictReader(source)}
    for c in out:
        key = c['file']
        if key == '1961-02-17-bunch':
            for line in c['lines']:
                if line[0].startswith('15.'):
                    line[1] = 'KIN-0035 [withheld]'
        if previous:
            layout = layouts[key]
            suffixes = ['', '-p2'][:layout['images']] + (['-line'] if layout['detail'] else [])
            if (layout['eid'] != c['eid'] or len(layout['sizes']) != layout['images']
                    or any('img/certs/' + key + suffix + '.jpg' not in assets for suffix in suffixes)):
                raise ValueError('Stale certificate inventory for ' + key)
        # Pannell, state file 10584. Compare the first digit of the day in fields 15 and 19.
        if key == '1932-05-20-pannell' and ['Date', '5-31-32', 'handwritten'] in c['lines']:
            c['lines'][c['lines'].index(['Date', '5-31-32', 'handwritten'])][1] = '5-21-32'
            c['note'] = (c['note'] + ' The day in field 19 appears to be 21. An earlier transcription read 31. The filing date in field 15 is May 21.').strip()
        if previous:
            c.update({k:layout[k] for k in ('images','detail','sizes')})
            if not c['detail']:
                c['w'] = []
            continue
        c['images'] = int(scan_exists(key))
        if c['images'] and scan_exists(key + '-p2'):
            c['images'] += 1
        c['detail'] = int(scan_exists(key + '-line'))
        if not c['detail']:
            c['w'] = []
        # Reserve the space before lazy loading so the gallery does not fetch every scan.
        c['sizes'] = []
        for suffix in ('', '-p2')[:c['images']]:
            with Image.open(os.path.join(ROOT, 'img', 'certs', key + suffix + '.jpg')) as scan:
                c['sizes'].append(scan.size)
    out.sort(key=lambda c: c['date'])
    return out


def build_appeals(rows, ids):
    out = []
    for r in rows:
        eid = str(r.get('Execution ID') or '').strip()
        cluster = r.get('CourtListener cluster ID')
        if not eid or cluster in (None, ''):
            continue
        if eid not in ids:
            print('  appeal points to an execution ID that is not in the Executions tab:', eid)
        out.append({'eid': eid, 'who': str(r.get('Name of Offender') or '').strip(), 'case': str(r.get('Case') or '').strip(),
                    'cite': str(r.get('Citation') or '').strip(), 'date': iso(r.get('Decided')),
                    'court': str(r.get('Court') or '').strip(), 'kind': str(r.get('Kind of case') or '').strip(),
                    'cluster': int(float(cluster)),
                    'basis': str(r.get('Basis for the match') or '').strip(), 'note': str(r.get('Note') or '').strip()})
    # Canonical URLs verified against CourtListener cluster metadata; retain the existing link otherwise.
    with open(os.path.join(ROOT, 'tools', 'court-links.json')) as source:
        links = json.load(source)
    for a in out:
        link = links.get(str(a['cluster']), {})
        a['url'] = link.get('url') or 'https://www.courtlistener.com/opinion/%d/opinion/' % a['cluster']
        a['url_checked'] = link.get('checked', '')
    out.sort(key=lambda a: (a['date'], a['who']))
    return out


def write_js(path, var, recs, comment):
    with open(path, 'w') as f:
        f.write('/* ' + comment + ' */\n')
        f.write('window.' + var + ' = [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in recs) + '\n];\n')


def reviewed_family(rows):
    # Match the previously withheld ID, case, relationship and original spelling.
    # Preserve the private transcription and retain every unmatched withholding.
    with open(os.path.join(ROOT, 'tools', 'bunch-review.json')) as src:
        review = json.load(src)
    for r in rows:
        if r.get('Execution ID') != 'anat-19610217-51700-01':
            continue
        key = r.get('Withheld reference ID')
        if key in review:
            item = review.pop(key)
            if (item['name'],item['role']) != (r['Relative'],r['Relationship to him or her']):
                raise ValueError('Reconcile Bunch review ' + key)
            if r.get('Show name on the site') != 'Yes':
                continue
            r['Historical record citations'] = r['Historical record URLs'] = ''
            r['reviewed_sources'] = item['sources']
    if review:
        raise ValueError('Missing Bunch review identifiers')
    return rows


def build_kin(rows, executions, articles):
    """One entry per person with a recorded relative. Only a row marked Yes publishes the relative's name.
    Any other value publishes the relationship, an opaque reference ID and # in place of the name.
    The lookup stays in the private master; the real name stops here."""
    ids = {e['id'] for e in executions}
    known = {a['id'] for a in articles}
    out, hidden, reference_ids = {}, set(), set()
    for r in rows:
        eid = str(r.get('Execution ID') or '').strip()
        if not eid:
            continue
        role = str(r.get('Relationship to him or her') or '').strip()
        name = str(r.get('Relative') or '').strip()
        other = str(r.get('Relative’s execution ID (if also executed)') or '').strip()
        if eid not in ids or not role or (other and other not in ids):
            sys.exit(f'Family relationships: check the row for {eid} {role}')
        show = str(r.get('Show name on the site') or '').strip() == 'Yes'
        if not show and name:
            hidden.add(name)
        k = out.setdefault(eid, {'eid': eid, 'members': [], 'refs': [], 'note': ''})
        m = {'role': role, 'name': name if show else '#'}
        if not show:
            ref = str(r.get('Withheld reference ID') or '').strip()
            if not re.fullmatch(r'KIN-[0-9]{4,}', ref) or ref in reference_ids:
                sys.exit(f'Family relationships: missing or duplicate withheld reference ID for {eid} {role}')
            reference_ids.add(ref)
            m['ref'] = ref
        if show and other:
            m['eid'] = other
        if show and str(r.get('Reading') or '').strip() == 'Uncertain':
            m['unsure'] = 1
        # Original historical-record citations are published only for named, approved relatives.
        # Never copy evidence links for a withheld relative: a linked record may identify them.
        if show and name:
            cites = [s.strip() for s in str(r.get('Historical record citations') or '').splitlines() if s.strip()]
            urls = [s.strip() for s in str(r.get('Historical record URLs') or '').splitlines() if s.strip()]
            if cites or urls:
                if len(cites) != len(urls) or not all(re.fullmatch(
                    r'https://www\.familysearch\.org/ark:/61903/(?:3|1):1:[A-Za-z0-9-]+', u) for u in urls):
                    sys.exit(f'Family relationships: check historical record citations for {eid} {role}')
                m['historical'] = [{'citation': c, 'url': u} for c, u in zip(cites, urls)]
        if show and r.get('reviewed_sources'):
            m['historical'] = r['reviewed_sources']
        k['members'].append(m)
        for s in str(r.get('Sources') or '').split(';'):
            s = s.strip()
            if s == 'Death record':
                k['cert'] = 1
            elif s in known and s not in k['refs']:
                k['refs'].append(s)
        k['note'] = k['note'] or str(r.get('Note shown on the site') or '').strip()
    out['anat-19610217-51700-01']['note'] = ('The 1961 funeral notice names the siblings. William’s birth date and Philadelphia residence match the Social Security Death Index. George’s obituary identifies the family. Emma’s birth date matches her death index entry under Cutchin. Eddie’s funeral notice names both parents and gives Ahoskie as his birthplace. Four other deaths remain unverified.')
    with open(os.path.join(ROOT, 'tools', 'verified-supplements.json')) as src:
        for uid, note in json.load(src)['notes'].items():
            if uid not in ids:
                raise ValueError('Review certificate note ' + uid)
            row = out.setdefault(uid, dict(eid=uid, members=[], refs=[], cert=1))
            if uid in ('anat-19420702-51143-01', 'anat-19611117-51710-01', 'anat-19580606-51760-01'):
                spouse = next((m for m in row['members'] if m['role']=='Wife' and m['name']!='#' and m.get('historical')), None)
                if spouse:
                    row['note'] = next(r['Note shown on the site'] for r in rows if r.get('Execution ID')==uid and r.get('Relative')==spouse['name'])
                    continue
            if 'Public certificate derivative' not in row.get('note', ''):
                row['note'] = note
    recs = [out[e] for e in sorted(out)]
    # An obituary usually prints the survivors' names. Where a relative is withheld, keep the reference off the site.
    for k in recs:
        if any('ref' in m for m in k['members']):
            k['note'] = ' '.join(x for x in re.split(r'(?<=[.;]) ', k['note']) if not re.search(r'obituar|surviving|living status', x, re.I))
    text = json.dumps(recs, ensure_ascii=False).lower()
    if any(n.lower() in text for n in hidden):
        sys.exit('Family relationships: a withheld name also appears in a visible name or note. Nothing was written.')
    return recs


def check_withheld(rows, articles):
    """Stop if an article about a person prints the name of a relative marked Withhold. Black the name out in the
    clipping image and use the person's opaque [KIN-0000] reference ID in tools/index-readings.json or in the Articles tab."""
    hidden = {}
    for r in rows:
        name = str(r.get('Relative') or '').strip()
        if name and str(r.get('Show name on the site') or '').strip() != 'Yes':
            hidden.setdefault(str(r.get('Execution ID') or '').strip(), []).append(name.lower())
    for a in articles:
        said = json.dumps(a, ensure_ascii=False).lower()
        if any(n in said for n in hidden.get(a['eid'], [])):
            sys.exit('Article ' + a['id'] + ' prints the name of a relative marked Withhold. Nothing was written.')


def write_csv(path, recs):
    if not recs:
        return
    with open(path, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(recs[0].keys()), extrasaction='ignore')
        w.writeheader()
        w.writerows(recs)


CUTOFF_YEAR = 1948          # same as CUTOFF_YEAR in js/app.js; used only for the build report
CHAIR_FROM = '1908-10-13'   # first electrocution; before it every execution was a hanging

# Headings the build cannot work without. Everything else is optional.
REQUIRED = {
    'Executions': ['ID', 'Name of Offender', 'Execution date', 'Sent to Anatomical Board'],
    'Articles': ['Article ID', 'Newspaper', 'Issue date'],
}
ARTICLE_TYPES = [
    'Report of the execution', 'Report before the execution', 'Editorial or comment on this case',
    'Editorial / law and policy', 'Other body (not an execution)', 'Lynching victim (not a legal execution)',
    'Unresolved (passage not captured by Muse)', 'Report of commutation (not an execution)',
    'Report of a case that ended in a pardon (not an execution)',
]
MONTHS = {m: i + 1 for i, m in enumerate(
    ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'])}

SCHOOL_NAME = {'uva': 'University of Virginia', 'mcv': 'Medical College of Virginia',
               'ucm': 'University College of Medicine (Richmond)'}

NOTES = []   # things a person should look at, printed at the end and saved in data/build-report.txt


def note(kind, msg):
    NOTES.append((kind, msg))


def norm_date(v):
    """A date cell as YYYY-MM-DD text. Accepts a real date, ISO text, 4/24/1895 or April 24, 1895.
    A year, or a year and month, is kept as far as it goes. Anything else comes back unchanged."""
    if isinstance(v, (datetime.date, datetime.datetime)):
        return v.strftime('%Y-%m-%d')
    t = str(v if v is not None else '').strip().lstrip("'")
    if not t:
        return ''
    m = re.fullmatch(r'(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T].*)?', t)
    if m:
        return '%s-%02d-%02d' % (m.group(1), int(m.group(2)), int(m.group(3)))
    m = re.fullmatch(r'(\d{1,2})/(\d{1,2})/(\d{4})', t)
    if m:
        return '%s-%02d-%02d' % (m.group(3), int(m.group(1)), int(m.group(2)))
    m = re.fullmatch(r'([A-Za-z]{3})[a-z]*\.? (\d{1,2}),? (\d{4})', t)
    if m and m.group(1).lower() in MONTHS:
        return '%s-%02d-%02d' % (m.group(3), MONTHS[m.group(1).lower()], int(m.group(2)))
    if re.fullmatch(r'\d{4}(-\d{2})?', t):
        return t
    if re.fullmatch(r'\d{4}\.0', t):
        return t[:4]
    return t


def norm_status(v, who):
    t = str(v if v is not None else '').strip().lower()
    if t in ('yes', 'y', 'sent', 'true', '1'):
        return 'Yes'
    if t in ('no', 'n', 'not sent', 'buried', 'false', '0'):
        return 'No'
    if t in ('', 'unknown', 'no data', '?', 'none', 'not found'):
        return 'Unknown'
    if t in ('maybe', 'uncertain', 'possibly', 'probably'):
        return 'Maybe'
    if t.startswith('conflict'):
        return 'Conflicting'
    note('value not understood', '%s: "Sent to Anatomical Board" is "%s"; counted as Unknown. Use Yes, No, Unknown, Maybe or Conflicting.' % (who, v))
    return 'Unknown'


def norm_race(v, who):
    raw = str(v if v is not None else '').strip()
    t = raw.lower()
    if t in ('black', 'b', 'negro', 'colored', 'coloured', 'african american', 'african-american'):
        return 'Black'
    if t in ('white', 'w', 'caucasian'):
        return 'White'
    if t in ('', '?', 'unknown', 'not recorded', 'no data'):
        return 'unknown' if t else ''
    note('value to check', '%s: race is "%s"; kept as written. The charts compare Black and White and set other values apart.' % (who, raw))
    return raw


def norm_sex(v):
    t = str(v if v is not None else '').strip().lower()
    return 'Female' if t in ('f', 'female', 'woman') else 'Male' if t in ('m', 'male', 'man') else str(v or '').strip()


def school_key(school):
    s = school.lower()
    if s.startswith('university of virginia') or re.match(r'(uva|u\.? ?va\.?|univ\.? of v)', s):
        return 'uva'
    if re.search(r'medical college of virginia|m\.c\.v\.', s) and 'undertaker' in s:
        return 'mcv'
    if s.startswith('medical college of virginia') or re.match(r'mcv\b', s):
        return 'mcv'
    if s.startswith('university college of medicine') or re.match(r'ucm\b', s):
        return 'ucm'
    if 'medical college' in s:
        return 'college'
    if 'anatomical board' in s:
        return 'board'
    return ''


def read_previous(path):
    """The data the site had before this build, for the report. None on a first build."""
    try:
        with open(path) as f:
            t = f.read()
        return json.loads(t[t.index('{'):t.rindex('}') + 1])
    except (OSError, ValueError):
        return None


def headline(execs):
    v = [e for e in execs if 1880 <= e['year'] <= CUTOFF_YEAR]
    return [('executions 1880 through %d' % CUTOFF_YEAR, len(v)),
            ('Board or medical school', sum(e['status'] == 'Yes' for e in v)),
            ('other disposition', sum(e['status'] == 'No' for e in v)),
            ('unknown', sum(e['status'] not in ('Yes', 'No') for e in v)),
            ('all records, every year', len(execs))]


def build_next_steps(wb, executions):
    """data/next-steps.js, next-steps.csv and execution-files.csv, for next-steps.html.

    The "Next steps" tab lists the records that someone still has to request. The box list of execution files
    comes from the Library of Virginia lines in each person's research notes. The private note is never written."""
    known = {e['id']: e for e in executions}
    files = []
    for e in executions:
        for m in re.finditer(r'Library of Virginia, 41558, II\.E\.? No\. (\d+)(.*?)Box (\d+), Folder (\d+)', e['notes']):
            title = re.sub(r'^\s*[-–.]\s*', '', m[2]).strip().rstrip('.').strip()
            files.append({'no': int(m[1]), 'title': title, 'box': int(m[3]), 'folder': int(m[4]), 'id': e['id'],
                          'name': e['name'], 'date': e['date'], 'pardon': int(bool(e.get('pardon_review')))})
    files.sort(key=lambda f: (f['box'], f['folder'], f['no']))
    steps = []
    if 'Next steps' in wb.sheetnames:
        for r in read_tab(wb['Next steps']):
            v = lambda h: str(r.get(h) or '').strip()
            if not v('ID') or v('Show on site') != 'Yes':
                continue
            ids = [x.strip() for x in v('Execution IDs').split('|') if x.strip()]
            for x in ids:
                if x not in known:
                    sys.exit('Next steps %s: no execution has the ID %s.' % (v('ID'), x))
            if v('Kind') == 'Record' and v('Status') not in ('Not yet asked', 'Asked', 'Received'):
                sys.exit('Next steps %s: Status must be "Not yet asked", "Asked" or "Received".' % v('ID'))
            if v('Status') != 'Not yet asked' and v('Kind') == 'Record' and not norm_date(v('Date asked')):
                sys.exit('Next steps %s: give the date asked.' % v('ID'))
            link = v('Catalog link')
            if link and (not link.startswith('https://') or 'google.com' in link):
                sys.exit('Next steps %s: that link cannot go on the site.' % v('ID'))
            steps.append({'id': v('ID'), 'kind': v('Kind'), 'place': v('Institution'), 'group': re.sub(r'^\d+\.\s*', '', v('Group')),
                          'title': v('Title'), 'people': ids, 'ask': v('What to ask for'), 'where': v('Where it is'),
                          'form': v('Form'), 'why': v('What it could show'), 'status': v('Status'),
                          'asked': norm_date(v('Date asked')) if v('Date asked') else '', 'link': link})
    data = os.path.join(ROOT, 'data')
    with open(os.path.join(data, 'next-steps.js'), 'w', encoding='utf-8') as f:
        f.write('/* Generated by tools/build_data.py from the "Next steps" tab. Do not edit by hand. */\n')
        f.write('window.GTD_NEXT = ' + json.dumps({'names': {x: known[x]['name'] for s in steps for x in s['people']}, 'steps': steps, 'files': files}, ensure_ascii=False).replace('}, {', '},\n{') + ';\n')
    with open(os.path.join(data, 'next-steps.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['ID', 'Institution', 'Group', 'Record', 'People', 'What to ask for', 'Where it is', 'Form', 'What it could show', 'Status', 'Date asked', 'Catalog link'])
        for s in steps:
            if s['kind'] == 'Record':
                w.writerow([s['id'], s['place'], s['group'], s['title'], '; '.join('%s (%s)' % (known[x]['name'], known[x]['date']) for x in s['people']),
                            s['ask'], s['where'], s['form'], s['why'], s['status'], s['asked'], s['link']])
    with open(os.path.join(data, 'execution-files.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f)
        w.writerow(['Collection', 'Box', 'Folder', 'File no.', 'Title in the catalog', 'Name on this site', 'Execution date', 'In the pardon review'])
        for x in files:
            w.writerow(['Library of Virginia, accession 41558, series II.E', x['box'], x['folder'], x['no'], x['title'], x['name'], x['date'], 'Yes' if x['pardon'] else ''])
    return steps, files


def build_report(old, executions, articles):
    """What this build changed on the site, and what a person should look at."""
    out = ['Build of %s' % datetime.date.today().isoformat(), '']
    was = {e['id']: e for e in (old or {}).get('executions', [])}
    was_art = {a['id']: a for a in (old or {}).get('articles', [])}
    now = {e['id']: e for e in executions}
    out.append('THE NUMBERS ON THE SITE')
    before = dict(headline(list(was.values()))) if old else {}
    for label, n in headline(executions):
        b = before.get(label)
        out.append('  %-32s %4d%s' % (label, n, '' if b is None or b == n else '   (was %d)' % b))
    na, nb = len(articles), len(was_art)
    out.append('  %-32s %4d%s' % ('newspaper catalog rows', na, '' if not old or na == nb else '   (was %d)' % nb))
    if old:
        added = [e for e in executions if e['id'] not in was]
        gone = [e for e in was.values() if e['id'] not in now]
        moved = [(was[e['id']], e) for e in executions if e['id'] in was and was[e['id']]['status'] != e['status']]
        school = [(was[e['id']], e) for e in executions if e['id'] in was and was[e['id']]['status'] == e['status']
                  and was[e['id']].get('school') != e['school']]
        new_art = [a for a in articles if a['id'] not in was_art]
        out += ['', 'WHAT CHANGED SINCE THE LAST BUILD']
        if not (added or gone or moved or school or new_art or len(was_art) != len(articles)):
            out.append('  Nothing that changes a number.')
        for e in added:
            out.append('  new person: %s, %s, %s: %s' % (e['name'], e['date'], e['county'] or 'county not given', e['status']))
        for e in gone:
            out.append('  removed: %s, %s (%s)' % (e['name'], e['date'], e['id']))
        for a, b in moved:
            out.append('  body status changed: %s, %s: %s -> %s' % (b['name'], b['date'], a['status'], b['status']))
        for a, b in school:
            out.append('  destination changed: %s, %s: "%s" -> "%s"' % (b['name'], b['date'], a.get('school', ''), b['school']))
        if new_art:
            by = {}
            for a in new_art:
                by[a['by'] or 'no finder given'] = by.get(a['by'] or 'no finder given', 0) + 1
            out.append('  new articles: %d (%s)' % (len(new_art), '; '.join('%s: %d' % kv for kv in sorted(by.items()))))
        lost_art = [i for i in was_art if i not in {a['id'] for a in articles}]
        if lost_art:
            out.append('  articles removed: %s' % ', '.join(lost_art[:20]))
    out += ['', 'TO LOOK AT']
    if not NOTES:
        out.append('  Nothing.')
    kinds = []
    for k, _ in NOTES:
        if k not in kinds:
            kinds.append(k)
    for k in kinds:
        out.append('  %s:' % k)
        out += ['    - ' + m for kk, m in NOTES if kk == k]
    return '\n'.join(out) + '\n'


def add_readings(articles):
    # Preserve subsequent master edits. Apply only against the specific scan and old passage.
    with open(os.path.join(ROOT, 'tools', 'transcripts.json'), encoding='utf-8') as inp:
        readings = json.load(inp)
    for a in articles:
        r = readings.get(a['id'])
        if (r and not a['withheld'] and a['clip'] == r['clip'] and
                a['text'] == r['previous'] and not a['chk']):
            if r.get('partial'):
                a.update(text=r['text'], extract=1, notes=r['notes'], partial_note=r['partial'])
                a['by'] += ' | ChatGPT (clipping and transcription)'
                continue
            a.update(text=r['text'], extract=0)
            if a['id'] == 'A0038':
                a['by'] += ' | ChatGPT (clipping and transcription)'
                a['notes'] = ('Page 2, column 2. The State quotes the Lynchburg Advance in the second paragraph. '
                              'Cropped from the saved Virginia Chronicle page capture and corrected for horizontal compression.')
            a['notes'] += ' Complete article transcribed from the scan with AI assistance. Line breaks normalized.'


def include_hegg_index(articles, executions):
    """Resolve each earlier index ID once. A shared page can belong to several records."""
    people = {e['id']: e['name'] for e in executions}
    original = {a['id']: a for a in articles}
    groups, seen = {}, set()
    with open(os.path.join(ROOT, 'tools', 'hegg-index.csv'), encoding='utf-8', newline='') as src:
        for row in csv.DictReader(src):
            key = row['index_id']
            ids = row['record_ids'].split()
            if int(row['date'][:4]) > LAST_YEAR:
                continue
            if not key or key in seen or not ids or len(ids) != len(set(ids)):
                raise ValueError('Check index ID or person links for ' + key)
            if [people.get(p) for p in ids] != row['people'].split(' | '):
                raise ValueError('Reconcile the names against the execution register for ' + key)
            if row['url'] and not re.match(r'https://(?:www\.loc\.gov/resource|www\.newspapers\.com/article|virginiachronicle\.com|access\.newspaperarchive\.com/us)/', row['url']):
                raise ValueError('Check archive URL for ' + key)
            seen.add(key)
            groups.setdefault(row['site_id'], []).append(row)
    for article in articles:
        article.update(hegg_ids='', related_eids='', alternate_urls='', index_note='')
    for aid, rows in groups.items():
        first = rows[0]
        if any(len({r[field] for r in rows}) != 1 for field in ('date', 'paper', 'record_ids', 'subject')):
            raise ValueError('Inconsistent citation group ' + aid)
        ids = first['record_ids'].split()
        pages = ', '.join(dict.fromkeys(r['page'] for r in rows if r['page']))
        urls = list(dict.fromkeys(r['url'] for r in rows if r['url']))
        # Prefer open archives. Preserve the original order of clipped continuations.
        urls.sort(key=lambda url: 'newspapers.com' in url or 'newspaperarchive.com' in url)
        if not urls:
            raise ValueError('Missing archive for ' + aid)
        if aid.startswith('H') and aid not in original:
            a = dict.fromkeys(articles[0], '')
            a.update(id=aid, eid=ids[0], paper=first['paper'], date=first['date'], page=pages,
                     type='Newspaper citation', chk='index', sum=first['subject'], extract=0,
                     by='Kevin Hegg (Virginia Executions for Rape Crimes)', withheld=0)
            articles.append(a)
        else:
            a = original[aid]
            if a['date'] != first['date'] or a['eid'] != ids[0]:
                raise ValueError('Check existing article match ' + aid)
            if 'Kevin Hegg' not in a['by']:
                a['by'] += ' | Kevin Hegg (earlier newspaper index)'
            if not a['page']:
                a['page'] = pages
        if not a['url'] or 'chroniclingamerica.loc.gov' in a['url'] or 'virginiachronicle.com' in a['url']:
            a['url'] = urls[0]
            a['archive'] = next(label for host, label in (
                ('loc.gov', 'Chronicling America (LOC)'), ('virginiachronicle.com', 'Virginia Chronicle'),
                ('newspapers.com', 'Newspapers.com'), ('newspaperarchive.com', 'NewspaperArchive')) if host in a['url'])
        a.update(hegg_ids=' '.join(r['index_id'] for r in rows), related_eids=' '.join(ids[1:]),
                 alternate_urls=' '.join(url for url in urls if url != a['url']),
                 index_note=' '.join(r['note'] for r in rows if r['note']))


def annotate_clipping(a):
    if a['id'] in ('A0235', 'A0238'):
        a['reading_note'] = 'The saved image ends before the sentence about the bodies. The excerpt includes text beyond this clipping.'
    if a['id'] in ('A0787', 'A0792', 'A0793', 'A0794') and a['text'] and a['clip']:
        a['reading'] = 'checked'
    if a['id'] in ('A0818', 'A0819') and a['text'] and not a['clip']:
        a['reading_note'] = 'Excerpt from the page. No local image is available.'


def attach_index_readings(articles):
    """Apply transcriptions only after the edition, person and article match."""
    with open(os.path.join(ROOT, 'tools', 'index-readings.json'), encoding='utf-8') as src:
        readings = json.load(src)
    for a in articles:
        partial = a.pop('partial_note', '')
        a.update(reading='passage' if partial else '', reading_note=partial, clip_more='')
        if a['id'] == 'A0117':
            a['reading_note'] = ('The file labeled December 22 shows the December 23 issue. '
                                 'A separate December 22 report has yet to be verified.')
        annotate_clipping(a)
        d = readings.pop(a['id'], None)
        if not d:
            continue
        if not a['hegg_ids'] or (d['date'], d['eid']) != (a['date'], a['eid']):
            raise ValueError('Recheck indexed clipping ' + a['id'])
        a.update(reading=d['status'], reading_note=d['note'], page=d['page'])
        if d['status'] not in ('ocr', 'checked', 'passage') or not d['images'] or not d['text'].strip():
            raise ValueError('Incomplete reading ' + a['id'])
        for path in d['images']:
            if not re.fullmatch(r'clips/[a-z0-9_-]+\.(jpg|png)', path):
                raise ValueError('Check local image ' + path)
            with open(os.path.join(ROOT, path), 'rb') as f:
                if not f.read(8).startswith((b'\xff\xd8\xff', b'\x89PNG\r\n\x1a\n')):
                    raise ValueError('Invalid clipping ' + path)
        if a['chk'] == 'index':
            a['type'] = 'Newspaper clipping'
        if a['id'] in ('H0021', 'A0068'):
            a.update(genre='Editorial', type='Editorial or comment on this case')
        if 'ChatGPT' not in a['by']:
            a['by'] += ' | ChatGPT (OCR processing)' if d['status'] == 'ocr' else ' | ChatGPT (transcription)'
        a.update(clip=d['images'][0], clip_more=' '.join(d['images'][1:]), chk='',
                 text=d['text'], extract=int(d['status'] == 'passage'))
    if readings:
        raise ValueError('Unassigned readings ' + ', '.join(readings))


# Archive addresses are matching keys in the source workbook and research crosswalk.
# Public data retains bibliographic identifiers and sends readers to the local card.
PRESS_URL = re.compile(r'https?://(?:[\w-]+\.)*(?:newspapers\.com|newspaperarchive\.com|virginiachronicle\.com|loc\.gov|styleweekly\.com|blackvirginia\.richmond\.edu)/[^\s)\]]+', re.I)


def locator(url):
    if not url:
        return ''
    if 'newspapers.com/' in url:
        code = re.search(r'/(article|clip|image)/(?:[^/]+/)?(\d+)(?:/|\?|$)', url)
        if code:
            kind = 'image' if code[1] == 'image' else 'clipping'
            return f'Newspapers.com {kind} {code[2]}'
        return 'Newspapers.com search'
    if 'virginiachronicle.com' in url:
        key = re.search(r'[?&]d=([^&]+)', url)
        return 'Virginia Chronicle' + (' ' + key[1] if key else '')
    if 'loc.gov/' in url:
        return 'Library of Congress ' + re.sub(r'^.+?/(resource|lccn)/', '', url).split('#')[0].strip('/')
    if 'newspaperarchive.com/' in url:
        return 'NewspaperArchive ' + url.split('.com/')[-1].split('?')[0]
    if 'archive.org/details/' in url:
        page = re.search(r'details/([^/]+)/page/n(\d+)', url)
        return 'Internet Archive ' + (page[1] + ', image ' + str(int(page[2]) + 1) if page else url.split('details/')[1])
    if 'styleweekly.com/' in url:
        return 'Dale Brumfield, Virginia State Penitentiary, excerpt in Style Weekly'
    if 'blackvirginia.richmond.edu/' in url:
        return 'Black Virginia, item ' + url.rstrip('/').split('/')[-1]
    raise ValueError('Unrecognized newspaper reference: ' + url)


def local_references(articles, executions, data):
    for a in articles:
        urls = [a['url']] + a.pop('alternate_urls').split()
        a['locator'] = ' | '.join(dict.fromkeys(locator(url) for url in urls if url))
        a['url'] = 'index.html#news-' + a['id']
        if a['id'] in ('H0069', 'H0328'):
            a['index_note'] = {
                'H0069': 'The original reference pointed to an unrelated 1918 issue. A second clipping identifies the 1900 report.',
                'H0328': 'Date uncertain. The index gives October 17, 1947. The archive lists October 7, page 3.'
            }[a['id']]
        elif a['index_note'].startswith(('Library of Congress link reconstructed', 'Link supplied by')):
            a['index_note'] = ''
    for row in articles + executions:
        for key, value in row.items():
            if isinstance(value, str) and 'http' in value:
                row[key] = PRESS_URL.sub(lambda m: locator(m[0]), value)
    with open(os.path.join(ROOT, 'tools', 'hegg-index.csv'), encoding='utf-8', newline='') as inp:
        rows = list(csv.DictReader(inp))
    page_numbers = {a['id']: a['page'] for a in articles if a['reading'] and not a['clip_more'] or a['id']=='H0257'}
    for row in rows:
        if row['site_id'] in page_numbers and (not row['page'] or row['site_id']=='H0257'):
            row['page'] = page_numbers[row['site_id']]
        row['locator'] = locator(row['url'])
        row['url'] = 'index.html#news-' + row['site_id']
    write_csv(os.path.join(data, 'hegg-index.csv'), rows)


def attach_lead_readings(articles):
    """Apply the newspaper review only to the original page captures."""
    with open(os.path.join(ROOT, 'tools', 'lead-readings.json'), encoding='utf-8') as f:
        pending = json.load(f)
    captures = {}
    for a in articles:
        key = a['id']
        if key not in pending:
            continue
        r = pending.pop(key)
        if (a['date'], a['paper'], a['eid'], a['clip']) != (r['date'], r['paper'], r['eid'], r['capture']) or a['chk'] != 'summary' or a['text']:
            raise ValueError('Review no longer matches the original lead ' + key)
        captures[key] = a['clip']
        status, images = r['status'], r['images']
        if status not in ('lead', 'passage', 'checked') or bool(r.get('text')) != (status != 'lead'):
            raise ValueError('Inconsistent reading for ' + key)
        if (status != 'lead' and not images) or (status == 'lead' and len(images) > 1):
            raise ValueError('Check newspaper images for ' + key)
        for i, path in enumerate(images, 1):
            if not re.fullmatch(r'clips/press-' + key.lower() + '-' + str(i) + r'\.(jpg|png)', path):
                raise ValueError('Unexpected clipping path ' + path)
            with Image.open(os.path.join(ROOT, path)) as image:
                image.verify()
        a.update(topic=r['topic'], reading_note=r['note'], page=r['page'],
                 paper=r.get('title', a['paper']), type=r.get('type', a['type']))
        if images:
            a['clip'] = images[0]
        if r.get('vc'):
            a.update(locator='Virginia Chronicle ' + r['vc'], archive='Virginia Chronicle')
        if status == 'lead':
            if images:
                a['sum'] = 'Only the headline can be read with confidence.'
            continue
        if r.get('scan'):
            a['locator'] = ' | '.join(filter(None, [a['locator'], 'Newspapers.com image ' + r['scan']]))
            a['archive'] = ' | '.join(filter(None, [a['archive'], 'Newspapers.com']))
        a.update(clip_more=' '.join(images[1:]), chk='', text=r['text'], extract=int(status == 'passage'),
                 reading=status, notes='', sum='', by=a['by'] + ' | ChatGPT (clipping and transcription)')
    if pending:
        raise ValueError('Missing newspaper leads ' + ', '.join(pending))
    return captures


def attach_press_recovery(articles, filename='press-recovery.json'):
    """Apply readings from additional scans without renumbering source records."""
    with open(os.path.join(ROOT, 'tools', filename), encoding='utf-8') as f:
        pending = json.load(f)
    for a in articles:
        key = a['id']
        if key not in pending:
            continue
        r = pending.pop(key)
        if any(a[k] != r[k] for k in ('date', 'paper', 'eid', 'clip', 'chk')):
            raise ValueError('Check source before applying transcription ' + key)
        status, images = r['status'], r['images']
        if status not in ('passage', 'checked') or not images or not r['text'].strip():
            raise ValueError('Missing evidence for ' + key)
        for path in images:
            if not re.fullmatch(r'clips/[a-z0-9_-]+\.(jpg|png)', path):
                raise ValueError('Invalid clipping path ' + path)
            with Image.open(os.path.join(ROOT, path)) as im:
                im.verify()
        if a['chk'] == 'index':
            a.update(type='Newspaper clipping', genre='Reporting')
        a.update(topic=r['topic'], reading_note=r['note'], page=r.get('page', a['page']),
                 paper=r.get('title', a['paper']), type=r.get('type', a['type']),
                 clip=images[0], clip_more=' '.join(images[1:]), text=r['text'],
                 chk='', extract=int(status == 'passage'), reading=status, notes='', sum='')
        if 'ChatGPT' not in a['by']:
            a['by'] = ' | '.join(filter(None, [a['by'], 'ChatGPT (clipping and transcription)']))
        if r.get('replace_locator'):
            a['locator'] = ''
        for field in ('archive', 'locator'):
            values = [a[field], r.get(field, '')]
            if r.get('scan'):
                values.append('Newspapers.com' if field == 'archive' else 'Newspapers.com image ' + r['scan'])
            a[field] = ' | '.join(dict.fromkeys(v for s in values for v in s.split(' | ') if v))
    if pending:
        raise ValueError('Unmatched newspaper readings ' + ', '.join(pending))


def attach_source_scans(articles, executions):
    """Link shared printings and keep the case notes aligned with the complete reports."""
    attach_press_recovery(articles, 'source-scans.json')
    people = {e['id']: e for e in executions}
    for a in articles:
        if a['id'] not in ('A0798', 'A0815', 'A0827'):
            continue
        e = people[a['eid']]
        prefix = a['id'] + ' '
        lines = [line for line in e['notes'].splitlines() if not line.startswith(prefix)]
        e['notes'] = '\n'.join(lines + [prefix + a['reading_note']])
        if a['id'] == 'A0798':
            e.update(outcome='Shipment to Richmond reported', body=a['reading_note'],
                     board='Receipt by the school or the Anatomical Board remains unverified.')


def attach_case_review(articles, executions):
    """Preserve record IDs and register categories while auditing the basis for each decision."""
    with open(os.path.join(ROOT, 'tools', 'case-review.json'), encoding='utf-8') as f:
        review = json.load(f)
    by_id = {a['id']: a for a in articles}
    people = {e['id']: e for e in executions}
    for aid, item in review['articles'].items():
        a = by_id.get(aid)
        if item['new']:
            if a is not None:
                raise ValueError('New article ID already in register: ' + aid)
            a = dict.fromkeys(articles[0], '')
            a.update(id=aid, type='Report of the execution', genre='Reporting', url='index.html#news-' + aid)
            articles.append(a)
        elif not a or (a['eid'], a['date'], a['clip']) != (item.get('previousEid', item['eid']), item['date'], item['previous']):
            raise ValueError('Reconcile newspaper citation: ' + aid)
        for path in item['images']:
            if not path.startswith('clips/') or not os.path.isfile(os.path.join(ROOT, path)):
                raise ValueError('Missing scan: ' + path)
        a.update({key:item[key] for key in ('paper','date','page','eid','related_eids','archive','by',
                                           'reading','reading_note','locator','topic','text')})
        a.update(clip=item['images'][0], clip_more=' '.join(item['images'][1:]), chk='', extract=0,
                 withheld=0, sum='', notes='', finding='')
        if a['hegg_ids'] and item.get('type', '').startswith('Report '):
            a['genre'] = 'Reporting'
        if item.get('type'):
            a['type'] = item['type']
        for alias in item.get('duplicates', []):
            other = by_id[alias]
            if other['eid'] or other['date'] != a['date'] or other['page'] != a['page'] or other['locator'] not in a['locator']:
                raise ValueError('Reconcile alternate capture: ' + alias)
            # Keep earlier bookmarks and citations usable without attributing a second report to a person.
            other.update({key:a[key] for key in ('paper','archive','by','reading','reading_note','locator','topic',
                                                  'text','clip','clip_more','chk','extract','withheld','sum','notes')})
            other.update(type='Alternate capture', index_note='Same printing as ' + aid)
    # Keep original lead identifiers resolvable without adding duplicate record links.
    for alias, primary in review.get('matched', {}).items():
        other, report = by_id[alias], by_id[primary]
        if (other['date'] != report['date'] or other['eid'] != report['eid'] or other['hegg_ids']
                or not report['clip'] or not report['text'] or report['chk']):
            raise ValueError('Check matched newspaper lead: ' + alias)
        credit = other['by']
        other.update({key:report[key] for key in ('paper','page','archive','reading','reading_note','locator',
                     'topic','text','clip','clip_more','chk','extract','withheld','sum')})
        other.update(type='Alternate capture', genre='', eid='', related_eids='', by=credit,
                     index_note='Same printing as ' + primary + '. The clipping and text are filed there.')
    counts = dict.fromkeys(people, 0)
    for a in articles:
        for uid in (a['eid'] + ' ' + a['related_eids']).split():
            counts[uid] += 1
    for uid, person in people.items():
        person['n'] = counts[uid]
    for uid, detail in review['people'].items():
        person = people[uid]
        if 'correctedDate' in detail:
            if person['date'] != detail['correctedDate']:
                raise ValueError('Reconcile execution date: ' + uid)
            person['date'] = detail['correctedDate']
            person['year'] = int(person['date'][:4])
        if detail['body']:
            person.update(body=detail['body'], outcome=detail['outcome'], change=detail['note'])
        if detail['supported']:
            person['basis'] = detail.get('basis', 'Newspaper')
    return review['people']


def apply_disposition_review(executions, case_review):
    """Keep unsupported inherited categories out of classified charts; retain prior values and leads."""
    with open(os.path.join(ROOT, 'tools', 'disposition-review.json'), encoding='utf-8') as f:
        dispositions = json.load(f)
    people = {e['id']: e for e in executions}
    for uid, detail in dispositions.items():
        person = people[uid]
        if person['status'] != detail['status']:
            raise ValueError('Reconcile disposition status before applying audit: ' + uid)
        if 'date' in detail:
            if person['date'] != detail['date']:
                raise ValueError('Reconcile execution date before applying audit: ' + uid)
            person['date'] = detail['date']
            person['year'] = int(detail['date'][:4])
        person.update({k: detail[k] for k in ('status', 'body', 'outcome', 'basis')})
        person.update(school='', dest='')
        note = detail['note']
        if note not in person['notes']:
            person['notes'] = '\n'.join(filter(None, (person['notes'], note)))
        person['change'] = note
        case_review[uid].update(supported=False, note=note, body=detail['body'],
                                outcome=detail['outcome'], previousStatus=detail['previousStatus'],
                                reclassified=True)



# Rows whose "Mob or lynching threat" cell says that no specific threat was reported.
NO_THREAT = {'anat-19131031-51131-01','anat-19150820-51033-01','anat-19150820-51033-02',
             'anat-19280727-51107-01','anat-19310626-51009-01','anat-19320520-51083-01',
             'anat-19410926-51093-01'}


def words_date(text):
    """A cell holding only an ISO date reads as words on the page."""
    if not re.fullmatch(r'\d{4}-\d\d-\d\d', text):
        return text
    d = datetime.date.fromisoformat(text)
    return '%s %d, %d' % (d.strftime('%B'), d.day, d.year)


def public_trials(wb, executions, articles):
    """Allowlist evidence only. Never export a full private review row."""
    rows = read_tab(wb['Pardon review'])
    review = {r['Execution ID']:r for r in rows}
    seven = {e['id'] for e in executions if e['county']=='Martinsville City'
             and e['date'] in ('1951-02-02','1951-02-05')}
    eligible = {e['id'] for e in executions if e['race']=='Black' and e['sex']=='Male'
                and 'rape' in e['crime'].lower() and 'murder' not in e['crime'].lower()} - seven
    # Anthony is newly confirmed; the established 93-person review is a fixed cohort
    # until the project explicitly expands it. Keep the new case visible in the register.
    new_candidates = {'anat-18680724-51131-01'}
    eligible -= new_candidates
    if len(seven)!=7 or len(rows)!=100 or len(eligible)!=93 or set(review)!=eligible|seven:
        raise ValueError('Reconcile pardon review against master before publishing.')
    if any(str(r['Pardon status']).startswith('Already pardoned') != (r['Execution ID'] in seven) for r in rows):
        raise ValueError('Reconcile pardon status before publishing.')
    # Filled in for the cases that the register or a source calls an attempt. Silence is shown there.
    attempt = {'What he was accused of doing', 'Who made the accusation', 'Other witnesses'}
    if sum(bool(r['What he was accused of doing']) for r in rows) != 36:
        raise ValueError('Reconcile the attempted rape cases before publishing.')
    labels = {
        'Exact charge or reported wording':'Charge in the source',
        'What he was accused of doing':'What he was accused of doing',
        'Who made the accusation':'Who accused him', 'Other witnesses':'Other witnesses',
        'Alleged offense':'Alleged offense', 'Arrest':'Arrest', 'Indictment':'Indictment',
        'Trial':'Trial', 'Sentence':'Sentence', 'Jury race':'Jury composition',
        'Deliberation time':'Deliberation', 'Defense counsel':'Defense',
        'Mob or lynching threat':'Crowds and threats', 'Troops':'Military presence',
        'Confession and circumstances':'Reported statements', 'How identified':'Identification',
        'Evidence of innocence or doubt':'Disputed evidence', 'Appeal':'Review by a court',
        'Clemency request and result':'Clemency'}
    sources = {
        'uncommonwealth.lva.virginia.gov':'Library of Virginia account',
        'tile.loc.gov':'Montgomery Advertiser, December 10, 1920',
        'scholarlycommons.law.wlu.edu':'Washington and Lee case record',
        'theunrulyhistorian.wordpress.com':'Winchester teaching account, pp. 3–6',
        'www.handleyregional.org':'Handley collection guide',
        'archives.law.virginia.edu':'Swanson papers at UVA Law',
        'www.courtlistener.com':'CourtListener', 'law.justia.com':'Virginia opinion',
        'www.hmdb.org':'State historical marker A-81'}
    index={a['id']:a for a in articles}
    for e in executions:
        if e['id'] in seven:
            e['pardoned']=True
        if e['id'] not in review:
            continue
        e['pardon_review']=True
        r=review[e['id']]
        facts=[[label,'Not found in the sources read so far.' if r[k]=='Not found' else words_date(str(r[k]))]
               for k,label in labels.items() if r[k] and (r[k]!='Not found' or k in attempt)]
        if not facts:
            continue
        if any(re.search(r'https?://|Family research|rating',v,re.I) for k,v in facts):
            raise ValueError('Review trial field for private information.')
        ids = re.findall(r'\b[AH]\d{4}\b', str(r['Sources']).split('\n')[0])
        if not all(a in index and not index[a]['chk'] and e['id'] in
                   [index[a]['eid']]+index[a]['related_eids'].split() for a in ids):
            raise ValueError('Unverified article in trial section for '+e['id']+': '+' '.join(a for a in ids if a not in index or index[a]['chk'] or e['id'] not in [index[a]['eid']]+index[a]['related_eids'].split()))
        links = []
        for url in re.findall(r'https://[^\s]+',str(r['Sources'])):
            domain=url.split('/')[2]
            page = re.search(r'^([^\n,]+), (\d{4}-\d\d-\d\d), p\. (\d+) '+re.escape(url)+r'$', str(r['Sources']), re.M)
            if domain == 'www.loc.gov' and page:
                links.append(['%s, %s, p. %s' % (page[1], words_date(page[2]), page[3]), url])
            elif url == 'https://books.google.com/books?id=9Jd9KqVxweMC&printsec=frontcover' and e['id']=='anat-19080911-51113-01':
                links.append(['Virginia Senate Document No. 5 (1910), p. 61', 'img/research/swanson-1910-clemency-excerpt.pdf#page=7'])
            elif url == 'https://arvasarchive.org/catalog/viu_repositories_4_resources_1628_c01':
                links.append(['Swanson case file finding aid', url])
            elif domain == 'www.mhchistoricalsociety.org':
                day = re.search(r'Historical Society, (\w+ \d+, \d{4}) '+re.escape(url)+r'$', str(r['Sources']), re.M)
                links.append(['Martinsville-Henry County Historical Society, '+day[1], url])
            elif 'article=3812&' in url:
                links.append(['Washington and Lee Law Review, 1965, pp. 44–46', url])
            elif domain in sources:
                links.append([sources[domain],url])
        if not ids and not links:
            raise ValueError('Missing trial source for '+e['id'])
        e['trial']={'facts':facts,'ids':ids,'links':links}
        if r['Mob or lynching threat'] not in (None,'','Not found') and e['id'] not in NO_THREAT|seven:
            e['trial']['threat']=True
        days = re.fullmatch(r'\d+', str(r['Days from arrest to trial'] or '').strip())
        if days:
            e['trial']['days']=int(days[0])


def main(path):
    wb = load_workbook(path, data_only=True)
    ex_rows = read_tab(wb['Executions'])
    ar_rows = read_tab(wb['Articles'])
    clips_dir = os.path.join(ROOT, 'clips')
    have_clips = set(os.listdir(clips_dir)) if os.path.isdir(clips_dir) else set()
    if os.environ.get('GTD_CERT_MANIFEST'):
        # Includes superseded captures checked against the lead register.
        with open(os.path.join(ROOT,'data','source-assets.csv'), encoding='utf-8-sig') as inventory:
            have_clips.update(r['File'][6:] for r in csv.DictReader(inventory) if r['File'].startswith('clips/'))

    for tab, heads in REQUIRED.items():
        have = set((ex_rows if tab == 'Executions' else ar_rows)[0].keys())
        missing = [h for h in heads if h not in have]
        if missing:
            sys.exit('The "%s" tab has no column headed %s. The build finds columns by their headings, '
                     'so put the heading back and run again.' % (tab, ' or '.join('"%s"' % h for h in missing)))

    # county text -> FIPS, learned from rows that have both, then from the map's own names
    learned = {}
    for r in ex_rows:
        f, c = str(r.get('FIPS') or ''), str(r.get('County / city') or '').strip()
        if c and re.fullmatch(r'51\d{3}', f):
            learned.setdefault(c.lower(), f)
    try:
        with open(os.path.join(ROOT, 'data', 'va-map.js')) as f:
            for fp, nm in re.findall(r'"fips":"(51\d{3})","name":"([^"]+)"', f.read()):
                city = int(fp[2:]) >= 500
                learned.setdefault((nm + ' city').lower() if city else nm.lower(), fp)
                learned.setdefault((nm + ' county').lower() if not city else (nm + ' city').lower(), fp)
    except OSError:
        pass

    executions = []
    seen_ids = set()
    for n, r in enumerate(ex_rows, start=2):
        raw_name = str(r.get('Name of Offender') or '').strip()
        date = norm_date(r.get('Execution date'))
        if not date and str(r.get('Change vs. original', '')).startswith('Excluded'):
            note('excluded by master', '%s — %s' % (raw_name, r['Change vs. original']))
            continue
        if not raw_name and not date:
            note('row skipped', 'Executions row %d has no name and no date.' % n)
            continue
        who = 'Executions row %d (%s)' % (n, display_name(raw_name) or 'no name')
        if not re.fullmatch(r'\d{4}(-\d{2}){0,2}', date):
            note('row skipped', '%s: the execution date "%s" is not a date. Use 1895-04-24.' % (who, date))
            continue
        if int(date[:4]) > LAST_YEAR:
            note('outside study period', who + ' ' + date)
            continue
        fips = str(r.get('FIPS') or '')
        fips = fips[:-2] if fips.endswith('.0') else fips
        county = str(r.get('County / city') or '').strip()
        map_fips = PLACE_FIPS.get(county, fips if re.fullmatch(r'51\d{3}', fips) else '')
        if not map_fips and county and county != '#N/A':
            map_fips = learned.get(county.lower(), '')
        eid = str(r.get('ID') or '').strip()
        if not eid:
            k = 1
            while True:
                eid = 'anat-%s-%s-%02d' % (date.replace('-', ''), map_fips or 'unknown', k)
                if eid not in seen_ids:
                    break
                k += 1
            note('ID made up', '%s has no ID. The build used %s. Paste it into the ID column so links to this person hold.' % (who, eid))
        if eid in seen_ids:
            note('row skipped', '%s repeats the ID %s, which an earlier row already has.' % (who, eid))
            continue
        seen_ids.add(eid)
        status = norm_status(r.get('Sent to Anatomical Board'), who)
        school = str(r.get('Medical school / destination') or '').strip()
        method = str(r.get('Method') or '').strip()
        if not method:
            method = 'Electrocution' if date >= CHAIR_FROM else 'Hanging'
        year = r.get('Year')
        rec = {
            'id': eid,
            'name': display_name(raw_name),
            'sort': raw_name,
            'date': date,
            'year': int(date[:4]) if not str(year or '').replace('.0', '').isdigit() else int(float(year)),
            'county': '' if county == '#N/A' else county,
            'fips': map_fips,
            'race': norm_race(r.get('Race'), who),
            'sex': norm_sex(r.get('Sex')),
            'age': str(r.get('Age') or ''),
            'crime': str(r.get('Crime') or ''),
            'crime_original': str(r.get('Crime (original wording)') or r.get('Crime') or ''),
            'occupation': str(r.get('Occupation') or ''),
            'occupation_code': r.get('Occupation (original V21 code)') or '',
            'occupation_source': str(r.get('Occupation source') or ''),
            # The sheet's "Rape related" flag is incomplete, so the charge text decides as well.
            'rape': 1 if (str(r.get('Rape related') or '') in ('1', '1.0')
                          or re.search(r'rape', str(r.get('Crime') or ''), re.I)) else 0,
            'method': method,
            'status': status,
            'outcome': str(r.get('Outcome') or ''),
            'school': school,
            'body': str(r.get('What happened to the body') or ''),
            'family': str(r.get('Family claim / opposition') or ''),
            'board': str(r.get('Anatomical Board involvement') or ''),
            'basis': str(r.get('Evidence basis') or ''),
            'dc': '',  # populated from matched images below
            'notes': str(r.get('Research notes') or ''),
            'orig': str(r.get('Notes (original sheet)') or ''),
            'change': str(r.get('Change vs. original') or ''),
            # what Kevin's sheet said before the AI-assisted pass: Yes, No, No data, Maybe, or (not in original sheet)
            'was': str(r.get('Original sheet status') or '') or '(not in original sheet)',
        }
        # Two inherited labels name a certificate without a corresponding source.
        if eid in ('anat-19070607-51071-01', 'anat-19070322-51139-01') and not rec['dc'] and rec['basis'] == 'Death certificate':
            rec['basis'] = 'None' if not rec['body'] else 'Burial reference'
        rec.update(OVERRIDES.get(eid, {}))
        # The project distinguishes an anticipated transfer from evidence of custody.
        if rec['status'] == 'Yes' and rec['outcome'] == 'Board transfer anticipated • unconfirmed':
            rec['status'] = 'Maybe'
            note('classification', who + ': master Yes counted as uncertain. The only report predicts a transfer.')
        # The legacy Yes flag includes direct transfers to medical schools.
        if rec['status'] == 'Yes':
            if date < BOARD_FROM:
                if 'board' in rec['school'].lower():
                    raise ValueError('Board destination before the 1884 act: ' + eid)
                rec['school'] = rec['school'] or 'Medical college (not named)'
                rec['outcome'] = 'Sent to a medical school'
            elif not rec['school']:
                rec['school'] = 'State Anatomical Board (school not named)'
        rec['dest'] = school_key(rec['school']) if rec['status'] == 'Yes' else ''
        if rec['dest'] in SCHOOL_NAME and len(rec['school']) <= 8:   # an abbreviation such as MCV or UVA
            rec['school'] = SCHOOL_NAME[rec['dest']]
        if rec['status'] == 'Yes' and not rec['dest']:
            note('value to check', '%s: the destination "%s" is not one the map knows (University of Virginia, Medical College '
                 'of Virginia, University College of Medicine, a medical college, the Anatomical Board).' % (who, rec['school']))
        executions.append(rec)
    # Preserve verified post-master legal review notes across rebuilds.
    with open(os.path.join(ROOT, 'tools', 'legal-review.json')) as source:
        legal_review = json.load(source)
    for e in executions:
        update = legal_review.get(e['id'], {})
        addition = update.get('notes_append', '')
        if addition and addition not in e['notes']:
            e['notes'] = (e['notes'] + '\n' + addition).strip()
        if 'board' in update:
            e['board'] = update['board']
    ids = {e['id'] for e in executions}

    by_name_date = {}
    for e in executions:
        by_name_date.setdefault((e['sort'].lower(), e['date']), []).append(e['id'])
    type_key = {t.lower(): t for t in ARTICLE_TYPES}
    articles = []
    seen_aids = set()
    next_aid = 1 + max([int(m.group(1)) for m in (re.fullmatch(r'A(\d+)', str(r.get('Article ID') or '')) for r in ar_rows) if m] or [0])
    missing_clips, missing_leads, no_finder, no_genre, undated = [], [], 0, [], []
    # people whose case ended in a pardon have no row in Executions
    pardoned = {str(r.get('Name of Offender') or '').strip() for r in ar_rows
                if str(r.get('Article type') or '').strip() == 'Report of a case that ended in a pardon (not an execution)'}
    for n, r in enumerate(ar_rows, start=2):
        paper = str(r.get('Newspaper') or '').strip()
        date = norm_date(r.get('Issue date'))
        if not paper and not date:
            note('row skipped', 'Articles row %d has no newspaper and no date.' % n)
            continue
        if not date:
            # a citation with no issue date cannot be checked, so it stays in the sheet and off the site
            undated.append('%s (%s)' % (str(r.get('Article ID') or 'row %d' % n), paper))
            continue
        aid = str(r.get('Article ID') or '').strip()
        if not aid:
            aid = 'A%04d' % next_aid
            next_aid += 1
            note('ID made up', 'Articles row %d (%s, %s) has no Article ID. The build used %s. Paste it into the sheet.' % (n, paper, date, aid))
        if aid in seen_aids:
            note('row skipped', 'Articles row %d repeats the Article ID %s.' % (n, aid))
            continue
        seen_aids.add(aid)
        who = 'Article %s (%s, %s)' % (aid, paper, date)
        if not date[:4].isdigit() or int(date[:4]) > LAST_YEAR:
            note('outside study period', who)
            continue
        clipname = str(r.get('Clip file') or '')
        clip = clipname if clipname in have_clips else (slug(clipname) if clipname else '')
        if clip and clip not in have_clips:
            (missing_leads if reading_code(r.get('Reading'), who) not in ('', 'excerpt') else missing_clips).append('%s: %s' % (aid, clip))
        clip = ('clips/' + clip) if clip in have_clips else ''
        text = str(r.get('Transcription') or '')
        other = str(r.get('Other copies') or '')
        other = re.sub(r'\s*\(clip: https://drive\.google\.com[^)]*\)', '', other)
        url = str(r.get('Page URL') or '')
        eid = str(r.get('Execution ID') or '').strip()
        if eid not in ids:
            # no ID, or one the Executions tab does not have: try the name and execution date the row carries
            match = by_name_date.get((str(r.get('Name of Offender') or '').strip().lower(), norm_date(r.get('Execution date'))), [])
            if len(match) == 1:
                eid = match[0]
            elif eid:
                note('link broken', '%s points to the execution ID "%s", which is not in the Executions tab. Shown as a general article.' % (who, eid))
                eid = ''
            elif str(r.get('Name of Offender') or '').strip():
                if str(r.get('Name of Offender') or '').strip() in pardoned:
                    pass
                elif str(r.get('Article type') or '').strip() == 'Report of commutation (not an execution)':
                    note('execution excluded by source', '%s documents the commutation of %s, not a completed execution. '
                         'Shown as a general article.' % (who, r.get('Name of Offender')))
                else:
                    note('link broken', '%s names "%s" but no row in the Executions tab matches that name and execution date. '
                         'Shown as a general article.' % (who, r.get('Name of Offender')))
        atype = str(r.get('Article type') or '').strip()
        if atype.lower() in type_key:
            atype = type_key[atype.lower()]
        elif atype:
            note('value to check', '%s: the article type "%s" is new. It appears under "All" in the press section but under none of the filters.' % (who, atype))
        if not str(r.get('Found by') or '').strip():
            no_finder += 1
        # Genre: Reporting (an account of something that happened) or Editorial (the paper's opinion, or a letter)
        g = str(r.get('Genre') or '').strip().lower()
        if g.startswith(('edit', 'opinion', 'letter', 'comment')):
            genre = 'Editorial'
        elif g.startswith(('report', 'news', 'feature')):
            genre = 'Reporting'
        elif not g and atype.startswith('Report'):
            genre = 'Reporting'
        else:
            genre = ''
            if g:
                note('value not understood', '%s: Genre is "%s". Use Reporting or Editorial.' % (who, r.get('Genre')))
            elif not atype.startswith('Unresolved'):
                no_genre.append(aid)
        articles.append({
            'id': aid,
            'type': atype,
            'eid': eid,
            'paper': paper,
            'date': date,
            'page': str(r.get('Page') or ''),
            'archive': str(r.get('Archive') or ''),
            'url': url if url.startswith('http') else '',
            'text': text,
            'withheld': 0,
            'clip': clip,
            'other': other,
            'finding': str(r.get('Article finding (Muse)') or ''),
            'topic': str(r.get('Topic / headline') or ''),
            'notes': str(r.get('Notes') or ''),
            'by': str(r.get('Found by') or ''),
            'genre': genre,
            # title for an editorial's entry on the timeline; "no" keeps it off the timeline
            'head': str(r.get('Timeline headline') or '').strip(),
            # '' = read from the page; excerpt = recorded by an assistant, unchecked; anything else = a lead, not yet read
            'extract': int(str(r.get('Reading') or '').lower().startswith(('excerpt', 'selected passages'))),
            'chk': reading_code(r.get('Reading'), who),
            # the finder's own words about a page that has not been read (never the article's text)
            'sum': str(r.get("Finder's summary") or '').strip(),
        })
    # A clipping or citation can predate the person or tool that indexed it here.
    with open(os.path.join(ROOT, 'tools', 'newspaper-credits.json')) as src:
        credits = json.load(src)
    for article in articles:
        credit = credits.get(article['id'])
        if not credit:
            continue
        if article['date'] != credit['date']:
            raise ValueError('Recheck the newspaper credit for ' + article['id'])
        if 'Kevin Hegg' not in article['by']:
            article['by'] += ' | Kevin Hegg (' + credit['source'] + ')'
    # Verified issue, page and subject. The earlier worksheet only contained a note.
    for a in articles:
        if a['id'] == 'A0128' and a['date'] == '1904-03-23' and not a['clip']:
            file = '1904-03-23-williams-vc-tvn-p1.png'
            if file in have_clips:
                a['clip'] = 'clips/' + file
                # The scan gives Richmond as the dateline. It does not establish a place of publication.
                a['paper'] = 'Evening News'
    # Some verified JPEG filenames retain uppercase article IDs.
    with open(os.path.join(ROOT, 'tools', 'verified-supplements.json')) as src:
        supplements = json.load(src)['articles']
    for article in articles:
        if article['id'] == 'A0779':
            article['notes'] = article['notes'].split(' Public derivative:')[0]
        if article['id'] in supplements:
            extra = supplements[article['id']]
            if extra['clip'][6:] not in have_clips:
                raise ValueError('Missing verified scan ' + article['id'])
            article.update(extra)
    add_readings(articles)
    include_hegg_index(articles, executions)
    attach_index_readings(articles)
    for a in articles:
        if a['id'] in supplements:
            a.update(supplements[a['id']])
    if no_genre:
        note('value to check', '%d articles have no Genre (Reporting or Editorial), so they appear under neither: %s%s'
             % (len(no_genre), ', '.join(no_genre[:12]), ' ...' if len(no_genre) > 12 else ''))
    linked_clips = {a['id'] for a in articles if a['clip']}
    missing_clips = [x for x in missing_clips if x.split(':')[0] not in linked_clips]
    if missing_clips:
        note('clipping not in the repository', '%d articles name a clip file that is not in clips/, so they show the transcription only: %s%s'
             % (len(missing_clips), '; '.join(missing_clips[:8]), ' ...' if len(missing_clips) > 8 else ''))
    if undated:
        note('row held back', '%d article rows have no issue date and are left off the site: %s' % (len(undated), '; '.join(undated)))
    if missing_leads:
        note('clipping not in the repository', '%d articles that have not been read yet name a page capture in Drive. These are not copied to the site '
             'until the article is read.' % len(missing_leads))
    if no_finder:
        note('value to check', '%d articles have nothing under "Found by", so the AI section cannot credit them.' % no_finder)

    # These two reports name both men. Their custody language concerns Pingley alone.
    for a in articles:
        if a['id'] in ('A0249','A0556') and a['eid']=='anat-19381125-51069-01':
            a['related_eids']=' '.join(dict.fromkeys(a['related_eids'].split()+['anat-19381125-51181-01']))
    # Reports of one case that name both Anderson Finch and Doc Bacon, listed under one of them.
    finch, bacon = 'anat-19030902-51117-01', 'anat-19031003-51117-01'
    for a in articles:
        if a['id'] in ('A0761', 'A0931', 'A0932', 'A0933', 'A0945', 'A0946', 'A0947', 'A0948', 'A0949', 'A0950', 'A0951') and a['eid'] in (finch, bacon):
            other = bacon if a['eid'] == finch else finch
            a['related_eids'] = ' '.join(dict.fromkeys(a['related_eids'].split() + [other]))
    counts = {}
    for a in articles:
        for linked in (a['eid'] + ' ' + a['related_eids']).split():
            counts[linked] = counts.get(linked, 0) + 1
    for e in executions:
        e['n'] = counts.get(e['id'], 0)

    data = os.path.join(ROOT, 'data')
    ids = {e['id'] for e in executions}
    certs = build_certificates(read_tab(wb['Certificates']), ids) if 'Certificates' in wb.sheetnames else []
    scans = {c['eid']: 'img/certs/' + c['file'] + '.jpg' for c in certs if c['images']}
    for e in executions:
        e['dc'] = scans.get(e['id'], '')
    local_references(articles, executions, data)
    review = attach_lead_readings(articles)
    attach_press_recovery(articles)
    attach_source_scans(articles, executions)
    case_review = attach_case_review(articles, executions)
    attach_press_recovery(articles, 'complete-columns.json')
    apply_disposition_review(executions, case_review)
    # Kevin asked on December 24, 2026 to keep parents and other kin named in public records.
    # The "Family research" tab stays private: it holds unproved leads and people who may be living.
    for person in executions:
        person['orig'] = ''
        if person['family'].strip().lower() == 'not found':
            person['family'] = ''
    indexed = sum(a['chk'] == 'index' for a in articles)
    note('newspaper index', '%d citation-only entries remain in Kevin Hegg’s index after attaching readings.' % indexed)
    unread = sum(1 for a in articles if a['chk'] not in ('', 'excerpt', 'index'))
    if unread:
        note('not yet read', '%d of %d articles are leads (summaries, search results, clipping notes). The site lists them apart and shows no transcription for them. '
             '%d more are excerpts an assistant recorded and nobody has checked.' % (unread, len(articles), sum(1 for a in articles if a['chk'] == 'excerpt')))
    public_trials(wb, executions, articles)
    with open(os.path.join(ROOT, 'tools', 'early-court-records.json'), encoding='utf-8') as source:
        early_records = json.load(source)
    for e in executions:
        if e['id'] in early_records:
            if e.get('pardon_review'):
                raise ValueError('Reconcile new early case with established pardon cohort: '+e['id'])
            e['trial'] = early_records[e['id']]
    family_rows = reviewed_family(read_tab(wb['Family relationships']))
    check_withheld(family_rows, articles)
    old = read_previous(os.path.join(data, 'site-data.js'))
    with open(os.path.join(data, 'site-data.js'), 'w') as f:
        f.write('/* Generated by tools/build_data.py. Do not edit by hand. */\n')
        f.write('window.GTD_DATA = {\n"built": ' + json.dumps(datetime.date.today().isoformat()) + ',\n"executions": [\n')
        f.write(',\n'.join(json.dumps(e, ensure_ascii=False) for e in executions))
        f.write('\n],\n"case_review": ' + json.dumps(case_review, ensure_ascii=False) + ',\n"press_review": ' + json.dumps(review, ensure_ascii=False) + ',\n"articles": [\n')
        f.write(',\n'.join(json.dumps(a, ensure_ascii=False) for a in articles))
        f.write('\n]};\n')
    for name, recs in (('executions.csv', executions), ('articles.csv', articles)):
        if name == 'executions.csv':
            recs = [dict({k:v for k,v in e.items() if k not in ('trial','pardon_review','pardoned')},
                         pardon_review=int(bool(e.get('pardon_review'))),
                         pardoned_2021=int(bool(e.get('pardoned')))) for e in executions]
        with open(os.path.join(data, name), 'w', newline='') as f:
            w = csv.DictWriter(f, fieldnames=list(recs[0].keys()))
            w.writeheader()
            w.writerows(recs)
    if 'Certificates' in wb.sheetnames:
        write_js(os.path.join(data, 'certificates.js'), 'GTD_CERTS', certs,
                 'Death certificates shown on the site. Generated by tools/build_data.py from the "Certificates" tab '
                 'of the comprehensive master and tools/death-registers.json. Do not edit by hand.')
        write_csv(os.path.join(data, 'certificates.csv'),
                  [dict(c, lines='\n'.join(' | '.join(l) for l in c['lines']), w='x'.join(map(str, c['w'])),
                        sizes=' | '.join(f'{w}x{h}' for w, h in c['sizes']),
                        scan='img/certs/' + c['file'] + '.jpg' if c['images'] else '',
                        page2='img/certs/' + c['file'] + '-p2.jpg' if c['images'] == 2 else '') for c in certs])
        print('certificates', len(certs))
    kin = build_kin(family_rows, executions, articles)
    steps, files = build_next_steps(wb, executions)
    write_js(os.path.join(data, 'kin.js'), 'GTD_KIN', kin,
             'Relatives named in death certificates, newspapers and other public records. Generated by tools/build_data.py '
             'from the "Family relationships" tab of the comprehensive master. A # marks a relative who may still be living. '
             'Do not edit by hand.')
    members = [m for k in kin for m in k['members']]
    print('families', len(kin), '| relatives', len(members), '| withheld', sum(m['name'] == '#' for m in members))
    if 'Appeals' in wb.sheetnames:
        appeals = build_appeals(read_tab(wb['Appeals']), ids)
        write_js(os.path.join(data, 'appeals.js'), 'GTD_APPEALS', appeals,
                 'Appellate decisions matched to people in the records. Generated by tools/build_data.py from the '
                 '"Appeals" tab of the comprehensive master. Do not edit by hand.')
        write_csv(os.path.join(data, 'appeals.csv'),
                  appeals)
        print('appeals', len(appeals), '| people', len({a['eid'] for a in appeals}))
    used = {p[6:] for a in articles for p in (a['clip'] + ' ' + a['clip_more']).split()}
    print('executions', len(executions), '| articles', len(articles), '| clips attached', len(used),
          '| unused clip files', len(have_clips - used))
    nofips = [e for e in executions if not e['fips']]
    print('not on the map (no county):', len(nofips))
    new_ids = {e['id'] for e in executions} - {e['id'] for e in (old or {}).get('executions', [])}
    for e in nofips:
        if old is not None and e['id'] in new_ids:
            note('not on the map', '%s (%s): the county "%s" could not be placed. Add the FIPS code, or spell the county as other rows do.'
                 % (e['name'], e['date'], e['county']))
    report = build_report(old, executions, articles)
    counts = {k:sum(e['status']==k for e in executions) for k in ('Yes','No')}
    clips = {('Wilson19101130' if a['id'] in ('A0187','A0695') else a['clip'])
             for a in articles if a['clip'] and not a['chk']}
    report += '\nFULL REGISTER AND EVIDENCE\n'
    report += f"  Board or school {counts['Yes']}, other {counts['No']}, unresolved {len(executions)-sum(counts.values())}\n"
    report += f"  Distinct clippings {len(clips)}, catalog rows without a reading {sum(bool(a['chk']) for a in articles)}\n"
    if 'Certificates' in wb.sheetnames:
        report += f"  Death records {len(certs)}, pages {sum(c['images'] for c in certs)}\n"
    if 'Appeals' in wb.sheetnames:
        report += f"  Court entries {len(set(a['cluster'] for a in appeals))}, people {len(set(a['eid'] for a in appeals))}\n"
    report += f"  Family relationships {len(kin)} people, {len(members)} relatives, {sum(m['name'] == '#' for m in members)} names withheld\n"
    report += f"  Prison catalog descriptions {sum('arvasarchive.org/catalog/vi_vi00990_' in e['notes'] for e in executions)}\n"
    report += f"  Next steps {sum(x['kind'] == 'Record' for x in steps)} records to request, {len(files)} execution files with a box and folder\n"
    report += f"  Pardon review 100, of whom 7 pardoned in 2021, trial summaries {sum(bool(e.get('trial') and e.get('pardon_review')) for e in executions)}\n"
    with open(os.path.join(data, 'build-report.txt'), 'w') as f:
        f.write(report)
    print()
    print(report)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
