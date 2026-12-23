/* Editorial index. Family research stays in the private workbook. */
(function () {
  'use strict';
  const {executions,articles}=window.GTD_DATA;
  const stories=new Map(window.GTD_ESSAYS.filter(f=>f.eid).map(f=>[f.eid,f]));
  const news=new Map(articles.map(a=>[a.id,a]));
  const archive=new Map();
  const button=(text,click)=>{
    const b=GTD.el('button',{type:'button',class:'link-btn',text});
    b.onclick=click;
    return b;
  };
  function go(node) {
    if (!node) return;
    if(node.closest('#rec-body'))return GTD.goToSource(node);
    node.tabIndex=-1;
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'start'});
  }
  const external=(href,text)=>GTD.el('a',{href,text:text+' ↗',target:'_blank',rel:'noopener',class:'link-btn'});
  const source=(a)=>a.paper+' · '+GTD.fmtDate(a.date)+(a.page?', p. '+a.page:'');
  function reference(root,id,eid) {
    const a=news.get(id);
    if (!a) return;
    if (a.eid===eid) return button(source(a),()=>go(root.querySelector('[data-aid="'+id+'"]')));
    return button('Context · '+source(a),()=>GTDPress.show(id));
  }
  const pannell='anat-19320520-51083-01', jackson='anat-19520825-51540-01', hart='anat-19220123-51015-01';
  const labels={
    'uncommonwealth.lva.virginia.gov':'Library of Virginia · Martinsville Seven',
    'apps.charlottesville.gov':'Charlottesville · burial register',
    'law.justia.com':'Smyth v. Bunch, 202 Va. 126 (1960)','law.counselstack.com':'A related appeal · Canter v. Commonwealth (1918)',
    'www.deathpenaltyusa.org':'Death Penalty USA · reference',
    'apple-horse-29j8.squarespace.com':'Local historical society'
  };
  for (const e of executions){
    const links=new Map();
    for (const match of (e.notes||'').matchAll(/https?:\/\/[^\s)\]]+/g)){
      const href=match[0].replace(/[.,;]+$/,'');
      const host=new URL(href).hostname;
      if (host==='arvasarchive.org'){
        const citation=e.notes.slice(0,match.index).match(/Library of Virginia, 41558[^\n]*$/);
        links.set(href,citation?'Prison file description · '+citation[0].trim():'Library of Virginia · catalog entry');
      } else if (labels[host] && href!==e.dc) links.set(href,labels[host]);
    }
    if (links.size) archive.set(e.id,links);
  }
  const reported={
    [pannell]:['Request for a reprieve','The Bee reported that Pannell wrote to Governor John G. Pollard asking for time to establish his innocence. The Richmond News Leader reported that the judge and prosecutor recommended a stay. The original letter has not been located.', 'A0794','A0793'],
    'anat-19040318-51161-01':['Application for an injunction','The Virginian-Pilot and the Free Lance reported that the courts refused to intervene. The Free Lance identifies Williams’s mother as the intended recipient of her son’s body. The original application and order have not been located.','A0126','A0131']
  };
  const pollard=[
    ['c01_c983','Electrocutions, 1930–32 · Box 118, folder 2'],
    ['c01_c978','January–March 1932 · Box 117, folder 5'],
    ['c01_c979','April–December 1932 · Box 117, folder 6'],
    ['c03_c06','Reprieve index · Box 162'],
    ['c03_c10','Clemency refused · Box 163']
  ];
  function documents(root,e){
    const el=GTD.el,files=archive.get(e.id);
    if(!files) return;
    const box=el('section',{id:'rec-documents',class:'rec-docs'},[el('h3',{text:'Documents and archival references'})]);
    if(files){
      const links=el('div',{class:'source-list'});
      for(const [url,title] of files) links.append(external(url,title));
      box.append(links);
      if(hasFile(e)) box.append(el('p',{class:'art-note',text:'The Library of Virginia catalog identifies the folder. We have not examined the documents inside it.'}));
    }
    root.append(box);
  }
  // The narrative and page reader use the same editorial text and source IDs.
  function narrative(root,e){
    const story=stories.get(e.id), el=GTD.el;
    if(!story) return;
    const illustrated=story.pages.some(p=>p.img);
    let previewed=false;
    story.pages.slice(1).forEach((page,i)=>{
        const title=page.h || page.alt || 'Illustration';
        const item=el('section',{'data-passage':page.art,'data-label':page.h||'Illustration',class:'case-sheet story-passage'});
        if(!i) {
          item.id='rec-story';
          item.append(el('p',{class:'case-caption',text:'The story'}));
        }
        if(page.h)item.append(el('h3',{text:title}));
        function paragraphs(value,tag='p'){
          if(!value)return;
          for(const v of [].concat(value))item.append(el(v.hd?'strong':tag,{text:v.hd||v.sig||v}));
        }
        paragraphs(page.before);
        if(page.t==='stats'){
          const sample=executions.filter(r=>r.year>=page.from && r.year<=page.to);
          const sent=sample.filter(r=>r.status==='Yes');
          paragraphs('Of the '+sample.length+' people executed in '+page.from+'–'+page.to+', the register links '+sent.length+' to the Board or a school. Of these, '+sent.filter(r=>r.race==='Black').length+' were Black and '+sent.filter(r=>r.race==='White').length+' were white.');
        }
        const newspaper=page.img && page.lines && story.id!=='mooring';
        if(newspaper){
          const scan=el('a',{href:page.img,target:'_blank',rel:'noopener'},[
            el('img',{src:page.img,alt:page.alt||title,loading:'lazy',decoding:'async'})]);
          const text=el('div',{class:'art-text'},page.lines.map(v=>el('p',{text:v.hd||v.sig||v})));
          item.append(GTDPress.passage(scan,text,title));
        } else if(page.img) {
          const img=el('img',{src:page.img,alt:page.alt||title,loading:'lazy',decoding:'async'});
          item.append(el('a',{href:page.img,target:'_blank',rel:'noopener'},[img]));
        }
        paragraphs(page.cap);
        paragraphs(page.p);
        if(page.lines && !newspaper) item.append(el('small',{text:story.id==='mooring'?'Certificate transcription':'Passage as printed in the newspaper'}));
        if(!newspaper) paragraphs(page.lines,'blockquote');
        paragraphs(page.q,'blockquote');
        paragraphs(page.after);
        paragraphs(page.note);
        if(page.src) item.append(el('cite',{text:page.src}));
        if(page.url && page.url.startsWith('img/certs/')) item.append(button('View the death record',()=>go(root.querySelector('#rec-death'))));
        else if(page.url && /^https:\/\/(?:www\.courtlistener\.com|arvasarchive\.org|apps\.charlottesville\.gov)\//.test(page.url)) item.append(external(page.url,story.id==='parker' && page.url.includes('6919153')?'Later discussion in Hart v. Commonwealth':'Consult source'));
        if(page.art && news.has(page.art)){
          const a=news.get(page.art);
          if(page.t==='clip' && (a.clip||a.text)) {
            const sourceCard=GTDPress.articleCard(a);
            sourceCard.removeAttribute('data-aid');
            item.append(sourceCard);
          } else {
            if(!illustrated && !previewed && a.clip){
              const view=window.chronicleView?.(a.clip)||a.clip;
              item.append(el('button',{type:'button',class:'story-detail','data-newspaper':a.id,'aria-label':'Open '+source(a)},[
                el('img',{src:view,alt:'',loading:'lazy'}),el('span',{text:'Detail · '+source(a)})]));
              previewed=true;
            }
            item.append(button((a.clip?'View clipping · ':'Read source · ')+source(a),()=>GTDPress.show(a.id)));
          }
        }
        if(page.credit) item.append(el('cite',{text:page.credit}));
        root.append(item);
    });
  }
  function filing(root,e) {
    const el=GTD.el,info=reported[e.id];
    if(!info) return;
    const [heading,text,...refs]=info;
    const div=el('div',{class:'rec-docs',id:'rec-filing'},[el('h3',{text:heading}),el('p',{text}),el('div',{class:'source-list'},refs.map(id=>reference(root,id,e.id)))]);
    if(e.id===pannell) div.append(el('details',{},[el('summary',{text:'Where the letter may survive'}),el('p',{text:'Governor Pollard’s papers, Library of Virginia, accession 23344a. These catalog descriptions identify folders to examine. None lists Pannell by name.'}),
      el('div',{class:'source-list'},pollard.map(([id,title])=>external('https://arvasarchive.org/catalog/vi_vi04700_'+id,title)))]));
    root.append(div);
  }
  function hasFile(e){return (e.notes||'').includes('arvasarchive.org/catalog/vi_vi00990_');}
  const evidence={
    press:['Newspapers',e=>window.GTD_EVIDENCE.byId.get(e.id).items.length>0],
    court:['Court entries',e=>window.GTD_APPEALS.some(a=>a.eid===e.id)],
    file:['Prison file descriptions',hasFile],
    death:['Death records',e=>!!e.dc||window.GTD_CERTS.some(c=>c.eid===e.id)],
    open:['Unresolved',e=>GTD.cat(e)==='unknown']
  };
  function coverage(refresh) {
    const el=GTD.el, table=document.getElementById('source-matrix'),select=document.getElementById('f-source');
    const periods=[['1865-1907','1865–1907'],['1908-1948','1908–48'],['1949-1962','1949–62'],['','All']];
    const groups=periods.map(([val])=>{
      const [start,end]=val.split('-');
      return GTD.ALL.filter(e=>!val || e.year>=+start && e.year<=+end);
    });
    const head=el('tr',{},[el('th',{scope:'col',text:'Case files'}),...periods.map(([,title],i)=>el('th',{scope:'col'},[title,el('small',{text:'n = '+groups[i].length})]))]);
    table.append(el('thead',{},[head]));
    const body=el('tbody');
    for(const [key,[title,match]] of Object.entries(evidence)){
      select.append(el('option',{value:key,text:title}));
      const row=el('tr',{},[el('th',{scope:'row',text:title})]);
      groups.forEach((list,i)=>{
        const count=list.filter(match).length;
        const b=el('button',{type:'button',text:count,'aria-label':title+', '+periods[i][1]+', '+count+' of '+list.length,disabled:!count});
        b.style.setProperty('--share',100*count/list.length+'%');
        b.onclick=()=>{
          document.getElementById('filters').reset();
          select.value=key;
          document.getElementById('f-era').value=periods[i][0];
          refresh();
          go(document.getElementById('result-count'));
        };
        row.append(el('td',{},[b]));
      });
      body.append(row);
    }
    table.append(body);
  }
  window.GTD_RECORDS={coverage,documents,narrative,relatives:()=>{},filing,story:e=>stories.get(e.id),hasStory:e=>stories.has(e.id),
    hasKin:()=>false,hasFiling:e=>!!reported[e.id],
    hasDocs:e=>archive.has(e.id),
    searchable:()=>'',
    match:(key,e)=>key==='story'?stories.has(e.id):!key||evidence[key][1](e)};
})();
