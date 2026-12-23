/* Annual and cumulative counts by the register's trial locality.
   Both the statewide timeline and the map use the full register. */
(function(){
  'use strict';
  const G=window.GTD, map=window.GTD_MAP;
  const $=id=>document.getElementById(id);
  const root=$('life-map'), svg=$('life-svg'), slider=$('year-slider');
  if(!G || !map || !root || !G.setExecutionYear)return;
  const {el,svgEl:sv}=G, first=+slider.min,last=+slider.max;
  const list=$('life-list'),place=$('life-place'),play=$('life-play'),tip=$('life-tip');
  const single=$('life-single'),cumulative=$('life-cumulative'),back=$('life-back');
  const executions=n=>n+' execution'+(n===1?'':'s');
  const areas=new Map(),cities=sv('g',{}),color=['#e3dfd2','#a2cfc3','#67ad9f','#32877e','#155c5a','#092f39'];
  // Fixed breaks across years so a color always represents the same count in a mode.
  const breaks={total:[0,1,3,6,11,20],annual:[0,1,2,3,4,6]};
  let year=+slider.value,accumulate=true,timer=null,selected='',groups;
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
    for(const e of G.ALL){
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
  play.onclick=()=>{
    if(timer!==null){stop();return;}
    $('annual').setAttribute('aria-live','off');
    $('life-summary').setAttribute('aria-live','off');
    play.setAttribute('aria-pressed','true');play.textContent='Pause';
    if(year===last)G.setExecutionYear(first,true);
    timer=setInterval(()=>{
      G.setExecutionYear(year+1,true);
      if(year>=last)stop();
    },800);
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  document.addEventListener('click',ev=>{
    if(timer!==null && ev.target.closest('[data-record],#map-play'))stop();
  },true);
  G.updateLife=update;
  mode(true);
})();
