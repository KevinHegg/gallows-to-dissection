/* Shared inventory and record-level audit. The build and the browser run the same checks. */
(function (w) {
  'use strict';
  const {executions, articles}=w.GTD_DATA, deaths=w.GTD_CERTS, appeals=w.GTD_APPEALS;
  const groups=(list,key)=>{
    const m=new Map();
    for(const x of list){
      const k=key(x);
      if(!m.has(k)) m.set(k,[]);
      m.get(k).push(x);
    }
    return [...m.values()];
  };
  const files=e=>[...new Set((e.notes||'').match(/https:\/\/arvasarchive\.org\/catalog\/vi_vi00990_[a-z0-9_]+/ig)||[])];
  const context=new Set(['A0784','H0187','H0189','H0199']);
  const direct=(a,id)=>!(a.id==='A0113'&&id==='anat-19020909-51193-01')&&!context.has(a.id)&&!/connection unverified/i.test(a.type);
  const readable=a=>a.text&&!a.withheld&&!/^\[Note in original sheet|^\[illegible\](?:\s*Phrase passage.*)?$/i.test(a.text);
  const eligible=a=>(!a.chk||a.chk==='excerpt')&&(a.clip||readable(a));
  // The Roanoke Times item survives in two scans of the same printing.
  const key=a=>['A0187','A0695'].includes(a.id)?'Wilson19101130':a.clip||[a.paper,a.date,a.page,a.text].join('|');
  const press=groups(articles.filter(eligible),key);
  const clips=press.filter(g=>g[0].clip), texts=press.filter(g=>!g[0].clip);
  const courts=groups(appeals,a=>a.cluster), catalog=groups(executions.flatMap(e=>files(e).map(url=>({e,url}))),x=>x.url);
  const ids=a=>[a.eid,...(a.related_eids||'').split(/\s+/)].filter(Boolean);
  const linked=new Map(executions.map(e=>[e.id,[]]));
  for(const a of articles) for(const id of ids(a)) linked.get(id)?.push(a);
  const provisional=a=>/order was not read/.test(a.basis);
  const cautions={
    'anat-18680724-51131-01':'County Court Order Book 46, September 14, 1869, confirms Anthony was executed in 1868 and authorizes payment for a coffin. July 24 was the scheduled date; actual day and burial remain unverified.',
    'anat-18890111-51159-01':'The death return gives January 18. The January 14 and 18 reports support January 11 provisionally.',
    'anat-19030116-51740-01':'The burial permit names Charlottesville. The Portsmouth Star reports shipment to the university. Neither documents receipt.',
    'anat-19381125-51069-01':'The press describes temporary Board custody. The death certificate names Strasburg. These accounts describe different stages.'
  };
  // Keep the full revision history in the audit export. In the exhibit, explain
  // the evidence for each disputed finding without repeating the old codes.
  const readingNotes={
    'anat-18960710-51195-01':'Two newspapers (A0661 and A0662) give July 16 as the execution date. The conflicting date of July 10 leaves the execution date uncertain pending confirmation from the Wise County court. Neither paper identifies who took custody.',
    'anat-19050324-51191-01':'Three reports (A0747, A0829 and A0851) describe the execution. None confirms shipment to Richmond or identifies a recipient.',
    'anat-19051122-51036-01':'A0418 and A0850 describe plans to send the body to the University of Virginia. Neither confirms shipment or receipt. The reports disagree on the execution date, so November 22 remains provisional.',
    'anat-18960414-51580-01':'The Richmond Dispatch dates the alleged assault to April 14, 1896. Its June 19 dispatch reports the execution that morning and burial that afternoon.',
    'anat-19000621-unknown-01':'The June 21 newspapers (H0229 and H0232) date the execution to June 20. H0072 describes the sheriff’s plan for burial. Whether he carried it out remains unknown.',
    'anat-19001228-51590-01':'A0837 describes the casket Griffin’s mother supplied and the family’s plans for burial in Brucetown. A0852 reports a request for intervention. Neither establishes family custody or burial.'
  };
  const audit=executions.map(e=>{
    const all=linked.get(e.id), items=all.filter(a=>eligible(a)&&direct(a,e.id)), scans=items.filter(a=>a.clip);
    const death=deaths.find(c=>c.eid===e.id), court=appeals.filter(a=>a.eid===e.id), urls=files(e);
    const classified=['Yes','No'].includes(e.status);
    const before=items.length>0&&items.every(a=>a.type==='Report before the execution'||(a.date&&a.date<e.date));
    // A government letter that reports the execution counts as a source in its own right.
    const letter=/transcription\.si\.edu\/view\//.test(e.notes||'');
    const originalCourtLinks=e.trial?.court_record_links||[];
    const confirmedCourt=!!e.trial?.execution_source&&originalCourtLinks.includes(e.trial.execution_source);
    const pairedBurial=originalCourtLinks.length>=2 && !!e.trial?.burial_ledger && e.trial.links.some(x=>x[1]===e.trial.burial_ledger);
    const missing=!pairedBurial&&!death&&!items.length&&!letter&&!confirmedCourt&&!court.some(a=>!provisional(a));
    const review=w.GTD_DATA.case_review?.[e.id];
    const weak=classified&&(review?!review.supported:['None','Original sheet note only','Burial reference'].includes(e.basis)||
      (/Newspaper/i.test(e.basis)&&!death&&(!items.length||before||!items.some(readable)))||
      (/death (certificate|register)/i.test(e.basis)&&!death));
    const mismatch=!!death&&death.date!==e.date;
    const storage=death?.kind==='stored';
    const flags=[];
    if(missing) flags.push('No linked death record, direct newspaper item or nonprovisional court entry');
    if(!death&&!scans.length) flags.push((confirmedCourt||pairedBurial)?'Original court record linked; no local scan':'No death or direct newspaper image');
    if(confirmedCourt&&e.id==='anat-18680724-51131-01') flags.push('Execution in 1868 confirmed; exact day provisional');
    if(pairedBurial) flags.push('Court sentences and unnamed burial entry agree. Identity and date strongly corroborated, no named execution return.');
    if(before) flags.push('Direct newspaper coverage precedes execution');
    if(e.basis==='None') flags.push('No disposition source listed');
    if(weak) flags.push('Check basis for classified disposition');
    if(review?.reclassified) flags.push('Prior classification withheld pending evidence');
    if(!classified) flags.push({Unknown:'Disposition unknown',Maybe:'Disposition uncertain',Conflicting:'Conflicting accounts of disposition'}[e.status]);
    if(storage) flags.push('Storage recorded, subsequent use unknown');
    if(mismatch||review?.dateConflict||['anat-18960710-51195-01','anat-19040917-unknown-01'].includes(e.id)) flags.push('Execution dates differ');
    if(death?.kind==='buried'&&e.status==='Yes') flags.push('Compare burial entry with reported shipment');
    if(court.some(provisional)) flags.push('Provisional court match');
    if(all.some(a=>!direct(a,e.id))) flags.push('Contextual article excluded from direct evidence');
    const note=review?.note||cautions[e.id]||(storage?'The death record indicates storage. It does not document subsequent anatomical use.':
      weak?(e.basis==='Original sheet note only'?'The disposition rests on a note in the original register.':
        e.basis==='Burial reference'?'Only a burial reference supports the classification.':'Check the source for this classification. The attached material does not establish the disposition on its own.'):'');
    return {e,items,scans,death,court,originalCourtLinks,confirmedCourt,urls,missing,weak,before,mismatch,storage,flags,note,classified,all};
  });
  const byId=new Map(audit.map(r=>[r.e.id,r]));
  w.GTD_EVIDENCE={audit,byId,clips,texts,courts,catalog,provisional,key,eligible,direct,readable};
  if(!w.document) return;
  const host=document.getElementById('ev-bars');
  if(!host) return;
  for(const row of audit){
    const review=w.GTD_DATA.case_review?.[row.e.id];
    if(review?.reclassified){
      row.flags=row.flags.filter(flag=>flag!=='Prior classification withheld pending evidence');
      if(readingNotes[row.e.id]){
        row.note=readingNotes[row.e.id];
        row.bodyInNote=true;
      }
    }else if(review?.correctedDate && readingNotes[row.e.id]){
      row.note=readingNotes[row.e.id];
    }
  }
  const el=(tag,cls,text)=>{
    const n=document.createElement(tag);
    if(cls) n.className=cls;
    if(text!=null) n.textContent=text;
    return n;
  };
  const by=id=>document.getElementById(id);
  const link=(title,href)=>{
    const a=el('a','ev-action',title);
    a.href=href;
    if(!href.startsWith('#')){a.target='_blank';a.rel='noopener';}
    return a;
  };
  const button=(title,type,id)=>{
    const b=el('button','ev-action',title);
    b.type='button';
    b.dataset[type]=id;
    return b;
  };
  const record=e=>button(e.name,'record',e.id);
  const row=(title,detail,actions,more='')=>({title,detail,actions,search:[title,detail,more].join(' ').toLowerCase()});
  const people=list=>[...new Set(list)].map(id=>byId.get(id)?.e).filter(Boolean);
  const newspaper=(list,lead=false)=>list.map(g=>{
    const a=g.find(x=>x.reading==='checked'&&x.type!=='Alternate capture')||g.find(x=>x.type!=='Alternate capture')||g[0];
    const names=people(g.flatMap(a=>ids(a).filter(id=>direct(a,id))));
    const what=lead?'Unverified capture':!a.clip?'Text only':!g.some(readable)?'Image only':a.reading==='checked'?'Image and transcript':'Image and text';
    const title=[a.paper,a.date,a.page?'p. '+a.page:''].filter(Boolean).join(' · ');
    const detail=[g.map(x=>x.id).join(' / '),what,a.topic||a.head,names.map(e=>e.name).join(', ')].filter(Boolean).join(' · ');
    return row(title,detail,()=>[button(lead?'Inspect capture':a.clip?'Open clipping':'Read text','newspaper',a.id),
      ...names.map(record)],g.map(x=>[x.text,x.locator,x.sum].join(' ')).join(' '));
  });
  const seen=new Set(clips.flatMap(g=>g.map(a=>a.clip)));
  const leads=groups(articles.filter(a=>a.clip&&!eligible(a)&&!seen.has(a.clip)),key);
  const photos=[['1893','Sixth Club','1892'],['1898–99','Eighth Club','1898'],['1899–1900','Sixth Club','1899'],['1909','Third Club','1908']];
  const laws=[['1884','Chapter 48 · Distribution of bodies','acts-1884-chapter-48'],['1948','Chapter 19 · Transfer of the Board’s duties','code-1948-chapter-19']];
  const categories=[
    ['press','Newspaper clippings','On site',newspaper(clips),'Each clipping has accompanying text. Some transcripts cover only part of an article. Search by name, phrase, date or article ID.'],
    ['vital','Death records','On site',deaths.map(c=>row(byId.get(c.eid).e.name+' · '+c.date,c.form,()=>[
      ...Array.from({length:c.images},(_,i)=>link(c.images>1?'Page '+(i+1):'View scan','img/certs/'+c.file+(i?'-p'+(i+1):'')+'.jpg')),
      button('Case file and transcription','record',c.eid)],c.name+' '+c.lines.flat().join(' '))),'Certificates and register entries occupy '+deaths.reduce((n,c)=>n+c.images,0)+' pages. Dates here follow the documents.'],
    ['files','Prison file descriptions','Library of Virginia',catalog.map(g=>row(g.map(x=>x.e.name).join(', '),g[0].e.date+' · '+g[0].url.split('/').pop(),()=>[link('Catalog entry',g[0].url),...g.map(x=>record(x.e))])),'Finding aids describe the folders. A catalog entry does not establish what a particular document says.'],
    ['court','Court entries','CourtListener',courts.map(g=>row(g[0].case+' · '+g[0].cite,[g[0].court,g[0].date.slice(0,4),g.some(provisional)?'Provisional identification':g[0].kind].join(' · '),()=>[link('CourtListener',g[0].url||'https://www.courtlistener.com/opinion/'+g[0].cluster+'/opinion/'),...people(g.map(a=>a.eid)).map(record)],g.map(a=>byId.get(a.eid).e.name).join(' '))),'Each opinion or order counts once, even when several people appear. Provisional matches rely on names and dates.'],
    ['early-court','Original court records','FamilySearch',audit.flatMap(r=>(r.originalCourtLinks||[]).map(url=>row(r.e.name+' · '+(r.e.trial.links.find(x=>x[1]===url)?.[0]||'Court record'),r.e.county,()=>[link('Original record',url),record(r.e)]))),'Original city, county and circuit court records. The Lynchburg sentences are corroborated by a shared burial entry. An execution-specific expense order confirms Anthony’s execution in 1868; the scheduled day is provisional.'],
    ['executive','Government report','On site',[row('Governor Swanson · 1910 clemency report','Virginia Senate Document No. 5, pp. 56–63',()=>[link('Original scan excerpt','img/research/swanson-1910-clemency-excerpt.pdf'),record(byId.get('anat-19080911-51113-01').e)])],'Original legislative report records clemency decisions and respites.'],
    ['text','Newspaper text only','On site',newspaper(texts),'Transcribed passages without an accompanying scan. Search the text or an article ID.'],
    ['photos','Dissection photographs','On site',photos.map(([year,name,id])=>row(year+' · '+name,'Group photograph with remains obscured',()=>[link('View with caption','#photo-'+id)])),'These photographs document teaching practices. The people on the tables remain unidentified.'],
    ['laws','Printed laws','On site',laws.map(([year,name,file])=>row(year,name,()=>[link('Read the page','img/'+file+'.jpg'),link('Legislative history','#law')])),'Scanned pages reproduced in the legislative history.']
  ];
  const controls=[], panel=by('ev-panel'), query=by('ev-query'), list=by('ev-list'), count=by('ev-count');
  let current, items=[], page=0;
  function render(){
    const s=query.value.trim().toLowerCase(), hits=s?items.filter(x=>x.search.includes(s)):items;
    const first=page*6, next=first+6;
    count.textContent=hits.length?(first+1)+'–'+Math.min(next,hits.length)+' of '+hits.length:'No matches';
    by('ev-prev').disabled=!page;
    by('ev-next').disabled=next>=hits.length;
    list.replaceChildren();
    for(const x of hits.slice(first,next)){
      const li=el('li'),actions=el('div','ev-actions');
      actions.append(...x.actions());
      li.append(el('strong','',x.title),el('small','',x.detail),actions);
      list.append(li);
    }
  }
  query.oninput=()=>{page=0;render();};
  for(const d of [-1,1]) by(d<0?'ev-prev':'ev-next').onclick=()=>{page+=d;render();};
  function close(){
    panel.hidden=true;
    if(current){current.setAttribute('aria-expanded','false');current.focus();}
    current=null;
  }
  by('ev-close').onclick=close;
  panel.addEventListener('keydown',ev=>{if(ev.key==='Escape') close();});
  function attach(b,label,rows,intro){
    b.type='button';
    b.setAttribute('aria-controls','ev-panel');
    b.setAttribute('aria-expanded','false');
    controls.push(b);
    b.onclick=()=>{
      if(current===b) return close();
      controls.forEach(x=>x.setAttribute('aria-expanded',String(x===b)));
      current=b;
      items=rows;
      page=0;
      query.value='';
      by('ev-title').textContent=label+' · '+rows.length;
      by('ev-detail').textContent=intro;
      panel.hidden=false;
      render();
      by('ev-title').focus({preventScroll:true});
      panel.scrollIntoView({block:'start'});
    };
  }
  const max=Math.max(...categories.map(c=>c[3].length));
  for(const [id,label,where,rows,note] of categories){
    if(!rows.length) continue;
    const b=el('button','ev-bar'), title=el('span','ev-label',label), track=el('span','ev-track');
    b.id='ev-'+id;
    title.append(el('small','',where));
    if(where!=='On site') b.classList.add('ev-away');
    track.style.setProperty('--portion',rows.length/max*100+'%');
    b.append(title,track,el('b','',rows.length),el('span','ev-mark'));
    attach(b,label,rows,note);
    host.append(b);
  }
  const captures=by('ev-leads');
  captures.textContent=leads.length+' unverified page captures';
  attach(captures,'Unverified page captures',newspaper(leads,true),'These images accompany leads. A match to the cited passage has yet to be established. They are excluded from the bars and the audit’s direct source counts.');
  const filters=[
    ['All records',r=>true],['All unresolved dispositions',r=>!r.classified],['Custody and source review',r=>w.GTD_DATA.case_review?.[r.e.id]?.cohort],['No direct source linked',r=>r.missing],['Disputed custody or burial',r=>w.GTD_DATA.case_review?.[r.e.id]?.reclassified],['Check classification',r=>r.weak],
    ['Conflicting accounts',r=>r.e.status==='Conflicting'],['Dates differ',r=>r.flags.includes('Execution dates differ')],
    ['Storage',r=>r.storage],['Uncertain or unknown',r=>['Maybe','Unknown'].includes(r.e.status)]
  ];
  for(const [label,test] of filters){
    const rows=audit.filter(test).map(r=>row(r.e.name+' · '+r.e.date,
      [r.e.county,r.e.status==='Yes'?'Board or school':r.e.status==='No'?'Other disposition':r.e.status,r.note,...r.flags].filter(Boolean).join(' · '),
      ()=>[button('Open case file','record',r.e.id)],r.e.id+' '+r.e.basis));
    if(!rows.length) continue;
    const b=el('button','ev-action',label+' · '+rows.length);
    attach(b,label,rows,'These checks flag gaps in the linked sources. Open a case file to compare the documents and the register’s classification.');
    by('ev-filters').append(b);
  }
  const pending=articles.filter(a=>a.chk&&!['index','excerpt'].includes(a.chk)).sort((a,b)=>
    Number(Boolean(b.eid))-Number(Boolean(a.eid))||a.date.localeCompare(b.date));
  if(pending.length){
    const queue=pending.map(a=>{
      const names=people(ids(a));
      const title=[a.paper,a.date,a.page?'p. '+a.page:''].filter(Boolean).join(' · ');
      const detail=[a.id,names.map(e=>e.name).join(', '),a.topic||a.type,a.locator].filter(Boolean).join(' · ');
      return row(title,detail,()=>[button(a.clip?'Inspect capture':'Inspect citation','newspaper',a.id),
        ...names.map(record)],[a.sum,a.notes].join(' '));
    });
    const b=el('button','ev-action','Open newspaper leads · '+queue.length);
    b.type='button';
    attach(b,'Open newspaper leads',queue,'Unverified citations and captures are excluded from the evidence totals. Leads linked to individuals appear first, followed by broader coverage. Search by name, newspaper, date or identifier.');
    by('ev-filters').append(b);
  }
  const reports=articles.filter(a=>a.type!=='Alternate capture'&&a.clip.startsWith('clips/audit-')).sort((a,b)=>a.date.localeCompare(b.date));
  for(const a of reports){
    const li=el('li');
    const names=ids(a).map(id=>byId.get(id).e.name).join(' and ');
    li.append(button(names||a.topic,'newspaper',a.id),el('span','', ' · '+a.paper+', '+a.date+(a.reading==='passage'?' (partial)':'')));
    by('disposition-list').append(li);
  }
  const compare=by('ev-rates');
  for(const race of ['Black','White']){
    const rows=audit.filter(r=>r.e.race===race&&r.e.year>=1880&&r.e.year<=1948);
    const status=r=>w.GTD_DATA.case_review?.[r.e.id]?.previousStatus||r.e.status;
    const before=rows.filter(r=>['Yes','No'].includes(status(r)));
    const current=rows.filter(r=>r.classified);
    const tr=el('tr'),th=el('th','',race);
    th.scope='row';tr.append(th);
    for(const [sample,code] of [[before,status],[current,r=>r.e.status]]){
      const n=sample.filter(r=>code(r)==='Yes').length;
      tr.append(el('td','',n+' of '+sample.length+' ('+(100*n/sample.length).toFixed(1)+'%)'));
    }
    compare?.append(tr);
  }
})(window);
