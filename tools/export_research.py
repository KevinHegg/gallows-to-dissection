#!/usr/bin/env python3
"""Build scholar-facing exports from the public snapshot, without granting access to the private master.

Run from a complete checkout after build_data.py and audit_evidence.cjs.
--tree accepts a Git tree manifest [path, sha, byte count] when auditing a partial checkout.
"""
import argparse
import csv
import json
import re
from collections import defaultdict, Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = 'https://kevinhegg.github.io/gallows-to-dissection/'

def rows(name):
    with (ROOT / 'data' / name).open(newline='') as f:
        return list(csv.DictReader(f))

def csv_out(name, data):
    with (ROOT / 'data' / name).open('w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=list(data[0])); w.writeheader(); w.writerows(data)

def unique(values):
    return list(dict.fromkeys(v for v in values if v))

def join(values):
    return ' | '.join(unique(values))

def source_urls(a):
    loc = re.search(r'Library of Congress (sn\d+/[\d-]+/ed-\d+/\?sp=\d+)', a['locator'])
    vc = re.search(r'Virginia Chronicle ([A-Za-z]+\d{8}\.\d+\.\d+)', a['locator'])
    return join(['https://www.loc.gov/resource/'+loc[1] if loc else '',
                 'https://www.virginiachronicle.com/?a=d&d='+vc[1] if vc else ''])

def main():
    parser=argparse.ArgumentParser(); parser.add_argument('--tree', type=Path)
    opts=parser.parse_args()
    e, a, c, p, audit = (rows(n) for n in ('executions.csv', 'articles.csv', 'certificates.csv', 'appeals.csv', 'evidence-audit.csv'))
    by_id={r['id']:r for r in e}; assert len(by_id)==len(e)
    by_a={r['id']:r for r in a}; check={r['id']:r for r in audit}; assert set(check)==set(by_id)
    court=defaultdict(list); vital=defaultdict(list); press=defaultdict(list)
    paths=defaultdict(list)
    for x in a:
        for eid in (x['eid']+' '+x['related_eids']).split():
            assert eid in by_id; press[eid].append(x)
        for path in (x['clip']+' '+x['clip_more']).split(): paths[path].append(x)
    cert_paths={}
    for x in c:
        vital[x['eid']].append(x)
        for path in [x['scan'],x['page2'],'img/certs/'+x['file']+'-line.jpg' if x['detail']=='1' else '']:
            if path: cert_paths[path]=x
    for x in p: court[x['eid']].append(x)
    # Preserve the original capture-to-reading relationship when a better crop replaced it.
    alternate=defaultdict(list)
    for name in ['source-scans','press-recovery','lead-readings']:
        q=ROOT/'tools'/f'{name}.json'
        if q.exists():
            for aid,record in json.loads(q.read_text()).items():
                if aid not in by_a: continue
                for field in ('clip','capture'):
                    path=record.get(field,'')
                    if path.startswith('clips/'): alternate[path].append(by_a[aid])
    if opts.tree:
        files={x[0]:x[2] for x in json.loads(opts.tree.read_text()) if x[0].startswith(('clips/','img/'))}
    else:
        files={str(f.relative_to(ROOT)):f.stat().st_size for d in ('clips','img') for f in (ROOT/d).rglob('*') if f.is_file() and f.suffix.lower() in ('.jpg','.jpeg','.png','.pdf')}
    files={k:v for k,v in files.items() if Path(k).suffix.lower() in ('.jpg','.jpeg','.png','.pdf')}
    assert not (set(paths)|set(cert_paths))-set(files), sorted((set(paths)|set(cert_paths))-set(files))
    capture_review=json.loads((ROOT/'tools'/'capture-review.json').read_text()) if (ROOT/'tools'/'capture-review.json').exists() else []
    if capture_review:
        capture_export=[dict(x, **{'Open public file':BASE+x['Public file']}) for x in capture_review]
        csv_out('capture-reconciliation.csv',capture_export)
        assert all(x['Public file'] in files for x in capture_review)
    extra={x['Public file']:x for x in capture_review if x['Public file'].startswith('clips/drive-audit/') and not x['Reconciliation result'].startswith('Exact duplicate')}
    assets=[]
    for path,size in sorted(files.items()):
        articles=paths.get(path,[]); old=alternate.get(path,[]); cert=cert_paths.get(path)
        eids=[]; aids=[]; dates=[]; names=[]; metadata=[]; sources=[]
        if articles or old:
            kind='Newspaper file'; status='Linked to newspaper entry' if articles else 'Earlier / alternate capture'
            for x in articles or old:
                eids.extend((x['eid']+' '+x['related_eids']).split()); aids.append(x['id']); dates.append(x['date']);
                metadata.append(f"{x['paper']}, {x['date']}"+(f", p. {x['page']}" if x['page'] else ''))
                sources.extend(source_urls(x).split(' | '))
            if articles and all(x['chk'] not in ('','excerpt') for x in articles): status='Linked lead / not verified'
        elif cert:
            kind='Death record';status='Detail image' if path.endswith('-line.jpg') else 'Linked death-record scan'
            eids=[cert['eid']]; dates=[cert['date']];metadata=[cert['form']]
        elif path in extra:
            x=extra[path]; kind='Newspaper file';status=x['Reconciliation result'];metadata=['Saved label (unverified): '+x['Saved capture label'], x['Verification note']]
        elif path.startswith('clips/'):
            kind='Newspaper file';status='Supplementary capture – no active article link'
        elif path == 'img/research/swanson-1910-clemency-excerpt.pdf':
            kind='Government document'; status='Original government report excerpt'
            eids=['anat-19080911-51113-01']; dates=['1910-01-31']
            metadata=['Virginia Senate Document No. 5, January 31, 1910, pp. 56–63. Clemency report of Governor Claude A. Swanson.']
            sources=['https://books.google.com/books?id=9Jd9KqVxweMC&printsec=frontcover']
        elif path.startswith('img/research/'):
            kind='Research image';status='Research lead or supporting image'
        elif path.startswith('img/cases/'):
            kind='Case illustration';status='Supplementary / exhibit detail'
        elif path.startswith('img/certs/'):
            kind='Death record';status='Supplementary scan or derivative – no active certificate link'
        else:
            kind='Exhibit image / document';status='Exhibit or supplementary image'
        names=[by_id[q]['name'] for q in unique(eids) if q in by_id]
        assets.append({'File':path,'Type':kind,'Access status':status,'Date':join(dates),'Name(s)':join(names),
            'Citation':join(metadata),'Article IDs':join(aids),'Execution IDs':join(eids),'Bytes':size,
            'Open file':BASE+path,'Archive source(s)':join(sources)})
    csv_out('source-assets.csv',assets)
    (ROOT/'data'/'source-assets.json').write_text(json.dumps(assets,ensure_ascii=False,separators=(',',':'))+'\n')
    register=[]
    for x in sorted(e,key=lambda r:(r['date'],r['name'])):
        eid=x['id']; z=check[eid]; original=x['was']!='(not in original sheet)';
        register.append({'Execution ID':eid,'Name':x['name'],'Execution date':x['date'],
            'Jurisdiction':x['county'],'Race (recorded)':x['race'],'Sex (recorded)':x['sex'],'Age (recorded)':x['age'],
            'Execution method':x['method'],'Offense coding (not necessarily conviction)':x['crime'],
            'Rape-related coding':'Yes' if x['rape']=='1' else 'No','Body disposition classification':
                {'Yes':'Board or medical school','No':'Other disposition','Unknown':'Unknown','Maybe':'Uncertain','Conflicting':'Conflicting'}.get(x['status'],x['status']),
            'Reported disposition':x['outcome'],'Medical school or destination':x['school'],'Disposition evidence':x['basis'],
            'Provenance':'Original register' if original else 'Added during AI-assisted research',
            'Original disposition code':x['was'] if original else 'Not in original register',
            'Newspaper items (direct)':z['distinct_press_items'],'Newspaper scans (direct)':z['distinct_press_clips'],
            'Death record scan(s)':z['death_images'],'Court entries (including provisional)':z['court_entries'],
            'Prison catalog (description, not scan)':z['prison_catalog'],'Evidence cautions':z['checks'],
            'Research notes':x['notes'],'Case and all linked primary sources':z['record']})
    csv_out('research-register.csv',register)
    assert len(register)==len(e)
    print('Source files:',len(assets),'types:',dict(Counter(r['Type'] for r in assets)))
    print('Register:',len(register),'rows','source images:',sum(r['Access status']=='Linked to newspaper entry' for r in assets))

if __name__=='__main__': main()
