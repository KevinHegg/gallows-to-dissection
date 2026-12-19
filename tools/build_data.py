#!/usr/bin/env python3
"""Rebuild the site's data files from the master workbook.

Usage:
    python3 tools/build_data.py "path/to/MASTER - Virginia executions and the State Anatomical Board 1880-1962.xlsx"

Download the master Google Sheet as .xlsx, run this, then commit the changed files in data/.
It reads the "Executions" and "Articles" tabs and writes:

    data/site-data.js      everything the page loads (executions and articles)
    data/executions.csv    one record per execution, for download
    data/articles.csv      one record per newspaper article, for download

What is deliberately left out of the public files:
  * transcriptions of articles published in 1929 or later (possibly still in copyright);
    the citation and link stay
  * links to private Google Drive files
Clip images in clips/ are attached to an article when a file with the matching name exists
and the article was published before 1929.
"""
import csv
import datetime
import json
import os
import re
import sys

from openpyxl import load_workbook

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DOMAIN_BEFORE = '1929'

# Map placement only: rows whose FIPS is missing or obsolete, matched on the county text.
PLACE_FIPS = {
    'Montgomery': '51121', 'Boydton': '51117', 'Boydton/Suffolk': '51117', 'Lexington': '51163',
    'Fincastle': '51023', 'Bowling Green': '51033', 'Petersburg City': '51730', 'Norfolk City': '51710',
    'Dinwiddie': '51053', 'Henry County': '51089', 'Madison County': '51113', 'Lovingston': '51125',
    'Newcastle': '51045', 'Emporia': '51081', 'Bedford City': '51019', 'King William': '51101',
    'Lynchburg City': '51680',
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
    return v.strip() if isinstance(v, str) else v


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


def school_key(school):
    s = school.lower()
    if s.startswith('university of virginia'):
        return 'uva'
    if s.startswith('medical college of virginia'):
        return 'mcv'
    if s.startswith('university college of medicine'):
        return 'ucm'
    if 'medical college' in s:
        return 'college'
    if 'anatomical board' in s:
        return 'board'
    return ''


def main(path):
    wb = load_workbook(path, data_only=True)
    ex_rows = read_tab(wb['Executions'])
    ar_rows = read_tab(wb['Articles'])
    clips_dir = os.path.join(ROOT, 'clips')
    have_clips = set(os.listdir(clips_dir)) if os.path.isdir(clips_dir) else set()

    executions = []
    for r in ex_rows:
        eid = r['ID']
        fips = str(r.get('FIPS') or '')
        county = str(r.get('County / city') or '')
        map_fips = PLACE_FIPS.get(county, fips if re.fullmatch(r'51\d{3}', fips) else '')
        rec = {
            'id': eid,
            'name': display_name(r['Name of Offender']),
            'sort': str(r['Name of Offender']),
            'date': str(r['Execution date']),
            'year': int(r['Year']),
            'county': '' if county == '#N/A' else county,
            'fips': map_fips,
            'race': str(r.get('Race') or ''),
            'sex': str(r.get('Sex') or ''),
            'age': r.get('Age') or '',
            'crime': str(r.get('Crime') or ''),
            # The sheet's "Rape related" flag is incomplete, so the charge text decides as well.
            'rape': 1 if (str(r.get('Rape related') or '') in ('1', '1.0')
                          or re.search(r'rape', str(r.get('Crime') or ''), re.I)) else 0,
            'method': str(r.get('Method') or ''),
            'status': str(r.get('Sent to Anatomical Board') or 'Unknown'),
            'outcome': str(r.get('Outcome') or ''),
            'school': str(r.get('Medical school / destination') or ''),
            'body': str(r.get('What happened to the body') or ''),
            'family': str(r.get('Family claim / opposition') or ''),
            'board': str(r.get('Anatomical Board involvement') or ''),
            'basis': str(r.get('Evidence basis') or ''),
            'dc': str(r.get('Death certificate URL') or ''),
            'notes': str(r.get('Research notes') or ''),
            'orig': str(r.get('Notes (original sheet)') or ''),
            'change': str(r.get('Change vs. original') or ''),
            # what Kevin's sheet said before the AI-assisted pass: Yes, No, No data, Maybe, or (not in original sheet)
            'was': str(r.get('Original sheet status') or ''),
        }
        rec.update(OVERRIDES.get(eid, {}))
        rec['dest'] = school_key(rec['school']) if rec['status'] == 'Yes' else ''
        executions.append(rec)
    ids = {e['id'] for e in executions}

    articles = []
    for r in ar_rows:
        date = str(r.get('Issue date') or '')
        public = date[:4] < PUBLIC_DOMAIN_BEFORE if date[:4].isdigit() else False
        clipname = str(r.get('Clip file') or '')
        clip = slug(clipname) if clipname else ''
        clip = ('clips/' + clip) if (clip in have_clips and public) else ''
        text = str(r.get('Transcription') or '')
        other = str(r.get('Other copies') or '')
        other = re.sub(r'\s*\(clip: https://drive\.google\.com[^)]*\)', '', other)
        url = str(r.get('Page URL') or '')
        eid = str(r.get('Execution ID') or '')
        articles.append({
            'id': r['Article ID'],
            'type': str(r.get('Article type') or ''),
            'eid': eid if eid in ids else '',
            'paper': str(r.get('Newspaper') or ''),
            'date': date,
            'page': r.get('Page') or '',
            'archive': str(r.get('Archive') or ''),
            'url': url if url.startswith('http') else '',
            'text': text if public else '',
            'withheld': 0 if public else 1,
            'clip': clip,
            'other': other,
            'finding': str(r.get('Article finding (Muse)') or ''),
            'topic': str(r.get('Topic / headline') or ''),
            'notes': str(r.get('Notes') or ''),
            'by': str(r.get('Found by') or ''),
        })

    counts = {}
    for a in articles:
        if a['eid']:
            counts[a['eid']] = counts.get(a['eid'], 0) + 1
    for e in executions:
        e['n'] = counts.get(e['id'], 0)

    data = os.path.join(ROOT, 'data')
    with open(os.path.join(data, 'site-data.js'), 'w') as f:
        f.write('/* Generated by tools/build_data.py. Do not edit by hand. */\n')
        f.write('window.GTD_DATA = {\n"built": ' + json.dumps(datetime.date.today().isoformat()) + ',\n"executions": [\n')
        f.write(',\n'.join(json.dumps(e, ensure_ascii=False) for e in executions))
        f.write('\n],\n"articles": [\n')
        f.write(',\n'.join(json.dumps(a, ensure_ascii=False) for a in articles))
        f.write('\n]};\n')
    for name, recs in (('executions.csv', executions), ('articles.csv', articles)):
        with open(os.path.join(data, name), 'w', newline='') as f:
            w = csv.DictWriter(f, fieldnames=list(recs[0].keys()))
            w.writeheader()
            w.writerows(recs)
    used = {a['clip'][6:] for a in articles if a['clip']}
    print('executions', len(executions), '| articles', len(articles), '| clips attached', len(used),
          '| unused clip files', len(have_clips - used))
    nofips = [e['name'] for e in executions if not e['fips']]
    print('not on the map (no county):', len(nofips))


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
