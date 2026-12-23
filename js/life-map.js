/* Annual and cumulative counts by the register's trial locality.
   The timeline, map and case lists use the same filtered records. */
(function(){
  'use strict';
  const G=window.GTD, map=window.GTD_MAP;
  const $=id=>document.getElementById(id);
  const root=$('life-map'), svg=$('life-svg'), slider=$('year-slider');
  if(!G || !map || !root)return;
  const {el,svgEl:sv}=G, first=+slider.min,last=+slider.max;
  const list=$('life-list'),place=$('life-place'),play=$('life-play'),tip=$('life-tip');
  const single=$('life-single'),cumulative=$('life-cumulative'),back=$('life-back');
  const executions=n=>n+' execution'+(n===1?'':'s');
  const areas=new Map(),cities=sv('g',{}),color=['#e3dfd2','#a2cfc3','#67ad9f','#32877e','#155c5a','#092f39'];
  // Fixed breaks across years so a color always represents the same count in a mode.
  const breaks={total:[0,1,3,6,11,20],annual:[0,1,2,3,4,6]};
  let year=+slider.value,accumulate=true,timer=null,selected='',groups;
  // Offense categories overlap for combined entries. Always filter the people,
  // never concatenate category lists. The register's rape flag includes attempts.
  const race=$('life-race'),offense=$('life-offense');
  const races=['Black','White','Mixed','unknown'];
  const raceName=r=>r==='unknown'?'Unknown':r;
  const filters={
    'rape-related':e=>!!e.rape,
    rape:e=>!!e.rape && !/attempt/i.test(e.crime),
    attempt:e=>!!e.rape && /attempt/i.test(e.crime),
    'rape-murder':e=>!!e.rape && /murder/i.test(e.crime),
    murder:e=>/murder/i.test(e.crime),
    robbery:e=>/robbery/i.test(e.crime),
    burglary:e=>/burglary/i.test(e.crime),
    arson:e=>/arson/i.test(e.crime),
    other:e=>!e.rape
  };
  const years=$('years'),annual=$('annual'),labelYear=$('year-label'),chart=$('life-chart');
  const previousYear=$('year-prev'),nextYear=$('year-next'),expand=$('life-expand');
  const columns=last-first+1,yearButtons=[],byYear=new Map();
  let people=[];
  slider.parentElement.style.setProperty('--half-column',50/columns+'%');
  years.setAttribute('role','group');
  years.setAttribute('aria-label','Executions by year. Use left and right arrows to change year.');
  for(let y=first;y<=last;y++){
    const button=el('button',{type:'button',value:y,class:y>=1880&&y<=1948?'period':''});
    button.onclick=()=>showYear(y);
    button.onkeydown=ev=>{
      const to={ArrowLeft:y-1,ArrowRight:y+1,Home:first,End:last}[ev.key];
      if(!to)return;
      ev.preventDefault();
      const target=yearButtons[Math.max(first,Math.min(last,to))-first];
      target.focus({preventScroll:true});target.click();
    };
    yearButtons.push(button);years.append(button);
  }
  function renderBars(){
    byYear.clear();
    for(let y=first;y<=last;y++)byYear.set(y,[]);
    for(const e of people)byYear.get(e.year).push(e);
    const totals=new Map(races.map(r=>[r,0]));
    yearButtons.forEach((button,i)=>{
      const y=first+i,rows=byYear.get(y),counts=[];
      button.replaceChildren();
      // Flex columns grow downwards. Insert the top of the stack first.
      for(const r of races.slice().reverse()){
        const count=rows.filter(e=>e.race===r).length;
        if(count)counts.unshift(raceName(r)+' '+count);
        totals.set(r,totals.get(r)+count);
        for(let j=0;j<count;j++)button.append(el('i',{'aria-hidden':'true','data-race':r}));
      }
      if([first,1880,1900,1920,1940,last].includes(y))button.append(el('span',{text:String(y)}));
      const title=y+' · '+executions(rows.length)+(counts.length?' · '+counts.join(', '):'');
      button.title=title;
      button.setAttribute('aria-label',title);
    });
    $('life-race-key').replaceChildren(...races.map(r=>el('span',{},[
      el('i',{'aria-hidden':'true','data-race':r}),raceName(r)+' '+totals.get(r)
    ])));
    $('life-chart-title').textContent='Statewide · '+executions(people.length)+' · '+first+'–'+last;
  }
  function followYear(){
    if(!chart.classList.contains('wide-years'))return;
    const current=yearButtons[year-first];
    const x=current.getBoundingClientRect().left-chart.getBoundingClientRect().left;
    if(x<52 || x>chart.clientWidth-60)chart.scrollLeft+=x-chart.clientWidth/2;
  }
  expand.onclick=()=>{
    const wide=chart.classList.toggle('wide-years');
    expand.setAttribute('aria-pressed',String(wide));
    expand.textContent=wide?'Fit chart':'Widen chart';
    followYear();
  };
  function showYear(y,playing=false){
    y=Math.min(last,Math.max(first,y));
    slider.value=y;
    previousYear.disabled=y===first;
    nextYear.disabled=y===last;
    labelYear.textContent=y;
    labelYear.style.setProperty('--position',100*(y-first+.5)/columns+'%');
    yearButtons.forEach((b,i)=>{
      const active=i+first===y;
      b.tabIndex=active?0:-1;
      b.setAttribute('aria-pressed',String(active));
    });
    const rows=byYear.get(y);
    const description=rows.length?executions(rows.length):'No recorded executions';
    slider.setAttribute('aria-valuetext',y+' · '+description);
    annual.replaceChildren(el('b',{text:y+' · '+(rows.length?rows.length+' recorded execution'+(rows.length===1?'':'s'):description)}));
    rows.forEach(e=>annual.append(el('button',{type:'button','data-record':e.id},[
      e.name,el('small',{text:raceName(e.race)+' · '+(e.county||'Locality unknown')})])));
    update(y,playing);followYear();
  }
  G.setExecutionYear=showYear;
  slider.oninput=()=>showYear(slider.valueAsNumber);
  previousYear.onclick=()=>showYear(slider.valueAsNumber-1);
  nextYear.onclick=()=>showYear(slider.valueAsNumber+1);

  function filter(write=true){
    const match=filters[offense.value];
    people=G.ALL.filter(e=>(!race.value||race.value===e.race)&&(!match||match(e)));
    $('life-reset').disabled=!race.value&&!offense.value;
    const both=offense.value==='rape-related';
    $('life-scope').textContent=both
      ? 'Includes rape and attempted rape allegations, even when another offense carried the death sentence. Each person counts once.'
      : 'Offenses include allegations and combined entries. Check the case file for the conviction and sentence.';
    renderBars();showYear(year);
    if(write){
      const url=new URL(location.href);
      for(const [param,value] of [['race',race.value],['offense',offense.value]]){
        if(value)url.searchParams.set(param,value);else url.searchParams.delete(param);
      }
      // Keep filters shareable without changing the case-file fragment.
      try{history.replaceState(null,'',url);}catch(error){/* Local file previews may restrict history. */}
    }
  }
  race.onchange=offense.onchange=()=>filter();
  $('life-reset').onclick=()=>{race.value=offense.value='';filter();};
  function initialFilters(){
    const search=new URLSearchParams(location.search);
    for(const [param,field] of [['race',race],['offense',offense]]){
      const value=search.get(param);
      field.value=Array.from(field.options).some(o=>o.value===value)?value:'';
    }
    filter(false);
  }

  const label=c=>c.name+(+c.fips>=51500?' City':' County');
  const name=k=>areas.get(k)?.name||'Locality unrecorded';
  const key=e=>areas.has(G.mapFips(e))?G.mapFips(e):'missing';
  const n=k=>groups.get(k)?.length||0;
  const period=()=>accumulate && year!==first?first+'–'+year:String(year);
  for(const c of map.counties){
    const path=sv('path',{d:c.d,'data-area':c.fips,'fill-rule':'evenodd'});
    svg.append(path);
    const area={name:label(c),path,c};
    // Supplement small independent city polygons with a point at their center.
    if(+c.fips>=51500){
      area.point=sv('circle',{cx:c.cx,cy:c.cy,r:6,'data-area':c.fips});
      cities.append(area.point);
    }
    areas.set(c.fips,area);
  }
  if(map.outline)svg.append(sv('path',{d:map.outline,class:'life-outline'}));
  svg.append(cities);
  const focus=sv('path',{class:'life-focus'}),ring=sv('circle',{class:'life-focus',r:10});
  svg.append(focus,ring);
  for(const k of [...areas.keys()].sort((a,b)=>name(a).localeCompare(name(b))).concat('missing')){
    place.append(el('option',{value:k,text:name(k)}));
  }
  function legend(){
    const cuts=accumulate?breaks.total:breaks.annual;
    $('life-key').replaceChildren(...cuts.map((start,i)=>{
      const end=cuts[i+1]-1;
      const text=i===cuts.length-1?start+'+':end===start?String(start):start+'–'+end;
      return el('span',{},[el('i',{style:'background:'+color[i]}),text]);
    }));
  }
  function shade(){
    const cuts=accumulate?breaks.total:breaks.annual;
    for(const [k,area] of areas){
      const count=n(k);
      const fill=color[cuts.filter(x=>count>=x).length-1];
      area.path.setAttribute('fill',fill);
      area.path.dataset.count=count;
      if(area.point){
        area.point.setAttribute('fill',fill);
        area.point.style.display=count?'':'none';
      }
    }
    const here=areas.get(selected);
    focus.setAttribute('d',here?here.c.d:'');
    ring.style.display=here?.point?'':'none';
    if(here?.point){ring.setAttribute('cx',here.c.cx);ring.setAttribute('cy',here.c.cy);}
  }
  function describe(){
    const rows=groups.get(selected)||[];
    const summary=$('life-summary');
    list.replaceChildren();
    back.hidden=!selected;
    if(selected){
      summary.textContent=name(selected)+' · '+period()+' · '+executions(rows.length);
      if(!rows.length)list.append(el('p',{text:'No executions recorded here for this period.'}));
      for(const e of rows){
        list.append(el('button',{type:'button','data-record':e.id},[
          el('small',{text:G.fmtDate(e.date,true)}),el('span',{text:e.name})]));
      }
    }else{
      const missing=n('missing'),count=[...groups.values()].reduce((sum,v)=>sum+v.length,0);
      summary.textContent=period()+' · '+(count-missing)+' mapped'+(missing?' · '+missing+' unplaced':'');
      const keys=[...groups.keys()].sort((a,b)=>n(b)-n(a)||name(a).localeCompare(name(b)));
      if(!keys.length)list.append(el('p',{text:'No executions recorded in '+year+'.'}));
      for(const k of keys){
        const entry=el('button',{type:'button','data-locality':k},[
          el('span',{text:name(k)}),el('b',{text:String(n(k))})]);
        entry.onclick=()=>choose(k,true);
        entry.onpointerenter=()=>highlight(k,true);
        entry.onpointerleave=()=>highlight(k,false);
        list.append(entry);
      }
    }
    list.scrollTop=0;
  }
  function highlight(k,on){
    areas.get(k)?.path.classList.toggle('life-hot',on);
  }
  function stop(){
    clearInterval(timer);timer=null;
    play.setAttribute('aria-pressed','false');play.textContent='Play';
    $('annual').setAttribute('aria-live','polite');
    $('life-summary').setAttribute('aria-live','polite');
  }
  function choose(k,moveFocus=false){
    stop();selected=k;place.value=k;
    for(const a of areas.values())a.path.classList.remove('life-hot');
    shade();describe();
    if(moveFocus)back.focus({preventScroll:true});
  }
  function update(y,playing=false){
    if(!playing)stop();
    year=y;tip.hidden=true;
    groups=new Map();
    let count=0;
    for(const e of people){
      if(e.year<first || e.year>year || (!accumulate && e.year!==year))continue;
      const k=key(e);
      if(!groups.has(k))groups.set(k,[]);
      groups.get(k).push(e);count++;
    }
    const localities=groups.size-Number(groups.has('missing'));
    $('life-span').textContent=period();
    $('life-total').textContent=executions(count);
    $('life-geography').textContent=localities+(localities===1?' locality':' localities')+(n('missing')?' · '+n('missing')+' unplaced':'');
    svg.setAttribute('aria-label','Executions by trial locality, '+period()+'. '+executions(count)+'. Use the locality list to open cases.');
    shade();describe();
  }
  function mode(total){
    accumulate=total;
    cumulative.setAttribute('aria-pressed',String(total));
    single.setAttribute('aria-pressed',String(!total));
    legend();update(year);
  }
  svg.addEventListener('pointermove',ev=>{
    const k=ev.target.dataset.area;
    if(!k || ev.pointerType==='touch'){tip.hidden=true;return;}
    const box=svg.getBoundingClientRect();
    tip.textContent=name(k)+' · '+executions(n(k));
    tip.hidden=false;
    tip.style.left=Math.max(0,Math.min(box.width-tip.offsetWidth,ev.clientX-box.left+10))+'px';
    tip.style.top=Math.max(0,ev.clientY-box.top-tip.offsetHeight-8)+'px';
  });
  svg.onpointerleave=()=>{tip.hidden=true;};
  svg.onclick=ev=>{
    const k=ev.target.dataset.area;
    if(!k)return;
    choose(k===selected?'':k);
    if(matchMedia('(max-width: 50rem)').matches){
      $('life-summary').scrollIntoView({block:'nearest'});
    }
  };
  place.onchange=()=>choose(place.value);
  back.onclick=()=>{choose('');place.focus({preventScroll:true});};
  cumulative.onclick=()=>mode(true);
  single.onclick=()=>mode(false);
  $('life-full').onclick=()=>{selected=place.value='';mode(true);G.setExecutionYear(last);};
  $('life-speed-slot').replaceWith(G.playback.control('life-speed','Execution map'));
  play.onclick=()=>{
    if(timer!==null){stop();return;}
    $('annual').setAttribute('aria-live','off');
    $('life-summary').setAttribute('aria-live','off');
    play.setAttribute('aria-pressed','true');play.textContent='Pause';
    if(year===last)G.setExecutionYear(first,true);
    schedule();
  };
  function schedule(){
    clearInterval(timer);
    timer=setInterval(()=>{
      G.setExecutionYear(year+1,true);
      if(year>=last)stop();
    },800/G.playback.rate);
  }
  G.playback.onChange(()=>{if(timer!==null)schedule();});
  if('IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      if(!entries[0].isIntersecting && timer!==null)stop();
    }).observe(root);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  document.addEventListener('click',ev=>{
    if(timer!==null && ev.target.closest('[data-record],#map-play'))stop();
  },true);
  legend();initialFilters();
})();
