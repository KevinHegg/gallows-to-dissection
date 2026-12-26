// Run in the console of a freshly opened index.html at 390px and desktop width.
// Exercises the reader without sending data anywhere. Reload to restore the page.
(() => {
  const by=id=>document.getElementById(id);
  const check=(ok,detail)=>{ if(!ok) throw Error(detail); };
  const issues=[], totals={width:innerWidth,files:0,pages:0,trial:0,supplemental:0,pardons:0,sources:0};
  const measure=(label,node)=>{
    if(node.scrollWidth>node.clientWidth+1) issues.push([label,node.scrollWidth,node.clientWidth]);
    if(/\b(NaN|undefined)\b/.test(node.innerText)) issues.push([label,'text']);
  };
  measure('main',document.documentElement);
  check(document.querySelectorAll('.files-grid a').length===7,'featured stories');
  const f=by('f-pardon');
  f.checked=true;
  f.dispatchEvent(new Event('change',{bubbles:true}));
  check(by('result-count').textContent.startsWith('100 '),'filter');
  const articles=new Set(GTD.A.map(a=>a.id));
  // Suppress rapid history changes during the bulk layout test.
  const previous=history.replaceState;
  history.replaceState=()=>{};
  try {
    for(const e of GTD.ALL){
      GTD.openRecord(e.id,GTD.ALL,{direct:true});
      const reader=by('rec-body'),trial=by('rec-trial');
      totals.files++;
      check(!!trial===!!(e.trial||e.pardoned),e.id+' trial mismatch');
      measure(e.id,reader);
      if(trial) {
        check(trial.compareDocumentPosition(by('rec-custody'))&4,e.id+' section order');
        measure(e.id+' trial',trial);
        if(e.pardoned){
          check(trial.textContent.includes('August 31, 2021') && trial.textContent.includes('headline-908808-en'),e.id+' pardon source');
          check(e.pardon_review && e.trial && trial.querySelectorAll('.trial-links a').length>=5,e.id+' trial facts');
          totals.pardons++;
        } else {
          if(e.pardon_review) totals.trial++; else {check((e.id==="anat-18680724-51131-01" && e.trial.execution_source) || (/^anat-18650421-51680-0[12]$/.test(e.id) && e.trial.burial_ledger),"unexpected supplemental case");totals.supplemental++;}
          check(trial.querySelector('.trial-links button,.trial-links a'),e.id+' source');
          for(const button of trial.querySelectorAll('[data-newspaper]')){
            check(articles.has(button.dataset.newspaper),e.id+' article');
            totals.sources++;
          }
        }
      }
      by('rec-mode').click();
      check(by('record').classList.contains('paged'),e.id+' modes');
      for(let i=0;i<reader.children.length;i++){
        if(i) by('sheet-next').click();
        check(!reader.children[i].hidden && by('sheet-count').textContent==='Page '+(i+1)+' of '+reader.children.length,e.id+' page '+i);
        totals.pages++;
      }
      by('rec-mode').click();
    }
  } finally { history.replaceState=previous; }
  by('record').close();
  check(totals.files===484 && totals.trial===93 && totals.supplemental===3 && totals.pardons===7,'unexpected totals');
  if(issues.length) throw Error(JSON.stringify([issues.length,...issues.slice(0,5)]));
  const reports=['H0227','H0340',...Array.from({length:55},(_,i)=>'A0'+(861+i))];
  const covered=new Set();
  for(const id of reports){
    const a=GTD.A.find(row=>row.id===id);
    check(a && a.clip && a.text.trim(),id+' missing source');
    if(id.startsWith('H') || id>='A0882'){
      for(const eid of [a.eid,...(a.related_eids||'').split(' ').filter(Boolean)]){
        const e=GTD.ALL.find(e=>e.id===eid);
        check(e && e.trial?.ids.includes(id) && a.date<e.date,id+' pre-execution link');
        covered.add(eid);
      }
    }
    const card=GTDPress.articleCard(a);
    const scans=[a.clip,...(a.clip_more||'').split(' ').filter(Boolean)];
    const links=Array.from(card.querySelectorAll('a.clip'),el=>el.getAttribute('href'));
    check(scans.every((s,i)=>links[i]===s),a.id+' clipping order');
    const pages=Array.from(card.querySelectorAll('a[href*="virginiachronicle.com"]'),el=>new URL(el.href).searchParams.get('d'));
    if(id==='A0905') check(a.locator.includes('1047941213'),id+' Danville page');
    else check(pages.join(' | ')===a.locator.split('Virginia Chronicle ')[1],id+' archive pages');
    card.querySelectorAll('[role=tab]')[1].click();
    check(card.textContent.includes(a.text.trim().slice(-18)),a.id+' transcript ending');
  }
  check(covered.size===37,'pre-execution coverage');
  return totals;
})();
