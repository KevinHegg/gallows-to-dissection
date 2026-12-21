/* The register spans the whole research window. The historical comparison
   in app.js is restricted to 1880–1948. Both views use the same person IDs. */
(function(){
  'use strict';
  const G=window.GTD, M=window.GTD_MAP, el=G.el, svg=G.svgEl;
  const years=document.getElementById('years'), annual=document.getElementById('annual');
  const yearButtons=[];
  function showYear(year){
    yearSelect.value=year;
    const rows=G.ALL.filter(e=>e.year===year);
    yearButtons.forEach(b=>b.setAttribute('aria-pressed',String(+b.value===year)));
    annual.replaceChildren(el('b',{text:year+' · '+(rows.length||'No')+' recorded execution'+(rows.length===1?'':'s')}));
    rows.forEach(e=>annual.append(el('button',{type:'button','data-record':e.id,text:e.name})));
  }
  for(let y=1865;y<=1962;y++){
    const list=G.ALL.filter(e=>e.year===y);
    const b=el('button',{type:'button',value:y,class:y>=1880&&y<=1948?'period':'',
      title:y+' · '+list.length,'aria-label':y+', '+list.length+' executions recorded'});
    list.forEach(()=>b.append(el('i',{'aria-hidden':'true'})));
    if([1865,1880,1900,1920,1940,1962].includes(y)) b.append(el('span',{text:String(y)}));
    b.tabIndex=y===1932?0:-1;
    b.onclick=()=>{yearButtons.forEach(t=>t.tabIndex=-1); b.tabIndex=0;showYear(y);};
    b.onkeydown=ev=>{
      const to={ArrowLeft:y-1,ArrowRight:y+1,Home:1865,End:1962}[ev.key];
      if(!to)return;
      ev.preventDefault();
      const target=yearButtons[Math.max(1865,Math.min(1962,to))-1865];
      target.focus(); target.click();
    };
    yearButtons.push(b); years.append(b);
  }
  years.setAttribute('role','group');years.setAttribute('aria-label','Executions by year. Use left and right arrows to change year.');
  const yearSelect=el('select',{'aria-label':'Choose a year to list names'});
  yearButtons.forEach(b=>yearSelect.append(el('option',{value:b.value,text:b.value})));
  yearSelect.onchange=()=>yearButtons[+yearSelect.value-1865].click();
  years.after(yearSelect);
  showYear(1932);

  // Locations on the same projected Virginia outline. Small places use the
  // corresponding locality center. External papers use labeled margin points.
  const loc={
    Richmond:[710,298],Charlottesville:[590,230],Staunton:[529,213],Norfolk:[845,385],
    'Newport News':[814,356],Portsmouth:[834,392],Danville:[491,436],Roanoke:[429,337],
    Covington:[426,266],Fredericksburg:[702,191],Lynchburg:[514,320],Emporia:[702,417],
    'King George':[739,194],Alexandria:[745,117],Halifax:[543,409],Hanover:[703,267],
    Louisa:[651,238],Suffolk:[803,415],Milford:[719,229],Wise:[129,374],Boydton:[608,421],
    Lawrenceville:[665,408],Chesterfield:[694,321],Leesburg:[684,80],Buckingham:[588,296],
    Jonesville:[70,410],Keysville:[574,375],'Bowling Green':[719,229],
    Washington:[757,102],Baltimore:[815,33]
  };
  const kinds={ap:'Associated Press',wire:'Telegram',special:'Special dispatch',print:'Newspaper credit'};
  const colors={ap:'#f2b36e',wire:'#83c8dc',special:'#e7e8df',print:'#ee8178'};
  // Each line represents one credited segment. IDs separated by a space
  // are multiple index entries for one printing, never separate dispatches.
  const entries=[
    ['0708','King George','Richmond','wire'],['0714','Danville','Richmond','wire'],
    ['0721','Louisa','Richmond','wire'],['0723','Suffolk','Richmond','wire'],
    ['0724','Alexandria','Richmond','wire'],['0758','Milford','Richmond','wire'],
    ['0671','Hanover','Norfolk','wire'],['0771','Leesburg','Washington','special'],
    ['0772 0773','Charlottesville','Baltimore','special'],
    ['0679','Keysville','Richmond','special'],['0681','Jonesville','Richmond','special'],
    ['0628','Richmond','Richmond','print','The Planet credits the Dispatch editorial of April 26 about Morris Hopkins. Both papers appeared in Richmond.','0034'],
    ['0635','Boydton','Richmond','special'],['0621','Richmond','Norfolk','wire'],
    ['0673','Wise','Richmond','special'],['0684','Emporia','Richmond','special'],
    ['0761','Boydton','Richmond','special'],['0640','Richmond','Norfolk','wire'],
    ['0139 0142','Richmond','Newport News','ap','One dispatch reports the deaths of Edward Austin and Peter Dancey.'],
    ['0147','King George','Fredericksburg','special'],['0162','Fredericksburg','Washington','special'],
    ['0689','Lawrenceville','Richmond','special'],['0786','Chesterfield','Richmond','special'],
    ['0749','Richmond','Fredericksburg','special'],
    ['0642','Richmond','Roanoke','special','Both Roanoke papers printed the same account of John Edmunds. Neither identifies the other as its source.'],
    ['0643','Richmond','Roanoke','special','The dateline is December 18. The Times printed the report the following day.'],
    ['0766','Richmond','Roanoke','special'],
    ['0790','Staunton','Charlottesville','special','The correspondent reports that Judge Holt discharged the jury at 11:40.'],
    ['0790','Staunton','Charlottesville','ap','The AP account still has the jurors reconsidering the case.'],
    ['0790','Staunton','Charlottesville','print','The Progress quotes the Staunton News-Leader on the crowd dispersing by two in the morning.'],
    ['0646','Richmond','Washington','ap'],['0735 0736','Richmond','Roanoke','ap'],
    ['0650','Richmond','Staunton','ap'],['0656','Richmond','Norfolk','ap'],
    ['0792','Halifax','Danville','special','The Register’s courtroom account describes Pannell’s request to be buried at home.'],
    ['0794','Halifax','Danville','special','The Bee reports Pannell’s letter to the governor in indirect speech.'],
    ['0657','Richmond','Danville','ap'],['0658','Richmond','Staunton','ap'],
    ['0751','Richmond','Portsmouth','ap'],['0776','Halifax','Richmond','ap'],
    ['0777','Halifax','Danville','special'],['0775','Richmond','Covington','ap'],
    ['0783','Richmond','Charlottesville','ap']
  ];
  const articles=new Map(G.A.map(a=>[a.id.slice(1),a]));
  const rows=entries.map(([ids,from,to,kind,note,source])=>{
    const matches=ids.split(' ').map(id=>articles.get(id));
    return {a:matches[0],matches,from,to,kind,note,source:articles.get(source)};
  }).filter(r=>r.a&&!r.a.chk&&r.a.url).sort((a,b)=>a.a.date.localeCompare(b.a.date));
  const host=document.getElementById('wire'), controls=el('div',{class:'wire-controls'});
  const periods=el('select',{'aria-label':'Newspaper example or period'});
  const credits=el('select',{'aria-label':'Printed credit'});
  const opt=(value,text)=>el('option',{value,text});
  for(const [id,title] of [['hart','Harry Hart · 1920'],['pannell','Samuel Pannell · 1932'],['hopkins','Morris Hopkins · 1895'],['all','All examples'],['early','1865–1899'],['mid','1900–1929'],['late','1930–1962']])periods.append(opt(id,title));
  credits.append(opt('all','All printed credits'));
  for(const k of Object.keys(kinds))credits.append(opt(k,kinds[k]));
  const overview=el('button',{type:'button',class:'btn btn-ghost',text:'Show full network'});
  overview.onclick=()=>{periods.value='all';credits.value='all';draw();};
  const count=el('span',{'aria-live':'polite'});
  controls.append(periods,credits,overview,count);
  const canvas=svg('svg',{viewBox:'0 0 960 490',role:'img','aria-label':'Datelines and publication cities. The list gives every connection.'});
  M.counties.forEach(c=>canvas.append(svg('path',{d:c.d,class:'m-county'})));
  const layer=svg('g',{});canvas.append(layer);
  const list=el('div',{class:'dispatches'}), legend=el('div',{class:'wire-key'});
  Object.keys(kinds).forEach(k=>{const tag=el('span',{text:kinds[k]});tag.style.borderColor=colors[k];legend.append(tag);});
  const detail=el('div',{class:'wire-detail','aria-live':'polite'});
  host.append(controls,el('div',{class:'wire-layout'},[el('div',null,[canvas,legend,detail]),list]));
  function draw(){
    const selected=rows.filter(r=>{
      const y=+r.a.date.slice(0,4);
      return ({all:true,hart:r.a.id==='A0790',pannell:['A0792','A0794'].includes(r.a.id),hopkins:r.a.id==='A0628',
        early:y<1900,mid:y>=1900&&y<1930,late:y>=1930})[periods.value] &&
        (credits.value==='all'||credits.value===r.kind);
    });
    list.replaceChildren(); layer.replaceChildren();detail.replaceChildren();
    const n=new Set(selected.map(r=>r.a.id)).size;
    count.textContent=selected.length+' credit'+(selected.length===1?'':'s')+' in '+n+' printing'+(n===1?'':'s');
    if(!n){list.append(el('p',{text:'No matching credit. Choose another example or all printed credits.'}));return;}
    const marks=svg('g',{}), paths=[], buttons=[];
    const routes=new Map();
    function choose(i){
      const r=selected[i];
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      paths.forEach((p,j)=>p.setAttribute('opacity',i===j?1:selected.length<=3 ? .78 : .48));
      layer.insertBefore(paths[i],marks);
      marks.replaceChildren();
      const [x,y]=loc[r.from], [u,v]=loc[r.to];
      function label(name,a,b,offset){
        const t=svg('text',{x:a,y:b+offset,'text-anchor':a>690?'end':a<180?'start':'middle'});
        t.textContent=name;marks.append(t);
      }
      marks.append(svg('circle',{cx:x,cy:y,r:7,fill:colors[r.kind]}),svg('rect',{x:u-7,y:v-7,width:14,height:14,fill:'#fff'}));
      if(r.from===r.to)label('Richmond',x,y,37);
      else {label(r.from,x,y,y>v?35:-17);label(r.to,u,v,v>y?35:-17);}
      detail.replaceChildren(el('strong',{text:r.from+' → '+r.to+' · '+kinds[r.kind]}));
      if(r.note)detail.append(el('p',{text:r.note}));
      const source=a=>el('a',{href:a.url,target:'_blank',rel:'noopener',text:a.paper+' · '+G.fmtDate(a.date,true)+(a.page?', p. '+a.page:'')});
      if(r.source)detail.append(source(r.source));
      detail.append(source(r.a));
      r.matches.forEach(a=>{if(a.eid&&G.byId[a.eid])detail.append(el('button',{type:'button',class:'link-btn','data-record':a.eid,text:G.byId[a.eid].name+' · record'}));});
    }
    selected.forEach((r,i)=>{
      const [x,y]=loc[r.from],[u,v]=loc[r.to],key=r.from+'>'+r.to;
      const rank=routes.get(key)||0;routes.set(key,rank+1);
      const bend=(rank%2?-1:1)*(55+Math.floor(rank/2)*40);
      const d=r.from===r.to?'M710 298 C580 265 704 145 710 298':
        'M'+x+' '+y+' Q'+((x+u)/2+bend*.35)+' '+((y+v)/2-bend)+' '+u+' '+v;
      const p=svg('path',{d,fill:'none',stroke:colors[r.kind],'stroke-width':4});
      p.style.cursor='pointer';
      p.onclick=()=>{choose(i);buttons[i].scrollIntoView({block:'nearest'});};
      layer.append(p);paths.push(p);
      const b=el('button',{type:'button'},[el('small',{text:G.fmtDate(r.a.date,true)+' · '+kinds[r.kind]}),
        el('span',{text:r.from+' → '+r.to}),el('em',{text:r.a.paper.split(' (')[0]})]);
      b.style.setProperty('--thread',colors[r.kind]);b.onclick=()=>choose(i);
      buttons.push(b);list.append(b);
    });
    const endpoints=new Set(selected.flatMap(r=>[r.from,r.to]));
    endpoints.forEach(key=>{
      const [cx,cy]=loc[key];
      layer.append(svg('circle',{cx,cy,r:4,fill:'#b7c6c3'}));
    });
    layer.append(marks);list.scrollTop=0;choose(0);
  }
  periods.onchange=()=>{credits.value='all';draw();};credits.onchange=draw;draw();
})();
