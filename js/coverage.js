/* Geographic reach of indexed reports. The companion in exhibit.js deals with
   credits, reprints and datelines. A coverage link never asserts transmission. */
(function(){
  'use strict';
  const G=window.GTD, {el,svgEl:svg}=G, $=id=>document.getElementById('pn-'+id);
  const map=$('map'), range=$('time'), town=$('town'), person=$('case'), subject=$('subject');
  const byFips=new Map(), xy={};
  const land=svg('g',{class:'pn-land'}), paths=svg('g',{}), dots=svg('g',{}), hubs=svg('g',{}), labels=svg('g',{'pointer-events':'none'});
  for(const c of GTD_MAP.counties){
    byFips.set(c.fips,c);
    if(+c.fips>51500)xy[c.name]=[c.cx,c.cy];
    land.append(svg('path',{d:c.d}));
  }
  map.append(land,paths,dots,hubs,labels);
  // Approximate town positions in the projection of data/va-map.js. County seats
  // and independent cities are distinct. Washington means the District of Columbia.
  Object.assign(xy,{Washington:[753,103],Baltimore:[807,39],'Port Tobacco':[771,151],
    Stanardsville:[594,194],'Clifton Forge':[441,255],Abingdon:[201,416],Accomac:[913,270],'Big Stone Gap':[111,390],Blackstone:[646,365],
    'Charlotte Court House':[571,376],Culpeper:[655,162],Fincastle:[443,310],Gloucester:[814,318],
    Irvington:[826,278],Lebanon:[185,384],Luray:[588,142],Madison:[620,178],
    'South Boston':[541,422],Strasburg:[602,98],Woodstock:[583,115]});
  const places={'Charlotte Gazette':'Charlotte Court House','Blackstone Courier':'Blackstone',
    'State':'Richmond','The Times Dispatch':'Richmond','Richmond Dispatch':'Richmond',
    'Richmond News Leader':'Richmond','Richmond Virginian':'Richmond','Rockingham Register':'Harrisonburg',
    'Northern Virginia Daily':'Strasburg','Fincastle Herald':'Fincastle','Culpeper Exponent':'Culpeper',
    'Waynesboro News-Virginian':'Waynesboro','Portsmouth Star':'Portsmouth','Twice a Week Virginian-Pilot':'Norfolk',
    'Virginian-Pilot and Norfolk Landmark':'Norfolk','Norfolk Landmark':'Norfolk',
    'Norfolk Virginian-Pilot':'Norfolk','Norfolk Dispatch':'Norfolk','Norfolk Virginian':'Norfolk'};
  const audited={'Richmond Planet':'Richmond','Clinch Valley News':'Tazewell','The Times (Richmond, Va.)':'Richmond','The Roanoke Times':'Roanoke','Richmond Times-Dispatch':'Richmond','Alexandria Gazette':'Alexandria','The Farmville Herald':'Farmville','The Mathews Journal':'Mathews','Staunton Spectator':'Staunton'};
  Object.assign(xy,{Tazewell:[248,356],Farmville:[600,330],Mathews:[833,309]});
  const city=a=>(a.clip.startsWith('clips/audit-')&&audited[a.paper])||places[a.paper]||a.paper.match(/\((?:Newspapers\.com title, )?([^,\[]+)/)?.[1].trim();
  const ids=s=>new Set(s.split(' ').map(id=>'A'+id));
  // Supplemental subjects from excerpts and readings of later, untranscribed pages.
  // A broad policy debate includes no invented trial endpoint.
  const policy=ids('0041 0042 0046 0047 0048 0194 0198 0199 0200 0201 0203 0234 0252 0256 0257 0258 0259 0260 0261 0262 0263 0264 0265 0266 0270 0271 0272 0312 0316 0386 0563 0568 0569 0570 0572 0573 0574 0576 0584 0585 0606 0653');
  const later=ids('0060 0177 0196 0235 0236 0237 0238 0239 0240 0241 0242 0243 0244 0246 0247 0248 0249 0253 0254 0548 0564 0651 0652 0657 0658 0824 0825');
  const rows=[];
  for(const a of G.A){
    const e=G.byId[a.eid], law=policy.has(a.id);
    if(a.reading==='ocr' || !e&&!law || a.chk&&a.chk!=='excerpt')continue;
    const to=city(a), c=e&&byFips.get(e.fips);
    if(!(to in xy)||(!law&&!c)||!a.date||(!a.locator&&!a.clip)||/^\[Note in original sheet/.test(a.text)||['A0391','A0784','H0187','H0189','H0199'].includes(a.id)){
      continue;
    }
    const board=law||later.has(a.id)||/anatom|medical|dissect|college|universit|\bMCV\b|\bUVA\b|cadaver/i.test(a.text);
    const q=+a.date.slice(0,4)*4+Math.floor((+a.date.slice(5,7)-1)/3);
    rows.push({a,e,c,to,board,q,law,before:a.type==='Report before the execution'});
  }
  rows.sort((x,y)=>x.a.date.localeCompare(y.a.date)||x.a.id.localeCompare(y.a.id));
  const distinct=(rs,f)=>new Set(rs.map(f)).size;
  const cases=rows.filter(r=>r.e);
  $('method').textContent=cases.length+' case entries connect '+distinct(cases,r=>r.e.id)+' people to the press. Another '+(rows.length-cases.length)+' entries cover anatomical policy. The map excludes unverified leads, notes without a newspaper source, uncertain matches, reports with no known location and papers from beyond the area shown.';
  function options(node,caption,data){
    node.replaceChildren(el('option',{value:'',text:caption}));
    for(const [key,label] of data)node.append(el('option',{value:key,text:label}));
  }
  const cities=[...new Set(rows.map(r=>r.to))].sort();
  const people=Array.from(new Set(cases.map(r=>r.e))).sort((a,b)=>a.sort.localeCompare(b.sort));
  const personName=e=>e.name+' · '+e.year;
  function populate(){
    const prevTown=town.value,prevName=person.value;
    const towns=new Set(pool.map(r=>r.to));
    options(town,'All towns',cities.filter(t=>towns.has(t)).map(t=>[t,t]));
    if(towns.has(prevTown))town.value=prevTown;
    const ids=new Set(pool.filter(r=>!town.value||r.to===town.value).map(r=>r.e?.id));
    options(person,'All people',people.filter(e=>ids.has(e.id)).map(e=>[e.id,personName(e)]));
    if(ids.has(prevName))person.value=prevName;
    person.disabled=person.options.length<2;
  }
  const play=$('play'),feed=$('feed'),rank=$('ranking'),items=$('items'),big=$('big');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let pool,selected,quarters,q,frame,playing=false,last=0,duration=0,visible=[],current=[];
  const quarterMs=720;
  const keyOf=r=>r.c.fips+'|'+r.to+'|'+r.board;
  const year=n=>Math.floor(n/4);
  const tick=n=>year(n)+' Q'+(n%4+1);
  const color=b=>b?'#a43121':'#215883';
  function group(rs,f){
    const groups=new Map();
    for(const r of rs){const key=f(r);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}
    return groups;
  }
  function line(c,name){
    const {cx:x,cy:y}=c,[u,v]=xy[name],dx=u-x,dy=v-y;
    if(dx===0&&dy===0)return 'M'+x+','+y+'c-44,-30 20,-61 0,0';
    const bump=Math.min(78,Math.max(13,Math.hypot(dx,dy)*.21));
    const sign=dx<0?-1:1;
    return 'M'+x+','+y+' Q'+((x+u)/2+sign*dy*.15)+','+(Math.max(3,(y+v)/2-bump))+' '+u+','+v;
  }
  const routes=new Map(),origins=new Map(),press=new Map();
  for(const r of cases){
    const k=keyOf(r), c=r.c;
    if(!routes.has(k)){
      const path=svg('path',{d:line(c,r.to),fill:'none',stroke:color(r.board),pathLength:1});
      routes.set(k,path);
    }
    if(!origins.has(c.fips)){
      const dot=svg('circle',{cx:c.cx,cy:c.cy,r:2.7,fill:'#182625'});
      const tip=svg('title',{});tip.textContent=r.e.county;dot.append(tip);origins.set(c.fips,dot);
    }
  }
  function focusTown(name){
    pause();town.value=town.value===name?'':name;person.value='';apply(false);
  }
  function peek(name){
    const tag=$('peek');tag.hidden=!name;
    if(!name)return;
    const rr=visible.filter(r=>r.to===name);
    tag.textContent=name+' · '+rr.length+' entries · '+distinct(rr.filter(r=>r.e),r=>r.e.id)+' people';
  }
  for(const name of cities){
    const [x,y]=xy[name],g=svg('g',{transform:'translate('+x+','+y+')',role:'button',tabindex:0});
    const hit=svg('circle',{r:13,fill:'transparent'}),outer=svg('circle',{class:'pn-hub'}),core=svg('circle',{class:'pn-core'});
    g.append(hit,outer,core);g.onclick=()=>focusTown(name);
    g.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();focusTown(name);}};
    g.onmouseenter=g.onfocus=()=>peek(name);g.onmouseleave=g.onblur=()=>peek('');
    press.set(name,{g,outer,core});
  }
  function namesOnMap(list){
    const small=map.clientWidth<580, fs=small?29:18;
    labels.replaceChildren();
    const used=[], chosen=new Set();
    const important=[town.value,...current.map(r=>r.to),...list.slice(0,7).map(x=>x[0])];
    for(const name of important){
      if(!name||chosen.has(name)||!list.some(([n])=>n===name))continue;
      if(chosen.size>=(small?4:7))break;
      const [x,y]=xy[name],radius=+press.get(name).outer.getAttribute('r');
      const w=name.length*fs*.56+9,h=fs+7;
      let pos;
      for(const [a,b] of [[x,y-radius-h*.62],[x,y+radius+h*.65],[x-w/2-radius-6,y],[x+w/2+radius+6,y]]){
        const tx=Math.min(956-w/2,Math.max(w/2+4,a)),ty=b;
        if(ty<h/2||ty>473-h/2||ty<94&&tx-w/2<315||used.some(([ox,oy,ow])=>Math.abs(ox-tx)<(ow+w)/2&&Math.abs(oy-ty)<h))continue;
        if(list.some(([t])=>{const [mx,my]=xy[t];return Math.abs(mx-tx)<w/2+3&&Math.abs(my-ty)<h/2;}))continue;
        pos=[tx,ty,w];break;
      }
      if(!pos)continue;
      used.push(pos);chosen.add(name);
      const label=svg('text',{x:pos[0],y:pos[1]+fs*.33,'font-size':fs,'text-anchor':'middle'});
      label.textContent=name;labels.append(label);
    }
  }
  let ranking=[];
  function draw(animate=false){
    q=+range.value;visible=selected.filter(r=>r.q<=q);current=visible.filter(r=>r.q===q);
    const reports=visible.filter(r=>r.c),byTown=group(visible,r=>r.to);
    ranking=Array.from(byTown).sort((a,b)=>b[1].length-a[1].length||a[0].localeCompare(b[0]));
    const links=group(reports,keyOf),fresh=new Set(current.filter(r=>r.c).map(keyOf));
    paths.replaceChildren();dots.replaceChildren();hubs.replaceChildren();peek('');
    for(const [k,rs] of links){
      const path=routes.get(k);
      path.setAttribute('stroke-width',Math.min(5,1.45+Math.log2(rs.length)));
      path.setAttribute('opacity',(town.value||person.value) ? .7:Math.min(.62,.29+Math.log2(rs.length)*.09));
      paths.append(path);
    }
    for(const id of new Set(reports.map(r=>r.c.fips)))dots.append(origins.get(id));
    if(animate&&!reduced.matches)for(const k of fresh){
      const p=routes.get(k).cloneNode(false);
      p.setAttribute('class','pn-draw');p.setAttribute('opacity','1');p.setAttribute('stroke-width','4');
      paths.append(p);
    }
    const active=new Set(current.map(r=>r.to));
    for(const [name,rs] of ranking){
      const {g,outer,core}=press.get(name),n=rs.length,b=rs.filter(r=>r.board).length;
      const size=3+2.18*Math.sqrt(n);
      g.setAttribute('aria-label',name+', '+n+' entries');g.setAttribute('aria-pressed',town.value===name);
      outer.setAttribute('r',size);core.setAttribute('r',b?size*Math.sqrt(b/n):0);
      if(animate&&active.has(name)&&!reduced.matches){
        const ring=svg('circle',{cx:xy[name][0],cy:xy[name][1],r:size+5,class:'pn-ring',stroke:color(current.some(r=>r.to===name&&r.board))});
        hubs.append(ring);
      }
      hubs.append(g);
    }
    namesOnMap(ranking);
    const nPaths=distinct(reports,r=>r.c.fips+'|'+r.to);
    $('date').textContent=tick(q);range.setAttribute('aria-valuetext',tick(q));
    const stats=$('totals');
    stats.replaceChildren(el('strong',{text:visible.length+' '+(visible.length===1?'entry':'entries')}),
      el('span',{text:ranking.length+(ranking.length===1?' town':' towns')+' · '+nPaths+(nPaths===1?' path':' paths')}));
    const now=current;
    const names=[...new Set(now.map(r=>r.e?.name||'Anatomical policy'))];
    feed.replaceChildren();
    if(!playing&&q===+range.max&&!person.value){
      const main=ranking[0],n=main[1].length;
      feed.textContent=town.value?town.value+' · '+distinct(reports,r=>r.c.fips)+' trial localities · '+main[1].filter(r=>r.board).length+' Board or school entries':
        main[0]+' papers · '+n+' of '+visible.length+' entries';
    }else if(names.length){
      const line=el('span',{text:names.join('   ·   ')+'   /   '+[...new Set(now.map(r=>r.to))].join(', ')});
      feed.append(line);
      if(animate&&line.offsetWidth>feed.clientWidth&&!reduced.matches)line.animate([{transform:'translateX(0)'},{transform:'translateX(-'+(line.offsetWidth-feed.clientWidth+20)+'px)'}],{duration:duration*.95,fill:'forwards'});
    }else feed.textContent=visible.length?'No new entries this quarter':'No matching coverage yet';
    if(!playing)browse();
    else if(!big.open)updateCounts();
  }
  function updateCounts(){
    rank.replaceChildren();
    for(const [name,rs] of ranking){
      const row=el('button',{type:'button','aria-pressed':String(town.value===name)},[
        el('span',{text:name}),el('i',{'aria-hidden':'true'}),el('b',{text:rs.length})]);
      row.style.setProperty('--width',100*rs.length/ranking[0][1].length+'%');
      row.style.setProperty('--board',100*rs.filter(r=>r.board).length/rs.length+'%');
      row.onclick=()=>{focusTown(name);$('holder').scrollIntoView({block:'start'});};
      rank.append(row);
    }
  }
  function browse(){
    updateCounts();items.replaceChildren();
    if(!ranking.length){items.textContent='No entries yet. Move the date forward.';return;}
    const data=visible.slice().reverse();
    let index=0;
    function more(){
      for(const r of data.slice(index,index+10)){
        const a=r.a,entry=el('details',{'data-pn-id':a.id});
        const title=el('summary',{},[el('span',{text:G.fmtDate(a.date,true)+' · '+r.to}),
          el('b',{text:r.e?r.e.name+' · '+r.e.county:(a.topic||'Anatomical policy')}),
          el('em',{text:a.paper.split(' (')[0]})]);
        entry.append(title);
        entry.ontoggle=()=>{
          if(!entry.open||entry.children.length>1)return;
          const body=el('div',{class:'wire-proof'});
          body.append(G.articleCard(a,{record:true}));
          if(G.creditIds?.has(a.id)){
            const link=el('button',{class:'link-btn',type:'button',text:'See this report in Dispatches & reprints →'});
            link.onclick=()=>G.showCredit(a.id);body.append(link);
          }
          entry.append(body);
        };
        items.append(entry);
      }
      index+=10;
      if(index<data.length){
        const button=el('button',{type:'button',class:'link-btn',text:'More entries ('+(data.length-index)+' remaining)'});
        button.onclick=()=>{button.remove();more();items.children[index-10].firstChild.focus();};
        items.append(button);
      }
    }
    more();rank.scrollTop=items.scrollTop=0;
  }
  function pause(){
    cancelAnimationFrame(frame);
    const was=playing;playing=false;
    play.textContent=+range.value===+range.max?'Play from '+year(+range.min):'Resume';
    $('player').classList.remove('pn-playing');
    if(was)draw();
  }
  function advance(time){
    if(!playing)return;
    if(time-last>=duration){
      const next=quarters.find(i=>i>q);
      if(next==null){pause();return;}
      last=time;range.value=next;
      const n=new Set(selected.filter(r=>r.q===next).map(r=>r.e?.name)).size;
      duration=quarterMs/G.playback.rate*(1+Math.min(3,(n-1)*.56));
      draw(true);
    }
    frame=requestAnimationFrame(advance);
  }
  function apply(resetTime=true){
    pause();
    const old=+range.value;
    pool=rows.filter(r=>({all:true,before:r.before,cases:!!r.e,board:r.board,law:r.law})[subject.value]);
    populate();
    selected=pool.filter(r=>(!town.value||r.to===town.value)&&(!person.value||r.e?.id===person.value));
    quarters=[...new Set(selected.map(r=>r.q))];
    range.min=quarters[0];range.max=quarters[quarters.length-1];
    range.value=resetTime?+range.max:Math.max(+range.min,Math.min(old,+range.max));
    range.disabled=quarters.length<2;
    play.disabled=false;
    play.textContent=+range.value===+range.max?'Play from '+year(+range.min):'Resume';
    draw();
  }
  play.onclick=()=>{
    if(playing){pause();return;}
    items.textContent='Pause to read the entries through the selected quarter.';
    playing=true;$('player').classList.add('pn-playing');
    play.textContent='Pause';
    if(q===+range.max)q=+range.min-1;
    last=-1;duration=0;advance(performance.now());
  };
  range.oninput=()=>{pause();draw();};
  $('pace-slot').replaceWith(G.playback.control('pn-pace','Newspaper coverage'));
  G.playback.onChange((rate,previous)=>{
    if(!playing)return;
    const now=performance.now();
    last=now-(now-last)*previous/rate;
    duration*=previous/rate;
    feed.getAnimations({subtree:true}).forEach(animation=>animation.playbackRate*=rate/previous);
  });
  $('names').onchange=()=>feed.classList.toggle('pn-muted',!$('names').checked);
  town.onchange=()=>{person.value='';apply();};
  subject.onchange=()=>{town.value=person.value='';apply();};
  person.onchange=()=>apply();
  $('clear').onclick=()=>{subject.value='all';town.value=person.value='';apply();};
  function zoom(on){
    $('scroll').classList.toggle('pn-zoomed',on);
    $('zoom').setAttribute('aria-pressed',String(on));
    $('zoom').textContent=on?'Fit map':'Zoom in';
    if(on)$('scroll').scrollLeft=map.clientWidth*(town.value?xy[town.value][0]:635)/960-$('scroll').clientWidth/2;
    else $('scroll').scrollLeft=0;
  }
  $('zoom').onclick=()=>zoom(!$('scroll').classList.contains('pn-zoomed'));
  $('size').onclick=()=>{
    if(big.open){big.close();return;}
    big.append($('player'));big.showModal();
    if(innerWidth<580&&innerHeight>innerWidth)zoom(true);
    $('size').textContent='Exit full screen';
    document.documentElement.classList.add('pn-lock');$('size').focus();
  };
  big.onclose=()=>{
    zoom(false);$('holder').append($('player'));$('size').textContent='Full screen';
    document.documentElement.classList.remove('pn-lock');$('size').focus({preventScroll:true});
    $('holder').scrollIntoView({block:'nearest',behavior:'instant'});
  };
  G.pressMode=tracing=>{
    pause();
    $('view').hidden=tracing;$('evidence').hidden=!tracing;
    $('open').setAttribute('aria-pressed',String(!tracing));
    $('trace').setAttribute('aria-pressed',String(tracing));
  };
  $('open').onclick=()=>G.pressMode(false);
  $('trace').onclick=()=>G.pressMode(true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});
  let lastWidth=0;
  new ResizeObserver(()=>{
    if(map.clientWidth===lastWidth)return;
    lastWidth=map.clientWidth;
    if(lastWidth) requestAnimationFrame(()=>{if(map.clientWidth)namesOnMap(ranking);});
  }).observe(map);
  apply();
})();
