/* The animated map. Needs window.GTD (from app.js) and window.GTD_MAP (from data/va-map.js).
   G.E holds the executions up to the cut-off year set in app.js. */
(function () {
  'use strict';

  var G = window.GTD, M = window.GTD_MAP;
  var svg = document.getElementById('map-svg');
  if (!G || !M || !svg) { return; }
  var $ = function (id) { return document.getElementById(id); };
  var sv = G.svgEl, el = G.el;

  var START = 1880, END = (G.S.cutoff || 1948) + 1;
  var YEARS_PER_SECOND = 1.15;         /* about one minute plus pauses at normal speed */
  var SPEEDS = [1, 2, 4, 0.5], SPEED_LABEL = { 0.5: '\u00bd\u00d7', 1: '1\u00d7', 2: '2\u00d7', 4: '4\u00d7' };
  var HOLD_MS = 3700;                  /* pause when the law changes */
  /* [year as a decimal, caption, pause here?] */
  var BOARD_FROM = 1884 + 27 / 366; // January 28, 1884
  var MILESTONES = [
    [1880.0, 'Before the act, the colleges buy from grave robbers and bargain with condemned men for their bodies.', false],
    [BOARD_FROM, 'January 28, 1884. The anatomy act gives the Board the bodies of the executed. A family has no claim.', true],
    [1894.04, 'January 1894. Attempted rape becomes a capital crime. Every person executed for it will be Black.', true],
    [1895.31, 'April 1895. Morris Hopkins\u2019s father drives to Richmond with a wagon and is turned away.', true],
    [1896.5, 'July 1896. John Mitchell Jr. takes Solomon Marable\u2019s body back from the dissecting room.', true],
    [1900.05, 'January 1900. The Board claims the body of a man lynched at Newport News.', false],
    [1902.0, 'The hangings go on in jail yards across the state. The Board collects at more than half of those of Black men.', false],
    [1908.78, 'October 1908. Virginia begins using the electric chair in Richmond. Families may claim a body at their own cost. Newspapers may no longer describe what happens.', true],
    [1912.45, 'June 1912. Death certificates begin, and with them a line that reads: Anatomical Board.', true],
    [1925.0, 'Year after year the certificates name the Board as undertaker.', false],
    [1932.39, 'May 1932. Samuel Pannell had asked to go home for burial. His certificate names M.C.V. as undertaker.', true],
    [1943.21, 'March 1943. On James Mooring\u2019s certificate the Board\u2019s name is a rubber stamp.', false],
    [1948.5, 'July 1948. The Board is abolished. Its powers pass to the State Health Commissioner.', true],
    [1948.83, 'October 1948. Johnnie James is the last person whose certificate names the Board and a medical school.', false]
  ];

  /* ---------- layers ---------- */
  var gCounties = sv('g', {}), gLines = sv('g', {}), gDots = sv('g', {}), gFx = sv('g', {}), gSchools = sv('g', {});
  [gCounties, gLines, gDots, gFx, gSchools].forEach(function (g) { svg.appendChild(g); });

  var centroid = {}, countyPath = {};
  M.counties.forEach(function (c) {
    var p = sv('path', { class: 'm-county', d: c.d });
    gCounties.appendChild(p);
    centroid[c.fips] = [c.cx, c.cy];
    countyPath[c.fips] = p;
  });
  if (M.outline) { gCounties.appendChild(sv('path', { class: 'm-outline', d: M.outline })); }

  var UVA = M.places.uva.xy, RICHMOND = M.places.richmond.xy;
  var SCHOOL_AT = { uva: UVA, mcv: RICHMOND, ucm: RICHMOND };
  var schoolMarks = [
    { hub: 'uva', xy: UVA, label: 'Charlottesville', anchor: 'end', dx: -7, dy: -7 },
    { hub: 'richmond', xy: RICHMOND, label: 'Richmond', anchor: 'start', dx: 8, dy: -8 }
  ];
  schoolMarks.forEach(function (s) {
    s.rect = sv('rect', { class: 'm-school' });
    s.text = sv('text', { class: 'm-label', 'text-anchor': s.anchor });
    s.text.textContent = s.label;
    s.count = sv('tspan', { class: 'm-count' });   /* running number of bodies whose line ends here */
    s.text.appendChild(s.count);
    gSchools.appendChild(s.rect); gSchools.appendChild(s.text);
  });

  /* ---------- one mark per execution ---------- */
  function when(e) {
    var start = Date.UTC(e.year,0,1);
    return e.year + (Date.parse(e.date) - start) / (Date.UTC(e.year+1,0,1)-start);
  }
  var items = G.E.map(function (e) { return { e: e, t: when(e), cat: G.cat(e), shown: false }; });
  var perCounty = {};
  items.forEach(function (it) {
    if (it.cat === 'sent') it.hub = it.e.dest === 'uva' ? 'uva' : SCHOOL_AT[it.e.dest] ? 'richmond' : 'unassigned';
    var c = centroid[G.mapFips(it.e)];
    if (!c) { return; }
    var arr = perCounty[G.mapFips(it.e)] = perCounty[G.mapFips(it.e)] || [];
    it.k = arr.length; arr.push(it);
    it.cx = c[0]; it.cy = c[1];
    it.dot = sv('circle', { class: 'm-dot c-' + it.cat });
    gDots.appendChild(it.dot);
    // A reference to the Board alone does not identify a school.
    var to = it.cat === 'sent' && SCHOOL_AT[it.e.dest];
    if (to) { it.to = to; it.hub = to === UVA ? 'uva' : 'richmond'; it.line = sv('path', { class: 'm-line' }); gLines.appendChild(it.line); }
  });
  var tracks = {};
  var maxCount = 0;
  [['uva','Charlottesville'],['richmond','Richmond'],['unassigned','School unspecified']].forEach(function(pair){
    var key=pair[0], group=items.filter(function(it){return it.hub===key;});
    maxCount=Math.max(maxCount,group.length);
    var n=el('b'), bar=el('div',{class:'strips','aria-hidden':'true'});
    var row=el('div',{class:'hub-row '+key},[el('div',null,[el('span',{text:pair[1]}),n]),bar]);
    group.forEach(function(it){it.strip=el('i');bar.appendChild(it.strip);});
    document.querySelector('.hubs').appendChild(row);
    tracks[key]={n:n,bar:bar};
  });
  document.querySelector('.hubs').style.setProperty('--slots',maxCount);
  var mapped = items.filter(function (it) { return !!it.dot; });

  /* Sizes are set in screen pixels so that marks stay legible when the map is small. */
  var scale = 1, rUnits = 4;
  function layout() {
    var w = svg.getBoundingClientRect().width || 960;
    scale = w / 960;
    var rPx = Math.max(2.4, Math.min(4.4, w / 190));
    rUnits = rPx / scale;
    var step = rUnits * 1.95;
    mapped.forEach(function (it) {
      var n = perCounty[G.mapFips(it.e)].length;
      var rad = n === 1 ? 0 : step * Math.sqrt(it.k + 0.35);
      var ang = it.k * 2.39996323;
      it.x = it.cx + rad * Math.cos(ang);
      it.y = it.cy + rad * Math.sin(ang) * 0.92;
      it.dot.setAttribute('cx', it.x.toFixed(1));
      it.dot.setAttribute('cy', it.y.toFixed(1));
      it.dot.setAttribute('r', (it.cat === 'unknown' ? rUnits * 0.86 : rUnits).toFixed(2));
      if (it.line) {
        var dx = it.to[0] - it.x, dy = it.to[1] - it.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var bend = Math.min(26, len * 0.16);
        var mx = (it.x + it.to[0]) / 2 - dy / len * bend, my = (it.y + it.to[1]) / 2 + dx / len * bend - bend * 0.5;
        it.line.setAttribute('d', 'M' + it.x.toFixed(1) + ',' + it.y.toFixed(1) + ' Q' + mx.toFixed(1) + ',' + my.toFixed(1) + ' ' + it.to[0].toFixed(1) + ',' + it.to[1].toFixed(1));
      }
    });
    var sq = Math.max(5, Math.min(8, w / 110)) / scale, fs = Math.max(9, Math.min(11.5, w / 42)) / scale;
    schoolMarks.forEach(function (s) {
      s.rect.setAttribute('x', (s.xy[0] - sq / 2).toFixed(1)); s.rect.setAttribute('y', (s.xy[1] - sq / 2).toFixed(1));
      s.rect.setAttribute('width', sq.toFixed(1)); s.rect.setAttribute('height', sq.toFixed(1));
      s.text.setAttribute('x', (s.xy[0] + s.dx / scale).toFixed(1)); s.text.setAttribute('y', (s.xy[1] + s.dy / scale).toFixed(1));
      s.text.setAttribute('font-size', fs.toFixed(1));
    });
  }

  /* ---------- state ---------- */
  var cur = END, playing = false, speed = 1, raf = 0, lastTs = 0, holdUntil = 0, nextM = MILESTONES.length;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yearEl = $('map-year'), capEl = $('map-caption'), range = $('map-range'), playBtn = $('map-play'), speedBtn = $('map-speed');
  var prevYear = $('map-prev'), nextYear = $('map-next');
  var restCaption = capEl ? capEl.innerHTML : '';
  var tally = { sent: $('tally-sent'), buried: $('tally-buried'), unknown: $('tally-unknown') };
  var ledger = $('map-ledger');
  var lit = null;

  function ledgerLine(it) {
    var e = it.e;
    var what = it.cat === 'sent'
      ? (it.hub === 'uva' ? 'University of Virginia' : it.hub === 'richmond' ? 'Richmond college' : 'school unspecified')
      : it.cat === 'buried' ? 'other disposition' : 'unknown or disputed';
    return el('li', null, [
      el('i', { class: 'dot dot-' + it.cat }),
      el('time', { text: G.fmtDate(e.date, true).replace(/ \d+,/, '') }),
      el('span', null, [el('b', { text: e.name }), (e.county ? ', ' + e.county : '') + ': ' + what])
    ]);
  }
  function captionAt(t) {
    var text = '';
    MILESTONES.forEach(function (m) { if (m[0] <= t) { text = m[1]; } });
    return text;
  }
  function seekMilestones() {
    nextM = 0;
    while (nextM < MILESTONES.length && MILESTONES[nextM][0] <= cur) { nextM++; }
  }
  function pulse(it) {
    if (reduce || !it.dot) { return; }
    var ring = sv('circle', { class: 'm-ring c-' + it.cat, cx: it.x.toFixed(1), cy: it.y.toFixed(1), r: rUnits.toFixed(2) });
    ring.style.transformOrigin = it.x.toFixed(1) + 'px ' + it.y.toFixed(1) + 'px';
    gFx.appendChild(ring);
    setTimeout(function () { if (ring.parentNode) { ring.parentNode.removeChild(ring); } }, 1150);
    if (it.line) {
      var len = it.line.getTotalLength ? it.line.getTotalLength() * scale : 200;
      it.line.classList.add('is-live');
      it.line.style.strokeDasharray = len + ' ' + len;
      it.line.style.strokeDashoffset = len;
      it.line.getBoundingClientRect();
      it.line.style.transition = 'stroke-dashoffset 1100ms ease-out';
      it.line.style.strokeDashoffset = '0';
      clearTimeout(it.timer);
      it.timer=setTimeout(function () {
        it.line.classList.remove('is-live');
        it.line.style.transition = ''; it.line.style.strokeDasharray = ''; it.line.style.strokeDashoffset = '';
      }, 1900);
    }
    var p = countyPath[G.mapFips(it.e)];
    if (p) { if (lit && lit !== p) { lit.classList.remove('is-lit'); } p.classList.add('is-lit'); lit = p; }
  }
  var transferLabels = document.querySelectorAll('#map [data-transfer-label]');
  var lastCount = -1;
  function render(animate) {
    var c = { sent: 0, buried: 0, unknown: 0 }, recent = [], hub = { uva: 0, richmond: 0, unassigned: 0 };
    items.forEach(function (it) {
      var vis = it.t <= cur;
      if (vis) { c[it.cat]++; recent.push(it); if (it.hub) { hub[it.hub]++; } }
      if (vis !== it.shown) {
        it.shown = vis;
        if (it.strip) it.strip.classList.toggle('seen',vis);
        if (it.dot) { it.dot.classList.toggle('is-hidden', !vis); }
        if (it.line) { it.line.classList.toggle('is-hidden', !vis); }
        if (vis && animate) { pulse(it); }
      }
    });
    var label = cur < BOARD_FROM ? 'Medical school' : 'Board or school';
    transferLabels.forEach(function (node) {
      if (node.textContent !== label) node.textContent = label;
    });
    if (lastCount !== recent.length) {
    lastCount = recent.length;
    Object.keys(tracks).forEach(function(k){tracks[k].n.textContent=hub[k];});
    tally.sent.textContent = c.sent; tally.buried.textContent = c.buried; tally.unknown.textContent = c.unknown;
    schoolMarks.forEach(function (s) { s.count.textContent = hub[s.hub] ? ' ' + hub[s.hub] : ''; });


    ledger.textContent = '';
    recent.slice(-5).reverse().forEach(function (it) { ledger.appendChild(ledgerLine(it)); });
    }
    yearEl.textContent = Math.max(START, Math.min(Math.floor(cur), END - 1));
    range.value = yearEl.textContent;
    prevYear.disabled = +range.value <= +range.min;
    nextYear.disabled = +range.value >= +range.max;
    if (playing) {
      var text = captionAt(cur);
      if (capEl.textContent !== text) { capEl.textContent = text; }
    }
  }
  function setPlaying(on) {
    playing = on;
    playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    playBtn.querySelector('.lbl').textContent = on ? 'Pause' : (cur >= END ? 'Play the timeline' : 'Resume');
    cancelAnimationFrame(raf);
    capEl.classList.remove('is-hold');
    if (on) { lastTs = 0; holdUntil = 0; seekMilestones(); raf = requestAnimationFrame(tick); }
  }
  function tick(ts) {
    if (!playing) { return; }
    if (!lastTs) { lastTs = ts; }
    var dt = Math.min(0.1, (ts - lastTs) / 1000); lastTs = ts;
    if (ts < holdUntil) { raf = requestAnimationFrame(tick); return; }
    capEl.classList.remove('is-hold');
    var next = cur + dt * YEARS_PER_SECOND * speed;
    while (nextM < MILESTONES.length && MILESTONES[nextM][0] <= next) {
      var m = MILESTONES[nextM++];
      if (m[2] && !reduce) { next = m[0]; holdUntil = ts + HOLD_MS / Math.sqrt(Math.max(1, speed)); capEl.classList.add('is-hold'); break; }
    }
    cur = next;
    if (cur >= END) {
      cur = END; render(true); setPlaying(false); capEl.innerHTML=restCaption;
      if (lit) { lit.classList.remove('is-lit'); lit = null; }
      return;
    }
    render(true);
    raf = requestAnimationFrame(tick);
  }

  playBtn.addEventListener('click', function () {
    if (playing) { setPlaying(false); return; }
    hideTip();
    if (cur >= END) { cur = START; render(false); }
    setPlaying(true);
  });
  function selectYear(year) {
    range.value = year;
    setPlaying(false);
    hideTip();
    if (lit) { lit.classList.remove('is-lit'); lit = null; }
    if (+range.value >= +range.max) { cur = END; capEl.innerHTML = restCaption; }
    else { cur = +range.value + 0.999; capEl.textContent = 'Through ' + range.value + ' · ' + captionAt(cur); }
    render(false);
    playBtn.querySelector('.lbl').textContent = cur >= END ? 'Play the timeline' : 'Resume';
  }
  range.addEventListener('input', function () { selectYear(+range.value); });
  prevYear.addEventListener('click', function () { selectYear(+range.value - 1); });
  nextYear.addEventListener('click', function () { selectYear(+range.value + 1); });
  speedBtn.addEventListener('click', function () {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    speedBtn.textContent = 'Speed ' + SPEED_LABEL[speed]; speedBtn.setAttribute('aria-label', 'Playback speed ' + speed + ' times');
  });
  $('map-all').addEventListener('click', function () {
    selectYear(+range.max);
  });

  /* ---------- zoom for small screens ---------- */
  var stage = svg.closest('.map-stage'), scroller = $('map-scroll'), zoomBtn = $('map-zoom');
  if (zoomBtn && stage && scroller) {
    zoomBtn.addEventListener('click', function () {
      var on = !stage.classList.contains('is-zoomed');
      stage.classList.toggle('is-zoomed', on);
      zoomBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      zoomBtn.textContent = on ? 'Zoom out' : 'Zoom in';
      layout();
      if (on) { scroller.scrollLeft = scroller.scrollWidth * (RICHMOND[0] / 960) - scroller.clientWidth * 0.62; }
      hideTip();
    });
  }

  /* ---------- pointing at a mark ---------- */
  var tipEl = $('map-tip'), hot = null, pinned = false;
  function nearest(ev, reachPx) {
    var r = svg.getBoundingClientRect();
    var x = (ev.clientX - r.left) / scale, y = (ev.clientY - r.top) / scale;
    var best = null, bd = Math.pow(reachPx / scale, 2);
    mapped.forEach(function (it) {
      if (!it.shown) { return; }
      var d = (it.x - x) * (it.x - x) + (it.y - y) * (it.y - y);
      if (d < bd) { bd = d; best = it; }
    });
    return best;
  }
  function hideTip() {
    tipEl.hidden = true; pinned = false; tipEl.classList.remove('is-pinned');
    if (hot) { hot.dot.classList.remove('is-hot'); hot = null; }
  }
  function showTip(it, pin) {
    if (hot && hot !== it) { hot.dot.classList.remove('is-hot'); }
    hot = it; it.dot.classList.add('is-hot');
    var e = it.e;
    tipEl.textContent = '';
    tipEl.appendChild(el('b', { text: e.name }));
    tipEl.appendChild(el('small', { text: G.fmtDate(e.date) + (e.county ? ' \u00b7 ' + e.county : '') + (e.race && e.race !== 'unknown' ? ' \u00b7 ' + e.race : '') }));
    tipEl.appendChild(document.createTextNode(
      it.cat === 'sent' ? e.school
        : it.cat === 'buried' ? (e.outcome || 'Other disposition')
          : e.status === 'Conflicting' ? 'Sources conflict about the body.' : e.status === 'Maybe' ? 'Fate of the body uncertain.' : 'Fate of the body unknown.'));
    if (pin) {
      var b = el('button', { type: 'button', text: 'Open the record' });
      b.addEventListener('click', function () { G.openRecord(e.id); });
      tipEl.appendChild(el('div', null, [b]));
    }
    pinned = !!pin; tipEl.classList.toggle('is-pinned', pinned);
    tipEl.hidden = false;
    var sr = stage.getBoundingClientRect(), r = svg.getBoundingClientRect();
    var px = r.left - sr.left + it.x * scale, py = r.top - sr.top + it.y * scale;
    var w = tipEl.offsetWidth, h = tipEl.offsetHeight;
    var left = Math.max(6, Math.min(sr.width - w - 6, px + 12));
    var top = py - h - 10; if (top < 4) { top = py + 14; }
    tipEl.style.left = left + 'px'; tipEl.style.top = top + 'px';
  }
  svg.addEventListener('pointermove', function (ev) {
    if (ev.pointerType !== 'mouse' || pinned) { return; }
    var it = nearest(ev, 9);
    if (it) { showTip(it, false); svg.style.cursor = 'pointer'; } else { hideTip(); svg.style.cursor = ''; }
  });
  svg.addEventListener('pointerleave', function () { if (!pinned) { hideTip(); } });
  svg.addEventListener('click', function (ev) {
    var it = nearest(ev, 18);
    if (it) { showTip(it, true); ev.stopPropagation(); } else { hideTip(); }
  });
  document.addEventListener('click', function (ev) { if (pinned && !tipEl.contains(ev.target)) { hideTip(); } });
  if (scroller) { scroller.addEventListener('scroll', function () { if (pinned || !tipEl.hidden) { hideTip(); } }, { passive: true }); }

  /* ---------- housekeeping ---------- */
  if ('ResizeObserver' in window) { new ResizeObserver(function () { layout(); }).observe(svg); }
  else { window.addEventListener('resize', layout); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { if (!en[0].isIntersecting && playing) { setPlaying(false); } }, { threshold: 0 }).observe(stage);
  }
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) { setPlaying(false); } });

  range.min = START; range.max = END - 1; range.value = END - 1;
  layout();
  items.forEach(function (it) { it.shown = false; if (it.dot) { it.dot.classList.add('is-hidden'); } if (it.line) { it.line.classList.add('is-hidden'); } });
  render(false);
})();
