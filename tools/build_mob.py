#!/usr/bin/env python3
"""Write data/mob.js and data/mob.csv for mob.html.

    python3 tools/build_mob.py INVENTORY.xlsx LYNCHINGS.xlsx

INVENTORY.xlsx is the private "Combined threatened lynchings inventory". LYNCHINGS.xlsx is the confirmed lynching list.
Keep both outside the repository. Only two things leave them: yearly counts, and the threat record of a person who is
already in data/executions.csv. Names of people who were threatened and not executed stay in the private inventory.
Run this after tools/build_data.py. It reads data/executions.csv and does not change it.
"""
import collections, csv, json, pathlib, re, sys
import openpyxl

ROOT = pathlib.Path(__file__).resolve().parent.parent
SOURCES = [('In working master', 'Threat research file'), ('On threats website', 'Virginia Threats Over Time'),
           ('In Hegg legal lynchings', 'Hegg’s legal lynching research')]
# One list in the private inventory is another scholar's unpublished research. Nothing that comes
# from it may be written here: a person known only from his list is skipped, and dates, places, race and citations
# are read from the other lists' own source records.
WITHHELD = 'Beck list'
# Found by searching the text of the articles on this site for "lynch" and "mob", then reading each one.
ARTICLES = {'anat-18960710-51195-01': 'A0662', 'anat-19021003-51109-01': 'A0849', 'anat-19060803-51163-01': 'A0799',
            'anat-19210624-51087-01': 'A0646', 'anat-19051124-51067-01': 'A0419'}
# Found in December 2026 by searching the text of Library of Congress newspapers, 1880-1932, and then the court opinions.
# Execution ID: (first report, county or city, source, ID in the inventory when the person is already there under another name).
FOUND = {
    'anat-18910421-51540-01': ('1888-12', 'Charlottesville', 'Staunton Spectator, 1889-01-16', 'THR-0160'),
    'anat-18980520-51117-01': ('1898-05', 'Mecklenburg', 'The Times (Richmond), 1898-05-12', ''),
    'anat-19020829-51195-01': ('1901-12', 'Wise', 'The Times (Richmond), 1902-08-24', ''),
    'anat-19050106-51760-01': ('1904-07', 'Richmond City', 'Alexandria Gazette, 1904-07-07', ''),
    'anat-19100603-51510-01': ('1910-01', 'Alexandria', 'Times-Dispatch (Richmond), 1910-01-15', ''),
    'anat-19141218-51147-01': ('1914-10', 'Prince Edward', 'Richmond Virginian, 1914-10-24', 'THR-0751'),
    'anat-19170831-51037-01': ('1917-07', 'Charlotte', 'Richmond Virginian, 1917-07-20', ''),
    'anat-19220207-51023-01': ('1920-12', 'Botetourt', 'Thompson v. Commonwealth, 131 Va. 847', 'THR-0807')}
# tools/mob-effects.csv is written by hand: one row for each kind of effect a source reports in a case.
KINDS = ['moved', 'guard', 'rush', 'lawyer', 'refused', 'jury', 'mercy', 'confession']


def rows(path, sheet=None):
    book = openpyxl.load_workbook(path, read_only=True, data_only=True)
    r = [list(x) for x in (book[sheet] if sheet else book.worksheets[0]).iter_rows(values_only=True) if any(x)]
    return [dict(zip(r[0], ['' if c is None else str(c).strip() for c in x])) for x in r[1:]]


def main():
    records = collections.defaultdict(list)
    for s in rows(sys.argv[1], 'Source records'):
        if s['Source list'] != WITHHELD:
            records[s['Person ID']].append(s)
    people = []
    for p in rows(sys.argv[1], 'People'):
        own = records.get(p['ID'])
        if not own:
            continue
        # The Hegg legal lynching rows carry the date of the execution, not of the threat.
        dated = [s for s in own if s['Source list'] != 'Hegg legal lynchings' and re.match(r'1[89]\d\d', s['Date as recorded'])]
        dated.sort(key=lambda s: (s['Date as recorded'][:4], -len(s['Date as recorded']), s['Date as recorded']))
        exact = sorted(s['Date as recorded'] for s in dated if len(s['Date as recorded']) == 10)
        p['First threat'] = exact[0] if exact else dated[0]['Date as recorded'] if dated else ''
        p['County or city'] = next((s['County'] for s in dated or own if s['County']), '')
        p['Race'] = next((m[1] for s in own for m in [re.match(r'(Black|Mulatto|White|Greek)', s['Race as recorded'])] if m), '')
        p['Race'] = {'Mulatto': 'Black'}.get(p['Race'], p['Race'])
        p['when'] = next((s['Date as recorded'] for s in own if re.search(r'1[89]\d\d', s['Date as recorded'])), '')
        p['cites'] = [c.strip() for s in own if s['Source list'] == 'Threats website' for c in s['Citations'].split('\n') if re.search(r'\d{4}-\d\d', c)]
        people.append(p)
    lynched = rows(sys.argv[2])
    ex = list(csv.DictReader(open(ROOT / 'data/executions.csv', encoding='utf-8-sig')))
    ids = {e['id'] for e in ex}
    threat = {}
    for p in people:
        x = p['Execution ID']
        if not x:
            continue
        if x not in ids or x in threat:
            sys.exit(f'Inventory {p["ID"]}: execution {x} is missing or used twice')
        threat[x] = {'first': p['First threat'], 'place': p['County or city'],
                     'src': [label for col, label in SOURCES if p[col] == 'Yes'],
                     'cite': list(dict.fromkeys(p['cites']))[:2]}
    for x, a in ARTICLES.items():
        if x not in ids:
            sys.exit(f'{x} is not in the register')
        if x not in threat:
            threat[x] = {'first': '', 'place': '', 'src': ['Newspaper report on this site'], 'cite': [], 'art': a}
    added = [x for x in ARTICLES if 'art' in threat[x]]
    for x, (first, place, cite, inv) in FOUND.items():
        if x not in ids or x in threat:
            sys.exit(f'{x} is not in the register or is already in the inventory')
        threat[x] = {'first': first, 'place': place, 'src': ['Newspaper and court search, 2026'], 'cite': [cite], 'new': 1}
        if inv and not any(p['ID'] == inv for p in people):
            sys.exit(f'{inv} is not in the inventory')
        if not inv:
            added.append(x)
    effects = collections.defaultdict(dict)
    for r in csv.DictReader(open(ROOT / 'tools/mob-effects.csv', encoding='utf-8')):
        x, k = r['execution_id'], r['kind']
        if x not in threat or k not in KINDS or k in effects[x] or not r['source'] or next(e['name'] for e in ex if e['id'] == x) != r['name']:
            sys.exit(f'mob-effects.csv: check {r}')
        effects[x][k] = r['source']
    by = {e['id']: e for e in ex}
    year = lambda s: int(re.search(r'1[89]\d\d', s)[0])
    count = lambda ys: [[y, n] for y, n in sorted(collections.Counter(ys).items())]
    out = {
        'people': [[e['id'], e['name'], e['date'], e['race'], e['crime']] for e in sorted(ex, key=lambda e: e['date']) if int(e['year']) >= 1880],
        'threat': threat,
        'lynched': count(int(l['Victim Id'][2:6]) for l in lynched),
        'threatened': count([year(p['First threat'] or p['Executed'] or p['when']) for p in people]
                            + [year(threat[x]['first'] or by[x]['date']) for x in added]),
        'effects': effects,
        'totals': {'lynched': len(lynched), 'lynched_black': sum(l['Race'].lower() == 'black' for l in lynched),
                   'threatened': len(people) + len(added),
                   'threatened_black': sum(p['Race'] == 'Black' for p in people) + sum(by[x]['race'] == 'Black' for x in added),
                   'threatened_race_known': sum(bool(p['Race']) for p in people) + sum(by[x]['race'] in ('Black', 'White') for x in added),
                   'later_lynched': sum(p['Outcome'] == 'Lynched' for p in people),
                   'executed_threatened': len(threat)},
    }
    (ROOT / 'data/mob.js').write_text('/* Threatened lynchings, lynchings and executions by year, and the executed people who had been threatened first. '
        'Generated by tools/build_mob.py. Do not edit by hand. */\nwindow.GTD_MOB = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')
    with open(ROOT / 'data/mob.csv', 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f)
        w.writerow(['execution_id', 'name', 'executed', 'race', 'offense', 'first_threat', 'threat_county', 'sources', 'newspaper'])
        for e in sorted(ex, key=lambda e: e['date']):
            t = threat.get(e['id'])
            if t:
                w.writerow([e['id'], e['name'], e['date'], e['race'], e['crime'], t['first'], t['place'], '; '.join(t['src']), '; '.join(t['cite'] or ([t['art']] if 'art' in t else []))])
    with open(ROOT / 'data/mob-effects.csv', 'w', newline='', encoding='utf-8-sig') as f:
        w = csv.writer(f)
        w.writerow(['execution_id', 'name', 'executed', 'race', 'offense', *KINDS])
        for e in sorted(ex, key=lambda e: e['date']):
            if e['id'] in threat and int(e['year']) >= 1880:
                w.writerow([e['id'], e['name'], e['date'], e['race'], e['crime'], *[effects.get(e['id'], {}).get(k, '') for k in KINDS]])
    print(f"mob: {len(threat)} executed people threatened first, {len(people)} threatened, {len(lynched)} lynched")


if __name__ == '__main__':
    main()
