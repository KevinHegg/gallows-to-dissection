/* node tools/audit_evidence.cjs [--check] */
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
global.window=global;
for(const f of ['data/site-data','data/certificates','data/appeals','js/evidence']) require('../'+f+'.js');
const {audit,byId,clips,texts,courts,catalog,provisional,key,eligible}=GTD_EVIDENCE;
const base='https://kevinhegg.github.io/gallows-to-dissection/';
const quote=x=>'"'+String(x??'').replaceAll('"','""')+'"';
const unique=values=>[...new Set(values)];
const join=list=>unique(list).join(' | ');
const records=audit.map(r=>{
  const {e,death,items,scans,court,urls}=r;
  return {
    id:e.id,name:e.name,execution_date:e.date,locality:e.county,record:base+'index.html#r-'+e.id,
    register_status:e.status,register_outcome:e.outcome,stated_basis:e.basis,
    check_classification:+r.weak,prior_classification_withheld:+!!GTD_DATA.case_review?.[e.id]?.reclassified,prior_reviewed_status:GTD_DATA.case_review?.[e.id]?.previousStatus||'',no_direct_source:+r.missing,
    date_difference:+r.flags.includes('Execution dates differ'),pre_execution_press_only:+r.before,
    death_record:death?.form,death_date:death?.date,death_record_category:death?.kind,
    death_images:death?join(Array.from({length:death.images},(_,i)=>base+'img/certs/'+death.file+(i?'-p'+(i+1):'')+'.jpg')):'',
    distinct_press_items:unique(items.map(key)).length,distinct_press_clips:unique(scans.map(key)).length,
    direct_press_ids:join(items.map(a=>a.id)),newspapers:join(items.map(a=>base+'index.html#news-'+a.id)),
    other_press_ids:join(r.all.filter(a=>!items.includes(a)).map(a=>a.id)),
    court_entries:join([...court.map(a=>a.url||'https://www.courtlistener.com/opinion/'+a.cluster+'/opinion/'),...r.originalCourtLinks]),
    provisional_court_ids:join(court.filter(provisional).map(a=>a.cluster)),
    prison_catalog:join(urls),checks:join(r.flags),comment:r.note
  };
});
const cohort=audit.filter(r=>GTD_DATA.case_review[r.e.id]?.cohort);
assert.equal(cohort.length,38);
assert(cohort.every(r=>r.scans.some(a=>a.text && !a.withheld)));
assert(!audit.some(r=>r.missing));
assert(!GTD_DATA.articles.some(a=>a.date.slice(0,4)>'1962'));
const planet=GTD_DATA.articles.find(a=>a.id==='A0412');
assert.equal(planet.clip_more.split(' ').length,13);
for(const id of [planet.eid,planet.related_eids]) assert(byId.get(id).items.includes(planet));
const manifest=process.env.GTD_TREE_MANIFEST?JSON.parse(fs.readFileSync(process.env.GTD_TREE_MANIFEST,'utf8')):null;
for(const a of GTD_DATA.articles.filter(a=>a.clip.startsWith('clips/audit-'))){
  for(const file of [a.clip,...a.clip_more.split(' ').filter(Boolean)]) assert(manifest?manifest[file]>0:fs.existsSync(path.join(__dirname,'..',file)),file);
}
assert.equal(byId.size,audit.length);
assert.equal(audit.length,484);
for(const id of ['anat-18650421-51680-01','anat-18650421-51680-02']){
  const r=byId.get(id);
  assert(r.originalCourtLinks.length===3 && !r.confirmedCourt && !r.missing && r.e.trial.burial_ledger);
}
assert(byId.get('anat-18680724-51131-01').confirmedCourt);
assert(!byId.get('anat-18680724-51131-01').e.pardon_review);
assert.equal(new Set(GTD_CERTS.map(c=>c.eid)).size,GTD_CERTS.length);
for(const r of GTD_CERTS.concat(GTD_APPEALS)) assert(byId.has(r.eid),r.eid);
for(const a of GTD_DATA.articles) for(const id of (a.eid+' '+a.related_eids).split(/\s+/).filter(Boolean)) assert(byId.has(id),id);
assert.equal(clips.flat().length+texts.flat().length,GTD_DATA.articles.filter(eligible).length);
assert(clips.every(g=>g.every(a=>a.clip)));
assert(texts.every(g=>g.every(a=>!a.clip)));
assert.equal(byId.get('anat-19381125-51181-01').items.filter(a=>['A0249','A0556'].includes(a.id)).length,2);
assert(!byId.get('anat-18960710-51195-01').classified);
assert(byId.get('anat-18890111-51159-01').mismatch);
assert.equal(audit.filter(r=>r.weak).length,0);
const withheld=audit.filter(r=>GTD_DATA.case_review?.[r.e.id]?.reclassified);
assert.equal(withheld.length,5);
assert(withheld.every(r=>!r.classified));
assert.equal(withheld.filter(r=>GTD_DATA.case_review[r.e.id].previousStatus==='Yes').length,3);
assert.equal(audit.filter(r=>r.e.year>=1880&&r.e.year<=1948&&r.classified).length,327);
assert.equal(byId.get('anat-19060406-51071-01').e.status,'Unknown');
assert(!eligible(GTD_DATA.articles.find(a=>a.id==='A0423')));
assert.equal(clips.length,892);
assert(audit.filter(r=>r.weak).every(r=>r.e.year>=1880&&r.e.year<=1948));
const csv=[Object.keys(records[0]),...records.map(r=>Object.values(r))].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
const file=path.join(__dirname,'../data/evidence-audit.csv');
if(process.argv.includes('--check')) assert.equal(fs.readFileSync(file,'utf8')===csv,true,'Regenerate evidence-audit.csv');
else fs.writeFileSync(file,csv);
console.log({records:audit.length,clippings:clips.length,textOnly:texts.length,deathRecords:GTD_CERTS.length,courtEntries:courts.length,folders:catalog.length,missing:audit.filter(r=>r.missing).length,check:audit.filter(r=>r.weak).length});

// The downloadable register and browser use the same source grouping.
const register=[['Execution ID','Name','Execution date','Jurisdiction','Race (recorded)','Sex (recorded)','Age (recorded)','Execution method','Offense coding (not necessarily conviction)','Rape-related coding','Body disposition classification','Reported disposition','Medical school or destination','Disposition evidence','Provenance','Original disposition code','Newspaper items (direct)','Newspaper scans (direct)','Death record scan(s)','Court entries (including provisional)','Prison catalog (description, not scan)','Evidence cautions','Research notes','Case and all linked primary sources','Original offense label','Occupation (recorded)','Original occupation code','Occupation source']];
for(const [i,r] of records.entries()){
  const e=audit[i].e;
  register.push([e.id,e.name,e.date,e.county,e.race,e.sex,e.age,e.method,e.crime,e.rape,e.status,e.outcome,e.school,e.body,e.basis,e.was,r.direct_press_ids,join(audit[i].scans.map(a=>base+a.clip)),r.death_images,r.court_entries,r.prison_catalog,r.checks,r.comment,r.record,e.crime_original,e.occupation,e.occupation_code,e.occupation_source]);
}
const pathReg=path.join(__dirname,'../data/research-register.csv');
const output=register.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
if(process.argv.includes('--check')) assert(fs.readFileSync(pathReg,'utf8')===output,'Regenerate research-register.csv');
else fs.writeFileSync(pathReg,output);
