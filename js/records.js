/* Editorial index. Stable IDs tie each relationship and document to its evidence.
   Relationships come from published reports, death certificates and other public records. Candidates are
   never drawn as relationships. A member marked # is a survivor who may still be living: the page shows the
   relationship with the name blacked out. Never put the name itself in this public file. */
(function () {
  'use strict';
  const {executions,articles}=window.GTD_DATA;
  const stories=new Map(window.GTD_ESSAYS.filter(f=>f.eid).map(f=>[f.eid,f]));
  const news=new Map(articles.map(a=>[a.id,a]));
  const family=new Map(), candidates=new Map(), archive=new Map();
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
  // data/kin.js comes from the private master. Each label is relative to the executed person.
  // No inference about parentage between other people.
  for(const k of window.GTD_KIN) family.set(k.eid,k);
  const pannell='anat-19320520-51083-01', jackson='anat-19520825-51540-01', hart='anat-19220123-51015-01';
  const extra=(id,more)=>Object.assign(family.get(id),more);
  extra(pannell,{links:[[10,'Marriage · Halifax, 1913'],[6,'Census · Halifax, 1930'],[11,'Lillian’s marriage · Campbell, 1964']]});
  extra(jackson,{links:[[8,'Census · Charlottesville, 1930'],[9,'Census · Charlottesville, 1940'],[19,'William Earl Jackson · Virginia death index, 1980']]});
  extra('anat-19150611-51191-01',{court:true});
  const hopkins=family.get(news.get('A0037').eid);
  if(!hopkins.refs.includes('A0036')) hopkins.refs.push('A0036');
  candidates.set(hart,['The 1910 census lists Harry A. Hart, age eleven, in David and Mary R. Hart’s household in Beverly Manor, Augusta County. The certificate leaves his mother unnamed. The identification remains uncertain. Rachel E. Brooks may have been his sister. Her obituary names their parents as Dave and Mary (Wormsley) Hart but does not mention Harry.',4,'Census · Augusta, 1910',[['Possible sister’s child','KIN-0031'],['Possible sister’s child','KIN-0032'],['Possible sister’s child','KIN-0033'],['Possible sister’s surviving sister','KIN-0034']]]);
  candidates.set('anat-18950419-51069-01',['An eight-year-old Thornton Parker appears with Thornton and Susan Parker in Culpeper County, Salem district, in 1880 (ED 36, p. 394D, dwelling 467). No later document yet connects this household to the man executed in Frederick County.']);
  candidates.set('anat-19081030-51041-01',['Dale Brumfield describes Green’s father receiving the body. The Richmond register lists Charlottesville. Neither identifies the father by name or provides a receipt.',21,'Dale M. Brumfield · Virginia State Penitentiary']);
  const indexes={
    "4": "Ancestry collection 7884, record 179243444",
    "6": "Ancestry collection 6224, record 97905970",
    "8": "Ancestry collection 6224, record 97541261",
    "9": "Ancestry collection 2442, record 17880939",
    "10": "Ancestry collection 62154, record 216363",
    "11": "Ancestry collection 9279, record 28524207",
    "19": "Ancestry collection 9278, record 1387120",
    "21": "Book excerpt in Style Weekly"
};
  function indexCitation(id,title) {
    const source=indexes[id];
    return GTD.el('span',{class:'index-citation'},[title,GTD.el('small',{text:source})]);
  }
  const labels={
    'uncommonwealth.lva.virginia.gov':'Library of Virginia · Martinsville Seven',
    'apps.charlottesville.gov':'Charlottesville · burial register',
    'law.justia.com':'Smyth v. Bunch, 202 Va. 126 (1960)','law.counselstack.com':'James Canter’s appeal · Canter v. Commonwealth (1918)',
    'www.deathpenaltyusa.org':'Death Penalty USA · reference',
    'sites.rootsweb.com':'Roy L. Sturgill · “Hanging in Russell County”',
    'apple-horse-29j8.squarespace.com':'Local historical society'
  };
  const scans={
    'https://transcription.si.edu/view/53707/NMAAHC-007677164_01073':'Freedmen’s Bureau letter · October 31, 1868, first page',
    'https://transcription.si.edu/view/53707/NMAAHC-007677164_01074':'Freedmen’s Bureau letter · second page'
  };
  for (const e of executions){
    const links=new Map();
    for (const match of (e.notes||'').matchAll(/https?:\/\/[^\s)\]]+/g)){
      const href=match[0].replace(/[.,;]+$/,'');
      const host=new URL(href).hostname;
      if (host==='arvasarchive.org'){
        const citation=e.notes.slice(0,match.index).match(/Library of Virginia, 41558[^\n]*$/);
        links.set(href,citation?'Prison file description · '+citation[0].trim():'Library of Virginia · catalog entry');
      } else if (scans[href]) links.set(href,scans[href]);
      else if (labels[host] && href!==e.dc) links.set(href,labels[host]);
    }
    if (links.size) archive.set(e.id,links);
  }
  const redacted=ref=>GTD.el('span',{class:'redacted',text:ref||'Name withheld','aria-label':ref?'Name withheld; reference '+ref:'Name withheld'});
  const withheld=()=>GTD.el('p',{class:'kin-contact'},['Reference IDs replace the names of people who may still be living. For more information, include the reference ID when you email ',
    GTD.el('a',{href:'mailto:kevinhegg@gmail.com',text:'kevinhegg@gmail.com'}),'.']);
  function relatives(root,e) {
    const el=GTD.el,k=family.get(e.id),hint=candidates.get(e.id);
    if (!k && !hint) return;
    const section=el('section',{class:'kin-block',id:'rec-kin'},[el('h3',{text:k?'Family relationships':'Family research'})]);
    if(k){
      const tree=el('div',{class:'kin-tree',role:'group','aria-label':'Relationships to '+e.name});
      const groups=[[],[]];
      for(const {role,name,eid,unsure,historical,ref} of k.members){
        const node=el('div',{class:'kin-person'},[el('span',{text:role})]);
        if(eid) node.append(button(name,()=>GTD.openRecord(eid)),el('small',{text:'Also executed'}));
        else if(name==='#') node.append(redacted(ref));
        else if(name) node.append(el('b',{text:name}));
        if(unsure) node.append(el('small',{text:'Handwriting unclear'}));
        if(name!=='#' && historical?.length){
          const refs=historical.map(({citation,url},j)=>el('a',{
            href:url,target:'_blank',rel:'noopener noreferrer',class:'link-btn',
            title:citation,'aria-label':role+' '+name+': '+citation,
            text:'Record '+(j+1)
          }));
          node.append(el('small',{class:'kin-original-sources'},refs.flatMap((ref,j)=>j?[' · ',ref]:[ref])));
        }
        groups[/^(father|mother|parents|grandfather)$/i.test(role)?0:1].push(node);
      }
      if(groups[0].length) tree.append(el('div',{class:'kin-line'},groups[0]));
      tree.append(el('strong',{text:e.name}));
      if(groups[1].length) tree.append(el('div',{class:'kin-line'},groups[1]));
      section.append(tree);
      if(k.note) section.append(el('p',{text:k.note}));
      const unread=k.refs.map(id=>news.get(id)).filter(a=>a&&a.chk);
      if(unread.length && unread.length===k.refs.length && !k.cert && !k.members.some(m=>m.historical?.length)) section.append(el('p',{text:'The relationship appears in '+(unread[0].chk==='excerpt'?'an unchecked excerpt.':'a summary of an article we have not read.')}));
      if(k.members.some(m=>m.name==='#')) section.append(withheld());
      const links=el('div',{class:'source-list'});
      if(k.cert) links.append(button('Death record',()=>go(root.querySelector('#rec-death'))));
      if(k.court) links.append(button('Appeal of James Canter',()=>go(root.querySelector('#rec-documents'))));
      for(const id of k.refs) links.append(reference(root,id,e.id));
      for(const [i,title] of k.links||[]) links.append(indexCitation(i,title));
      const seen=new Set();
      for(const m of k.members){
        if(m.name==='#') continue;
        for(const {citation,url} of m.historical||[]){
          if(seen.has(url)) continue;
          seen.add(url);
          links.append(external(url,citation));
        }
      }
      section.append(links);
    }
    if(hint) section.append(el('details',{},[el('summary',{text:'Unconfirmed identification or account'}),el('p',{text:hint[0]}),
      ...(hint[3]?[el('ul',{class:'kin-withheld'},hint[3].map(([t,ref])=>el('li',{},[t+' ',redacted(ref)]))),withheld()]:[]),
      hint[1]?indexCitation(hint[1],hint[2]):null]));
    root.append(section);
  }

  const reported={
    [pannell]:['Request for a reprieve','The Bee reported that Pannell wrote to Governor John G. Pollard asking for time to establish his innocence. The Richmond News Leader reported that the judge and prosecutor recommended a stay. The original letter has not been located.', 'A0794','A0793'],
    'anat-19040318-51161-01':['Application for an injunction','The Virginian-Pilot and the Free Lance reported that the courts refused to intervene. The Free Lance identifies Laura Williams as the intended recipient of her son’s body. The original application and order have not been located.','A0126','A0131']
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
    kin:['Family ties',e=>family.has(e.id)],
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
  window.GTD_RECORDS={coverage,documents,narrative,relatives,filing,story:e=>stories.get(e.id),hasStory:e=>stories.has(e.id),
    hasKin:e=>family.has(e.id)||candidates.has(e.id),hasFiling:e=>!!reported[e.id],
    hasDocs:e=>archive.has(e.id),
    searchable:e=>family.has(e.id)?family.get(e.id).members.map(m=>m.role+' '+m.name.replace('#','')+' '+(m.ref||'')).join(' '):'',
    match:(key,e)=>key==='story'?stories.has(e.id):!key||evidence[key][1](e)};
})();
