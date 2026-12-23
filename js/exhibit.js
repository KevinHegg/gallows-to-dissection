/* The register spans the whole research window. The historical comparison
   in app.js is restricted to 1880–1948. Both views use the same person IDs. */
(function(){
  'use strict';
  const G=window.GTD, M=window.GTD_MAP, el=G.el, svg=G.svgEl;
  const years=document.getElementById('years'), annual=document.getElementById('annual');
  const yearSlider=document.getElementById('year-slider'), label=document.getElementById('year-label');
  const previousYear=document.getElementById('year-prev'), nextYear=document.getElementById('year-next');
  const firstYear=+yearSlider.min, lastYear=+yearSlider.max, columns=lastYear-firstYear+1;
  yearSlider.parentElement.style.setProperty('--half-column',50/columns+'%');
  const yearButtons=[];
  function showYear(year,playing=false){
    if(G.updateLife)G.updateLife(year,playing);
    yearSlider.value=year;
    previousYear.disabled=year===firstYear;
    nextYear.disabled=year===lastYear;
    label.textContent=year;
    label.style.setProperty('--position',100*(year-firstYear+.5)/columns+'%');
    const rows=G.ALL.filter(e=>e.year===year);
    yearButtons.forEach(b=>{
      const selected=+b.value===year;
      b.tabIndex=selected?0:-1;
      b.setAttribute('aria-pressed',String(selected));
    });
    annual.replaceChildren(el('b',{text:year+' · '+(rows.length||'No')+' recorded execution'+(rows.length===1?'':'s')}));
    rows.forEach(e=>annual.append(el('button',{type:'button','data-record':e.id},[e.name,el('small',{text:e.county||'Locality unknown'})])));
  }
  for(let y=firstYear;y<=lastYear;y++){
    const list=G.ALL.filter(e=>e.year===y);
    const b=el('button',{type:'button',value:y,class:y>=1880&&y<=1948?'period':'',
      title:y+' · '+list.length,'aria-label':y+', '+list.length+' executions recorded'});
    list.forEach(()=>b.append(el('i',{'aria-hidden':'true'})));
    if([1865,1880,1900,1920,1940,1962].includes(y)) b.append(el('span',{text:String(y)}));
    b.onclick=()=>showYear(y);
    b.onkeydown=ev=>{
      const to={ArrowLeft:y-1,ArrowRight:y+1,Home:firstYear,End:lastYear}[ev.key];
      if(!to)return;
      ev.preventDefault();
      const target=yearButtons[Math.max(firstYear,Math.min(lastYear,to))-firstYear];
      target.focus(); target.click();
    };
    yearButtons.push(b); years.append(b);
  }
  years.setAttribute('role','group');years.setAttribute('aria-label','Executions by year. Use left and right arrows to change year.');
  yearSlider.oninput=()=>showYear(yearSlider.valueAsNumber);
  previousYear.onclick=()=>showYear(yearSlider.valueAsNumber-1);
  nextYear.onclick=()=>showYear(yearSlider.valueAsNumber+1);
  G.setExecutionYear=showYear;
  showYear(yearSlider.valueAsNumber);

  // Locations on the same projected Virginia outline. Small places use the
  // corresponding locality center. External papers use labeled margin points.
  const loc={
    Bristol:[178,427],'Bristol, Tenn.':[178,431],Richmond:[710,298],Charlottesville:[590,230],Staunton:[529,213],Norfolk:[845,385],
    'Newport News':[814,356],Portsmouth:[834,392],Danville:[491,436],Roanoke:[429,337],
    Covington:[426,266],Fredericksburg:[702,191],Lynchburg:[514,320],Emporia:[702,417],
    'King George':[739,194],Alexandria:[745,117],Halifax:[543,409],Hanover:[703,267],
    Louisa:[651,238],Suffolk:[803,415],Milford:[719,229],Wise:[129,374],Boydton:[608,421],
    Lawrenceville:[665,408],Chesterfield:[694,321],Leesburg:[684,80],Buckingham:[588,296],
    Jonesville:[70,410],Keysville:[574,375],'Bowling Green':[719,229],
    Washington:[757,102],Baltimore:[815,33]
  };
  const kinds={ap:'Associated Press',wire:'Telegraph',special:'Special dispatch',print:'Credited reprint or quotation',
    reply:'Editorial response',parallel:'Shared wording',date:'Dateline only',local:'Publication only'};
  const colors={ap:'#ffc381',wire:'#82d9db',special:'#c7ddff',print:'#ff937d',reply:'#ff937d',parallel:'#b7cf9e',date:'#c2cccf',local:'#f5edda'};
  // Each item represents one published segment. A blank origin is intentional. IDs separated by a space
  // are multiple index entries for one printing, never separate dispatches.
  const entries=[
    ['0102','Bristol','Norfolk','wire','A telegram dated December 20 predicted that the Board would send Harris’s body to Charlottesville. The report appeared on page six the next morning.'],
    ['0623','Bristol, Tenn.','Richmond','special','The Dispatch correspondent wrote from the Tennessee side of Bristol and reported shipment as complete. Both papers appeared on December 21.','0102'],
    ['0103','Bristol','Norfolk','parallel','Three days later the twice-weekly edition retained the Bristol dateline and the prediction. The printed credit to the telegraph disappeared.','0102'],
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
    ['0790','Staunton','Charlottesville','ap','The AP account still has the jurors reconsidering the case.'],
    ['0790','Staunton','Charlottesville','special','The correspondent reports that Judge Holt discharged the jury at 11:40.'],
    ['0790','Staunton','Charlottesville','print','The Progress quotes the Staunton News-Leader on the crowd dispersing by two in the morning.'],
    ['0646','Richmond','Washington','ap'],['0735 0736','Richmond','Roanoke','ap'],
    ['0650','Richmond','Staunton','ap'],['0656','Richmond','Norfolk','ap'],
    ['0792','Halifax','Danville','special','The Register’s courtroom account describes Pannell’s request to be buried at home.'],
    ['0794','Halifax','Danville','special','The Bee reports Pannell’s letter to the governor in indirect speech.'],
    ['0657','Richmond','Danville','ap'],['0658','Richmond','Staunton','ap'],
    ['0751','Richmond','Portsmouth','ap'],['0776','Halifax','Richmond','ap'],
    ['0777','Halifax','Danville','special'],['0775','Richmond','Covington','ap'],
    ['0783','Richmond','Charlottesville','ap'],
    ['0564','Richmond','Charlottesville','ap','The Daily Progress reported a family visit and said Walker’s body would go to the Board. His death certificate names the Board twice.'],
    ['0033','','Richmond','local','A Dispatch reporter interviewed the secretary of the Anatomical Board about his refusal to release Morris Hopkins’s body to his father.'],
    ['0034','','Richmond','local','The Dispatch objected to the law that kept John Hopkins from taking his son home for burial. The Planet would reprint this editorial eight days later.'],
    ['0035','','Staunton','local','The Vindicator called for changing the law. It named UVA, while Richmond accounts named the Medical College of Virginia.'],
    ['0611','Staunton','Richmond','reply','The Dispatch named the Staunton Vindicator and endorsed its position on the rights of families. The editors summarized the argument.','0035'],
    ['0036','','Richmond','local','The Black-owned Planet gave Hopkins’s mother space on its front page. She said Morris had asked to be buried next to his sister Julia.'],
    ['0037','','Richmond','local','On page two the Planet described John Hopkins waiting with his wagon. Its editors condemned the Board’s intervention.'],
    ['0612','','Richmond','local','The Planet returned to the question of race. Would the authorities apply the same law to Philip Nicholas, a white man?'],
    ['0639','Richmond','Roanoke','parallel','The wording matches the Landmark telegram apart from punctuation and hyphenation. No service is named here.','0640'],
    ['0641','Richmond','Lynchburg','parallel','The News printed the same short report under a different headline. Compare its Richmond dateline with the Norfolk telegram.','0640'],
    ['0789','Staunton','Roanoke','date','A Staunton report announced that Judge Holt had summoned a special grand jury. The paper reported the accusation before the jury met.'],
    ['0791','Staunton','Charlottesville','date','A December 11 report announced a guilty verdict and death sentence. The execution date in the headline changed.'],
    ['0524','','Staunton','local','After Hart’s execution in Richmond the News Leader expected his body back in Staunton. It does not identify a burial site.'],
    ['0793','','Richmond','local','The News Leader reported a stay after the judge and prosecutor recommended more time to investigate.'],
    ['0787','','Richmond','local','The News Leader recorded Pannell’s execution. His death certificate names M.C.V. as undertaker and gives May 21 for burial or removal.'],
    ['0148','','Newport News','local','The Daily Press reported that an undertaker shipped Gabriel Battaile’s body to the State Anatomical Board in Richmond. Its surviving excerpt does not establish who supplied the report.'],
    ['0795','','Lynchburg','local','The News described the execution and attributed a confession to Green. It did not identify the source of that assertion.'],
    ['0822','Drakes Branch','Richmond','date','The Dispatch account from Drakes Branch reported Murrell’s denial. The Times published a separate report from Keysville on the same day.'],
    ['0824 0825','','Richmond','local','The sheriff offered both bodies to two schools. They declined because of the season. The Dispatch reported burial near Emporia.'],
    ['0815','','Portsmouth','local','The Star reported that the undertaker forwarded William Treadwell’s body to UVA. A burial permit had named only the city.'],
    ['0797','','Lynchburg','local','The News reported that Robert Gleeson’s body went to UVA by train. The account documents shipment. Receipt remains unverified.'],
    ['0814','','Richmond','local','The Times reported that William Taylor’s request for burial beside his wife was denied. The reporter described a transfer to the medical department of UVA.']
  ];
  loc['Drakes Branch']=[572,389];
  const stories={
    walker:['One AP report, three papers','Howard Ross Walker · 1944','The Associated Press sent out one Richmond account of Walker’s execution. Editors in three cities used different headlines but repeated the same account of his family’s visit and the planned transfer of his body. Compare that prediction with his death certificate.','0564 0657 0658'],
    hopkins:['A family challenges the Board','Morris Hopkins · 1895','John Hopkins brought a wagon to take his son home. The Board refused him. Follow the newspaper debate between Richmond and Staunton, then see how the Richmond Planet put the family’s account alongside a white editor’s argument.','0033 0034 0035 0036 0037 0611 0628 0612'],
    harris:['A telegram in two editions','Cicero Harris · 1901','Two accounts of the same execution differ on the disposition of Harris’s body. The Richmond Dispatch reported a completed shipment. Both Norfolk editions retained the future tense. Their shared wording gives us one account in two printings.','0102 0623 0103'],
    hart:['A crowd outside the courthouse','Harry Hart · 1920–22','On December 10 one Charlottesville front page combined a wire report, a later dispatch and a quotation from a Staunton paper. Their accounts of the jury and the threat of mob violence capture different moments.','0789 0790 0791 0524'],
    robinson:['One sentence, three headlines','Parker Robinson Jr. · 1904','Robinson was hanged in Lawrenceville. Three papers printed nearly identical sentences with a Richmond dateline. Only the Norfolk paper identified a telegram. Each line starts in Richmond because that is where the reports begin.','0639 0640 0641'],
    pannell:['A request to be buried at home','Sam Pannell · 1932','A Halifax courtroom dispatch preserved Pannell’s request. Two newspapers then covered the stay and his effort to prove his innocence. The execution notice left out what happened to his body. His death certificate supplies another part of the story.','0792 0793 0794 0787'],
    battaile:['Who took the body?','Gabriel Battaile · 1906','The Fredericksburg dispatch carried the story from the courthouse to the undertaker. A Newport News paper described shipment to the Board. The two printings can be compared without assuming that either paper copied the other.','0147 0148'],
    murrell:['Two accounts from Charlotte County','Henrietta Murrell · 1891','Two Richmond papers reported Murrell’s execution and her denial. The datelines point to different towns in Charlotte County. Neither paper says who received her body.','0679 0822'],
    green:['The sentence and the electric chair','Winston Green · 1908','A correspondent reported the sentence from Chesterfield. More than a month later a Lynchburg paper praised the new electric chair. The city death record and the press leave conflicting clues about the body.','0786 0795']
  };
  const notes={
    '0657':'The Bee printed a longer version of the same AP story, including the defense challenge to Walker’s confession.',
    '0658':'The Evening Leader also reported a family visit and a planned transfer. Three printings of this claim amount to one wire source.',
    '0640':'The Landmark identified a telegram. Compare its short Richmond report with the stories printed in Lynchburg and Roanoke that day.',
    '0689':'The paper reported Grant Goode’s indictment, a trial the following day and a verdict in ten minutes. The execution date was a projection. His eventual fate remains unverified.',
    '0147':'A special dispatch from King George Courthouse reported that a medical student pronounced Battaile dead and an undertaker took charge.',
    '0679':'A correspondent in Keysville described visiting Murrell in her cell. The Times put her assertion of innocence in the headline.',
    '0761':'The Boydton correspondent reported Anderson Finch’s denial and said his body was shipped that afternoon to the University of Virginia.',
    '0162':'A Fredericksburg dispatch to Washington described John Taylor’s execution in Bowling Green and reported a handover to the Board.',
    '0786':'A Chesterfield dispatch reported the sentence. The headline presented the punishment as deserved.',
    '0139':'A single AP report described two executions. An undertaker took both bodies. The reporter anticipated a transfer to the Board.'
  };
  const before=new Set('0689 0786 0789 0790 0791 0792 0793 0794 0776 0777'.split(' '));
  const board=new Set('0102 0103 0623 0033 0034 0035 0036 0037 0611 0628 0612 0139 0147 0148 0162 0761 0564 0657 0658 0824 0815 0797 0814'.split(' '));
  const after=new Set('0033 0034 0035 0036 0037 0611 0628 0612 0524'.split(' '));
  const lifeStage=id=>({'0789':'Grand jury','0689':'Indictment & trial','0790':'Trial','0793':'Stay','0794':'Letter to the governor','0792':'Trial & sentence','0524':'Return home','0036':'Family testimony'})[id] ||
    (before.has(id)?'Sentence':after.has(id)?'Public debate':board.has(id)?'Execution & body':'Execution');
  // The curated routes refer to A-series numbers only.
  const articles=new Map(G.A.filter(a=>a.id.startsWith('A')).map(a=>[a.id.slice(1),a]));
  const rows=entries.map(([ids,from,to,kind,note,source])=>{
    const matches=ids.split(' ').map(id=>articles.get(id)),a=matches[0],id=ids.split(' ')[0];
    const people=matches.map(v=>G.byId[v.eid]).filter(Boolean);
    return {a,id,people,from,to,kind,note:notes[id]||note,source:articles.get(source),stage:lifeStage(id),
      name:people.map(p=>p.name).join(' & ')||'Grant Goode',paper:a.paper.split(' (')[0]};
  }).filter(r=>!r.a.chk && (r.a.locator || r.a.clip)).sort((a,b)=>a.a.date.localeCompare(b.a.date));
  const host=document.getElementById('wire');
  const btn=(text,fn,cls='')=>{const b=el('button',{type:'button',text,class:cls});b.onclick=fn;return b;};
  function select(id,label,options){
    const input=el('select',{id,'aria-label':label});
    options.forEach(([value,text])=>input.append(el('option',{value,text})));
    return input;
  }
  const pick=select('wire-story','Follow a story',[...Object.entries(stories).map(([key,v])=>[key,v[1]]),['all','All examples']]);
  const topic=select('wire-topic','Subject',[['all','All subjects'],['before','Indictment, trial & sentence'],['death','Executions'],['board','Board & medical schools'],['debate','Families & public debate']]);
  const mode=select('wire-kind','How the news traveled',[['all','All sources'],...Object.entries(kinds)]);
  const period=select('wire-era','Publication period',[['all','All years'],['early','1865–1899'],['mid','1900–1929'],['late','1930–1962']]);
  const controls=el('div',{class:'wire-controls'}), filters=el('div',{class:'wire-filters'});
  const overview=btn('All examples',()=>{pick.value='all';reset();},'btn btn-ghost');
  controls.append(el('label',{for:'wire-story',text:'Follow a story'}),pick,overview);
  filters.append(topic,mode,period);
  const head=el('div',{class:'wire-head'}),stats=el('div',{class:'wire-stats'});
  const stage=el('div',{class:'wire-stage'}), list=el('div',{class:'dispatches','aria-label':'Newspaper accounts',role:'group'});
  const canvas=svg('svg',{role:'img',viewBox:'0 0 960 490'}),land=svg('g',{}),links=svg('g',{}),marks=svg('g',{});
  M.counties.forEach(c=>land.append(svg('path',{d:c.d,class:'m-county'})));
  canvas.append(land,links,marks);
  const rail=el('div',{class:'wire-rail'}),position=el('span',{}),detail=el('div',{class:'wire-detail','aria-live':'polite'});
  const prev=btn('←',()=>step(-1)),next=btn('→',()=>step(1)),play=btn('Play',toggle);
  prev.setAttribute('aria-label','Previous account');next.setAttribute('aria-label','Next account');
  const slider=el('input',{type:'range',min:0,step:1,'aria-label':'Step through printings'});
  slider.oninput=()=>{stop();choose(+slider.value);};
  rail.append(prev,play,next,slider,position);
  const key=el('div',{class:'wire-key'});
  ['●  Report or source','■  Printed here','┄  Service unknown'].forEach(text=>key.append(el('span',{text})));
  stage.append(canvas,rail,key,detail);
  const wrap=el('div',{class:'wire-layout'},[stage,list]);
  host.append(controls,filters,head,stats,wrap);
  let timer,active=0,selected=[],buttons=[],paths=[],view;
  function stop(){clearInterval(timer);timer=null;play.textContent='Play';}
  function step(d){stop();choose(active+d);}
  function toggle(){
    if(timer){stop();return;}
    if(active===selected.length-1)choose(0);
    play.textContent='Pause';
    timer=setInterval(()=>{if(active<selected.length-1)choose(active+1);if(active===selected.length-1)stop();},5500);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  function placeLabel(name,x,y,above){
    const [left,top,width,height]=view, size=width*(canvas.clientWidth<540?.037:.025);
    const dx=Math.min(size*.293*name.length,width*.37);
    let tx=Math.max(left+dx+4,Math.min(x,left+width-dx-4));
    if (pick.value==='walker' && name==='Charlottesville') {above=false;tx=x-dx*.75;}
    if (pick.value==='walker' && name==='Richmond') {above=false;tx=x+dx*.8;}
    if (pick.value==='robinson' && name==='Roanoke') above=false;
    if (pick.value==='robinson' && name==='Lynchburg') above=true;
    const ty=Math.max(top+size,Math.min(y+(above?-1:1.73)*size,top+height-5));
    const t=svg('text',{x:tx,y:ty,'text-anchor':'middle'});
    t.style.fontSize=size+'px'; t.style.strokeWidth=(size*.26)+'px';t.textContent=name;marks.append(t);
  }
  function showArticle(a,label){
    const fold=el('details',{class:'wire-proof'},[el('summary',{text:label})]);
    fold.ontoggle=()=>{if(fold.open){stop();if(!fold.querySelector('article'))fold.append(G.articleCard(a));}};
    return fold;
  }
  function choose(i){
    const r=selected[i];if(!r)return;
    active=i;prev.disabled=i===0;next.disabled=i===selected.length-1;
    slider.value=i;slider.setAttribute('aria-valuetext',r.name+', '+G.fmtDate(r.a.date)+', '+r.paper);
    position.textContent=(i+1)+' / '+selected.length;
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const b=buttons[i],offset=b.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(offset<0||offset+b.offsetHeight>list.clientHeight)list.scrollTop+=offset-list.clientHeight*.25;
    paths.forEach((p,j)=>{p.classList.toggle('selected',j===i);p.classList.toggle('past',j<i);});
    links.append(paths[i]);marks.replaceChildren();
    const [u,v]=loc[r.to], [x,y]=loc[r.from||r.to],rad=view[2]/92;
    const same=r.from===r.to;
    if(r.from)marks.append(svg('circle',{cx:x,cy:y,r:rad,fill:colors[r.kind]}));
    marks.append(svg('rect',{x:u-rad*.7,y:v-rad*.7,width:rad*1.4,height:rad*1.4,fill:'#fff'}));
    if(r.from&&!same)placeLabel(r.from,x,y,y<=v);
    placeLabel(r.to,u,v,v<y);
    // Distinguish the other two recipients on the AP and shared-copy maps.
    if(['walker','robinson'].includes(pick.value)){
      for(const city of new Set(selected.map(row=>row.to))){
        if(city===r.to)continue;
        const [px,py]=loc[city];
        placeLabel(city,px,py,city==='Staunton'||city==='Lynchburg');
        marks.lastChild.style.fill='#baccc8';
      }
    }
    const route=r.from?r.from+' → '+r.to:r.to+' · In print';
    canvas.setAttribute('aria-label',route+', '+r.paper+', '+kinds[r.kind]);
    const date=G.fmtDate(r.a.date,true);
    const title=el('p',{class:'wire-byline',text:date+' · '+r.stage+' · '+kinds[r.kind]});
    title.style.color=colors[r.kind];
    detail.replaceChildren(title,el('h4',{text:r.paper}),el('div',{class:'wire-route',text:r.from===r.to?'Richmond · Dispatch → Planet':route}));
    if(r.note)detail.append(el('p',{text:r.note}));
    else detail.append(el('p',{text:r.name+' · '+(r.a.topic||r.a.head||r.a.type)}));
    function localSource(a,label) {
      const title=a.paper.split(' (')[0]+', '+G.fmtDate(a.date,true)+(a.page?', p. '+a.page:'');
      detail.append(showArticle(a,label+' · '+title));
    }
    localSource(r.a,r.a.clip?'View clipping':r.a.text?'Read the text':'View source note');
    if(r.source)localSource(r.source,'Compare');
    for(const p of r.people)detail.append(btn('Record for '+p.name,()=>{stop();G.openRecord(p.id);},'link-btn'));
  }
  function draw(){
    stop();active=0;
    const story=stories[pick.value],all=!story;
    filters.hidden=!all;overview.hidden=all;
    selected=rows.filter(r=>{
      if(story)return story[3].split(' ').includes(r.id);
      const y=+r.a.date.slice(0,4);
      return (mode.value==='all'||mode.value===r.kind) &&
        ({all:true,before:before.has(r.id),death:!before.has(r.id)&&!after.has(r.id),board:board.has(r.id),debate:after.has(r.id)})[topic.value] &&
        ({all:true,early:y<1900,mid:y>=1900&&y<1930,late:y>=1930})[period.value];
    });
    head.replaceChildren(el('h3',{text:all?'Selected reports':story[0]}),
      el('p',{text:all?'Select an account to trace its source. Filter by subject, credit or year. Overlapping routes can carry several reports.':story[2]}));
    const n=new Set(selected.map(r=>r.id)).size,cities=new Set(selected.map(r=>r.to)).size;
    stats.textContent=n?n+' printing'+(n===1?'':'s')+' · '+cities+' publication '+(cities===1?'city':'cities')+' · '+selected.length+' entries':'No accounts match. Change a filter or reset the selection.';
    wrap.hidden=!n;
    if(!n){stats.append(btn('Reset filters',reset,'link-btn'));return;}
    slider.max=selected.length-1;slider.disabled=play.disabled=selected.length<2;
    buttons=[];paths=[];list.replaceChildren();links.replaceChildren();
    const places=Array.from(new Set(selected.flatMap(r=>[r.from,r.to]).filter(Boolean)));
    const xs=places.map(k=>loc[k][0]),ys=places.map(k=>loc[k][1]);
    const span=(values)=>Math.max(...values)-Math.min(...values),mid=(values)=>Math.min(...values)+span(values)/2;
    const width=Math.max(380,span(xs)*1.7,(span(ys)+115)*1.77);
    view=all?[0,-22,960,520]:[mid(xs)-width/2,mid(ys)-width*.3,width,width*.57];
    canvas.setAttribute('viewBox',view.join(' '));
    const routes=new Map();
    selected.forEach((r,i)=>{
      const [x,y]=loc[r.from||r.to],[u,v]=loc[r.to], key=r.from+'>'+r.to;
      const rank=routes.get(key)||0; routes.set(key,rank+1);
      const dist=Math.hypot(x-u,y-v)||1,bend=(rank%2?-1:1)*(Math.min(60,dist*.29)+Math.floor(rank/2)*18);
      const cx=(x+u)/2+(v-y)/dist*bend,cy=(y+v)/2-(u-x)/dist*bend;
      const d=r.from===r.to?'M710 298 C590 261 722 156 710 298':r.from?'M'+x+' '+y+' Q'+cx+' '+cy+' '+u+' '+v:'M'+u+' '+v+'h.1';
      const g=svg('g',{class:'wire-path'});
      const p=svg('path',{d,fill:'none',stroke:colors[r.kind],pathLength:100,'vector-effect':'non-scaling-stroke'});
      if(['parallel','date'].includes(r.kind))p.setAttribute('stroke-dasharray','4 3');
      if(r.from)g.append(p);
      if(r.from){
        const [a,b]=r.from===r.to?[668,231]:[(x+2*cx+u)/4,(y+2*cy+v)/4];
        const angle=r.from===r.to?-36:Math.atan2(v-y,u-x)*180/Math.PI;
        g.append(svg('path',{d:'M-6,-5 L5,0 L-6,5 Z',transform:'translate('+a+' '+b+') rotate('+angle+') scale('+view[2]/545+')',fill:colors[r.kind]}));
      }
      if(r.from)g.append(svg('circle',{cx:x,cy:y,r:view[2]/150,fill:colors[r.kind]}));
      const size=view[2]/82;
      g.append(svg('rect',{x:u-size/2,y:v-size/2,width:size,height:size,fill:'#fff'}));
      g.onclick=()=>{stop();choose(i);};links.append(g);paths.push(g);
      const button=btn('',()=>{stop();choose(i);if(matchMedia('(max-width:55rem)').matches)stage.scrollIntoView({block:'start'});});
      button.style.setProperty('--thread',colors[r.kind]);
      button.append(el('small',{text:G.fmtDate(r.a.date,true)+' · '+r.stage}),
        el('b',{text:all?r.name:r.paper}),el('span',{text:(r.from&&r.from!==r.to?r.from+' → ':'')+r.to+' · '+kinds[r.kind]}));
      if(all)button.append(el('em',{text:r.paper}));
      list.append(button);buttons.push(button);
    });
    list.scrollTop=0;choose(0);
  }
  function reset(){topic.value=mode.value=period.value='all';draw();}
  // Link a record to the selected account without depending on the spelling of a name.
  G.storyLink=(id,nav)=>{
    const story=Object.keys(stories).find(k=>stories[k][3].split(' ').some(n=>articles.get(n)?.eid===id));
    if(!story||nav.querySelector('.to-story'))return;
    nav.append(btn('Press network',()=>{
      const dlg=document.getElementById('record');
      dlg.addEventListener('close',()=>{
        G.pressMode(true);pick.value=story;reset();
        history.replaceState(null,'','#circulation');
        pick.focus({preventScroll:true});host.scrollIntoView({block:'start'});
      },{once:true});
      dlg.close();
    },'to-story'));
  };
  const openNav=document.querySelector('#record[open] .source-jumps');
  if(openNav)G.storyLink(location.hash.slice(3),openNav);
  document.getElementById('pn-open').addEventListener('click',stop);
  G.showCredit=aid=>{
    const index=rows.findIndex(r=>r.a.id===aid);
    if(index<0)return;
    G.pressMode(true);pick.value='all';reset();choose(index);
    document.getElementById('circulation').scrollIntoView({block:'start'});
    pick.focus({preventScroll:true});
  };
  G.creditIds=new Set(rows.map(r=>r.a.id));
  pick.onchange=reset;
  for(const input of [period,topic,mode])input.onchange=draw;
  draw();
})();
