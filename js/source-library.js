(function(){
  'use strict';
  const $=id=>document.getElementById(id), q=$('source-query'), type=$('source-type'), status=$('source-status');
  const summary=$('source-summary'), results=$('source-results'), prev=$('prev-source'), next=$('next-source');
  const limit=40; let all=[], page=0;
  function node(tag, text, cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
  function link(text, href, cls){const n=node('a',text,cls);n.href=href;return n;}
  function split(s){return (s||'').split(' | ').filter(Boolean);}
  function knownURL(path){return /^(clips|img)\/[A-Za-z0-9_.%/ -]+\.(jpg|jpeg|png|pdf)$/i.test(path)&&!path.includes('..');}
  function one(r){
    const el=node('article',null,'library-result');const info=node('div');
    const title=r.Citation||r['Name(s)']||r.File.split('/').pop();
    info.append(node('h3',title));
    const detail=[r.Type,r['Access status'],r.Date,r['Name(s)']].filter(Boolean).join(' · ');info.append(node('p',detail));
    info.append(node('p',r.File+' · '+Math.round(r.Bytes/1024).toLocaleString()+' KB','library-file'));
    el.append(info);
    const actions=node('div',null,'library-actions');
    if(knownURL(r.File)){
      const view=window.chronicleView?.(r.File);
      const l=link(view?'View clipping':'View file',view||r.File,'open-file');
      l.target='_blank';l.rel='noopener';el.append(l);
      if(view){
        const source=link('Uncropped capture',r.File);
        source.target='_blank';source.rel='noopener';actions.append(source);
      }
    }
    split(r['Article IDs']).filter(id=>/^[AH]\d+$/.test(id)).forEach(id=>actions.append(link('Article '+id,'index.html#news-'+id)));
    split(r['Execution IDs']).filter(id=>/^anat-[\w-]+$/.test(id)).forEach((id,i)=>actions.append(link(split(r['Name(s)'])[i]||'Execution record','index.html#r-'+id)));
    split(r['Archive source(s)']).filter(url=>/^https:\/\/(www\.loc\.gov|www\.virginiachronicle\.com)\//.test(url)).forEach(url=>{const l=link(url.includes('loc.gov')?'LOC full page':'Virginia Chronicle full page',url);l.target='_blank';l.rel='noopener';actions.append(l);});
    if(actions.childElementCount)el.append(actions);return el;
  }
  function render(reset){
    if(reset)page=0;
    const terms=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const filtered=all.filter(r=>(!type.value||r.Type===type.value)&&(!status.value||r['Access status']===status.value)&&terms.every(t=>r.search.includes(t)));
    const pages=Math.max(1,Math.ceil(filtered.length/limit));page=Math.min(page,pages-1);
    summary.textContent=filtered.length.toLocaleString()+' of '+all.length.toLocaleString()+' files'+(filtered.length?' · showing '+(page*limit+1)+'–'+Math.min((page+1)*limit,filtered.length):'');
    results.textContent='';results.append(...filtered.slice(page*limit,(page+1)*limit).map(one));if(!filtered.length)results.append(node('p','No matches. Try a different name, file, or date.'));
    $('source-page').textContent='Page '+(page+1)+' of '+pages;prev.disabled=page===0;next.disabled=page>=pages-1;
  }
  function options(select, values){for(const v of [...new Set(values)].sort()){const n=node('option',v);n.value=v;select.append(n);}}
  fetch('data/source-assets.json?v=audit3-20261222').then(r=>{if(!r.ok)throw Error('Inventory not available');return r.json();}).then(rows=>{
    all=rows.map(r=>({...r,search:Object.values(r).join(' ').toLowerCase()}));
    options(type,all.map(r=>r.Type));options(status,all.map(r=>r['Access status']));
    [q,type,status].forEach(el=>el.addEventListener(el===q?'input':'change',()=>render(true)));
    $('source-clear').addEventListener('click',()=>{q.value=type.value=status.value='';render(true);q.focus();});
    prev.addEventListener('click',()=>{page--;render(false);summary.scrollIntoView({block:'start'});});
    next.addEventListener('click',()=>{page++;render(false);summary.scrollIntoView({block:'start'});});render(true);
  }).catch(()=>{summary.textContent='';summary.append(node('span','The searchable inventory is unavailable. '),link('Download the CSV instead.','data/source-assets.csv'));prev.disabled=next.disabled=true;});
})();
