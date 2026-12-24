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
  // Each label is relative to the named person. No inference about parentage between other people.
  const kin={
    A0831:['Sister'], A0836:['Wife','Mother-in-law|Malinda Brown'], A0837:['Mother','Brother'],
    A0840:['Wife'], A0464:['Wife','Two children','Father-in-law|Reid or Reed Swain'], A0842:['Wife'],
    A0806:['Mother'], A0807:['Father','Mother'], A0009:['Brother|Peter Jarvis'],
    A0809:['Father','Mother'], A0772:['Wife','Three children','Brother'], A0013:['Wife'],
    A0116:['Father'], A0796:['Brother'], A0017:['Wife'], A0018:['Wife','Six children'], A0019:['Father'],
    A0030:['Wife'], A0780:['Parents'], A0037:['Father|John Hopkins','Mother','Sister|Julia'],
    A0051:['Wife'], A0061:['Mother','Cousin|Jennie Williams'], A0067:['Father','Mother'],
    A0073:['Parents'], A0084:['Parents'], A0390:['Parents'], A0113:['Parents'],
    A0115:['Wife|Harriet Evans'], A0122:['Wife','Three children'], A0131:['Mother|Laura Williams'],
    A0134:['Brothers','Children'], A0423:['Son|Charlie'], A0154:['Brother'], A0799:['Sister'],
    A0164:['Parents'], A0179:['Mother'], A0204:['Father','Uncle|Wallace Sullivan'],
    A0636:['Grandfather|Richard Cosby'], A0751:['Sister'], A0777:['Father'],
    A0630:['Wife','Infant child'], A0635:['Father','Wife'], A0639:['Mother'], A0668:['Father'],
    A0814:['Wife'], A0670:['Wife','Children'], A0716:['Twin brother|Warner Taylor|A0712'],
    A0712:['Twin brother|William Taylor|A0716'], A0710:['Wife'], A0721:['Wife|Judy Brock'],
    A0726:['Wife'], A0733:['Brother'], A0742:['Sister']
  };
  for(const [aid,members] of Object.entries(kin)){
    const a=news.get(aid);
    if(!a || !a.eid) continue;
    family.set(a.eid,{members,refs:aid==='A0037'?[aid,'A0036']:[aid],
      note:a.chk==='excerpt'?'The relationship appears in an unchecked excerpt.':
        aid==='A0067'?'The Richmond Planet also published a photograph of Fife and his father. See the documents below.':''});
  }
  const pannell='anat-19320520-51083-01', jackson='anat-19520825-51540-01', hart='anat-19220123-51015-01';
  family.set(pannell,{members:['Father|Younger Pannell','Mother|Lizzie Miller','Sister|Lillian Pannell Moore','Niece|#','Nephew|#','Nephew|#','Nephew|#'],
    cert:'Virginia death certificate 10584',note:'The certificate names both parents. Lillian’s obituary identifies Sam as her brother and names a daughter and three sons who survived her. The citation is withheld with the names. The Halifax marriage register spells the surname Pannill.',
    links:[[10,'Marriage · Halifax, 1913'],[6,'Census · Halifax, 1930'],[11,'Lillian’s marriage · Campbell, 1964']]});
  family.set(jackson,{members:['Father|Albert Jackson','Mother|Edna G. Brown','Brother|William Earl Jackson'],
    cert:'Virginia death certificate 18771',note:'The 1940 census lists Albert and William E. as sons of Edna G. Jackson. William’s death index entry names the same parents as Albert’s certificate.',
    links:[[8,'Census · Charlottesville, 1930'],[9,'Census · Charlottesville, 1940'],[19,'William Earl Jackson · Virginia death index, 1980']]});
  family.set(hart,{members:['Father|Hart (given name unclear)','Wife','Child'],cert:'Virginia death certificate 972',refs:['A0789'],
    note:'The opinion in Hart v. Commonwealth says that he lived with his wife and child.'});
  // The Martinsville Seven. Each man gave his parents' names for his own certificate.
  const seven='anat-19510202-51690-0';
  family.set(seven+1,{members:['Father|Frank M. Hairston','Mother|Bessie B. Harris'],cert:'Virginia death certificate 3099',
    note:'He was not related to the other two Hairstons, according to later accounts.'});
  family.set(seven+2,{members:['Father|Charles S. Grayson','Mother|Florence M. Carter','Wife|Josephine Smith Grayson','Son|#','Niece|#','Great-nephew|#'],
    cert:'Virginia death certificate 3131',note:'His son, a niece and a great-nephew were there when the governor announced the pardons in 2021.'});
  family.set(seven+3,{members:['Father|James Robert Millner','Mother|Ida Belle Smith','Sister|#','Nephew|#'],cert:'Virginia death certificate 3097',
    note:'His sister, 14, testified at his trial. His mother asked the court for mercy. The Martinsville-Henry County Historical Society gives her first name as Ila.'});
  family.set(seven+4,{members:['Father|Luther Hairston','Mother|Nurvy Hairston','Brother|Howard Lee Hairston'],cert:'Virginia death certificate 3124',
    note:'The Martinsville-Henry County Historical Society calls the two men brothers. His brother’s certificate spells their mother’s name Murvy.'});
  family.set(seven+5,{members:['Mother|Murvy Hairston','Brother|James Luther Hairston'],cert:'Virginia death certificate 3098',
    note:'His certificate lists his father as unknown. The Martinsville-Henry County Historical Society calls the two men brothers. His brother’s certificate spells their mother’s name Nurvy.'});
  family.set(seven+6,{members:['Father|Jerry Taylor','Mother|Jenny Hairston'],cert:'Virginia death certificate 3125'});
  family.set(seven+7,{members:['Father|Scott Hampton','Mother|Betty Millner'],cert:'Virginia death certificate 3101'});
  family.set('anat-19430319-51710-01',{members:['Father|Bunch Mooring','Mother|Roxana Battle (given name uncertain)'],cert:'Virginia death certificate 5434'});
  family.set('anat-19140327-51760-01',{members:['Father|Billie Boyd'],cert:'Virginia death certificate 6174'});
  family.set('anat-19150611-51191-01',{members:['Brother|James Canter'],note:'Canter v. Commonwealth, 123 Va. 794, concerns James’s appeal.',court:true});
  // The certificates identify a marriage even when the form omits the spouse’s name.
  for(const [id,role] of [
    ['anat-19150521-51083-01','Wife'],['anat-19250312-51087-01','Late spouse'],
    ['anat-19371231-51107-01','Spouse'],['anat-19481029-51710-01','Spouse'],
    ['anat-19610217-51700-01','Wife|Myrtle Bunch'],['anat-19610310-51770-01','Late spouse']
  ]) family.set(id,{members:[role],cert:'Virginia death certificate'});
  candidates.set(hart,['The 1910 census lists Harry A. Hart, age eleven, in David and Mary R. Hart’s household in Beverly Manor, Augusta County. The certificate leaves his mother unnamed. The identification remains uncertain. Rachel E. Brooks may have been his sister. Her obituary names their parents as Dave and Mary (Wormsley) Hart but does not mention Harry.',4,'Census · Augusta, 1910',['Possible sister’s three children','Possible sister’s surviving sister']]);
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
  const redacted=()=>GTD.el('span',{class:'redacted'},[GTD.el('span',{class:'vh',text:'Name withheld'})]);
  const withheld=()=>GTD.el('p',{class:'kin-contact'},['The blacked-out names belong to relatives who may still be living. For more information, email ',
    GTD.el('a',{href:'mailto:kevinhegg@gmail.com',text:'kevinhegg@gmail.com'}),'.']);
  function relatives(root,e) {
    const el=GTD.el,k=family.get(e.id),hint=candidates.get(e.id);
    if (!k && !hint) return;
    const section=el('section',{class:'kin-block',id:'rec-kin'},[el('h3',{text:k?'Family relationships':'Family research'})]);
    if(k){
      const tree=el('div',{class:'kin-tree',role:'group','aria-label':'Relationships to '+e.name});
      const groups=[[],[]];
      for(const line of k.members){
        const [role,name,other]=line.split('|');
        let node=el('div',{class:'kin-person'},[el('span',{text:role})]);
        if (other) node.append(button(name,()=>GTD.openRecord(news.get(other).eid)));
        else if(name==='#') node.append(redacted());
        else if(name) node.append(el('b',{text:name}));
        groups[/^(father|mother|parents|grandfather)$/i.test(role)?0:1].push(node);
      }
      if(groups[0].length) tree.append(el('div',{class:'kin-line'},groups[0]));
      tree.append(el('strong',{text:e.name}));
      if(groups[1].length) tree.append(el('div',{class:'kin-line'},groups[1]));
      section.append(tree);
      if(k.note) section.append(el('p',{text:k.note}));
      if(k.members.some(m=>m.endsWith('|#'))) section.append(withheld());
      const links=el('div',{class:'source-list'});
      if(k.cert) links.append(button(k.cert,()=>go(root.querySelector('#rec-death'))));
      if(k.court) links.append(button('Appeal of James Canter',()=>go(root.querySelector('#rec-documents'))));
      for(const id of k.refs||[]) links.append(reference(root,id,e.id));
      for(const [i,title] of k.links||[]) links.append(indexCitation(i,title));
      section.append(links);
    }
    if(hint) section.append(el('details',{},[el('summary',{text:'Unconfirmed identification or account'}),el('p',{text:hint[0]}),
      ...(hint[3]?[el('ul',{class:'kin-withheld'},hint[3].map(t=>el('li',{},[t+' ',redacted()]))),withheld()]:[]),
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
    searchable:e=>family.has(e.id)?family.get(e.id).members.join(' ').replace(/[|#]/g,' '):'',
    match:(key,e)=>key==='story'?stories.has(e.id):!key||evidence[key][1](e)};
})();
