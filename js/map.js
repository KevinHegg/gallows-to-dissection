/* The animated map. Needs window.GTD (from app.js) and window.GTD_MAP (from data/va-map.js). */
(function () {
  'use strict';

  var G = window.GTD, M = window.GTD_MAP;
  var svg = document.getElementById('map-svg');
  if (!G || !M || !svg) { return; }
  var $ = function (id) { return document.getElementById(id); };
  var sv = G.svgEl, el = G.el;

  var START = 1880, END = Math.max(1963, (G.S.yr_max || 1962) + 1);
  var YEARS_PER_SECOND = 2.2;
  var MILESTONES = [
    [1880.0, 'Before the act, the colleges buy from grave robbers and bargain with condemned men for their bodies.'],
    [1884.07, 'January 1884. The anatomy act gives the Board the bodies of the executed. A family has no claim.'],
    [1894.04, 'January 1894. Attempted rape becomes a capital crime.'],
    [1895.31, 'April 1895. Morris Hopkins\u2019s father drives to Richmond with a wagon and is turned away.'],
    [1896.5, 'July 1896. John Mitchell Jr. takes Solomon Marable\u2019s body back from the dissecting room.'],
    [1898.2, 'The hangings go on in jail yards across the state. The Board collects at more than half of those of Black men.'],
    [1908.78, 'October 1908. Executions move to the electric chair in Richmond. Families may claim a body at their own cost. Newspapers may no longer describe what happens.'],
    [1912.45, 'June 1912. Death certificates begin, and with them a line that reads: Anatomical Board.'],
    [1930.0, 'Year after year the certificates name the Board as undertaker.'],
    [1948.5, 'July 1948. The Board is abolished. Its powers pass to the State Health Commissioner.'],
    [1962.17, 'March 1962. The last execution in the record.']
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
    { xy: UVA, label: 'Charlottesville', sub: 'University of Virginia', anchor: 'end', dx: -7, dy: -7 },
    { xy: RICHMOND, label: 'Richmond', sub: 'two medical colleges; the penitentiary', anchor: 'start', dx: 8, dy: -8 }
  ];
  schoolMarks.forEach(function (s) {
    s.rect = sv('rect', { class: 'm-school' });
    s.text = sv('text', { class: 'm-label', 'text-anchor': s.anchor });
    s.text.textContent = s.label;
    gSchools.appendChild(s.rect); gSchools.appendChild(s.text);
  });

  /* ---------- one mark per execution ---------- */
  function when(e) {
    var p = e.date.split('-');
    return (+p[0]) + (Math.max(1, +p[1] || 1) - 1) / 12 + (Math.max(1, +p[2] || 1) - 1) / 366;
  }
  var items = G.E.map(function (e) { return { e: e, t: when(e), cat: G.cat(e), shown: false }; });
  var perCounty = {};
  items.forEach(function (it) {
    var c = centroid[it.e.fips];
    if (!c) { return; }
    var arr = perCounty[it.e.fips] = perCounty[it.e.fips] || [];
    it.k = arr.length; arr.push(it);
    it.cx = c[0]; it.cy = c[1];
    it.dot = sv('circle', { class: 'm-dot c-' + it.cat });
    gDots.appendChild(it.dot);
    var to = it.cat === 'taken' ? SCHOOL_AT[it.e.dest] : null;
    if (to) { it.to = to; it.line = sv('path', { class: 'm-line' }); gLines.appendChild(it.line); }
  });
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
      var n = perCounty[it.e.fips].length;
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
  var cur = END, playing = false, speed = 1, raf = 0, lastTs = 0;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var yearEl = $('map-year'), capEl = $('map-caption'), range = $('map-range'), playBtn = $('map-play');
  var restCaption = capEl ? capEl.innerHTML : '';
  var tally = { taken: $('tally-taken'), returned: $('tally-returned'), unknown: $('tally-unknown') };
  var ledger = $('map-ledger');
  var lit = null;

  function ledgerLine(it) {
    var e = it.e;
    var what = it.cat === 'taken'
      ? (e.dest === 'uva' ? 'taken to the University of Virginia' : e.dest === 'mcv' ? 'taken to the Medical College of Virginia' : e.dest === 'ucm' ? 'taken to the University College of Medicine' : e.dest === 'college' ? 'taken to a medical college' : 'taken by the Board')
      : it.cat === 'returned' ? 'buried by family or county' : 'not traced';
    return el('li', null, [
      el('i', { class: 'dot dot-' + it.cat }),
      el('time', { text: G.fmtDate(e.date, true).replace(/ \d+,/, '') }),
      el('span', null, [el('b', { text: e.name }), (e.county ? ', ' + e.county : '') + ': ' + what])
    ]);
  }
  function pulse(it) {
    if (reduce || !it.dot) { return; }
    var ring = sv('circle', { class: 'm-ring c-' + it.cat, cx: it.x.toFixed(1), cy: it.y.toFixed(1), r: rUnits.toFixed(2) });
    ring.style.transformOrigin = it.x.toFixed(1) + 'px ' + it.y.toFixed(1) + 'px';
    gFx.appendChild(ring);
    setTimeout(function () { if (ring.parentNode) { ring.parentNode.removeChild(ring); } }, 1150);
    if (it.line) {
      var len = it.line.getTotalLength ? it.line.getTotalLength() : 200;
      it.line.classList.add('is-live');
      it.line.style.strokeDasharray = len + ' ' + len;
      it.line.style.strokeDashoffset = len;
      it.line.getBoundingClientRect();
      it.line.style.transition = 'stroke-dashoffset ' + (900 / Math.sqrt(speed)) + 'ms ease-out';
      it.line.style.strokeDashoffset = '0';
      setTimeout(function () {
        it.line.classList.remove('is-live');
        it.line.style.transition = ''; it.line.style.strokeDasharray = ''; it.line.style.strokeDashoffset = '';
      }, 1500 / Math.sqrt(speed));
    }
    var p = countyPath[it.e.fips];
    if (p) { if (lit && lit !== p) { lit.classList.remove('is-lit'); } p.classList.add('is-lit'); lit = p; }
  }
  function render(animate) {
    var c = { taken: 0, returned: 0, unknown: 0 }, recent = [];
    items.forEach(function (it) {
      var vis = it.t <= cur;
      if (vis) { c[it.cat]++; recent.push(it); }
      if (vis !== it.shown) {
        it.shown = vis;
        if (it.dot) { it.dot.classList.toggle('is-hidden', !vis); }
        if (it.line) { it.line.classList.toggle('is-hidden', !vis); }
        if (vis && animate) { pulse(it); }
      }
    });
    tally.taken.textContent = c.taken; tally.returned.textContent = c.returned; tally.unknown.textContent = c.unknown;
    yearEl.textContent = Math.min(Math.floor(cur), END - 1);
    if (document.activeElement !== range) { range.value = Math.min(Math.floor(cur), +range.max); }
    ledger.textContent = '';
    recent.slice(-5).reverse().forEach(function (it) { ledger.appendChild(ledgerLine(it)); });
    if (playing) {
      var text = '';
      MILESTONES.forEach(function (m) { if (m[0] <= cur) { text = m[1]; } });
      if (capEl.textContent !== text) { capEl.textContent = text; }
    }
  }
  function setPlaying(on) {
    playing = on;
    playBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    playBtn.querySelector('.lbl').textContent = on ? 'Pause' : (cur >= END ? 'Play the timeline' : 'Resume');
    cancelAnimationFrame(raf);
    if (on) { lastTs = 0; raf = requestAnimationFrame(tick); }
  }
  function tick(ts) {
    if (!playing) { return; }
    if (!lastTs) { lastTs = ts; }
    var dt = Math.min(0.1, (ts - lastTs) / 1000); lastTs = ts;
    cur += dt * YEARS_PER_SECOND * speed;
    if (cur >= END) {
      cur = END; render(true); setPlaying(false);
      if (lit) { lit.classList.remove('is-lit'); lit = null; }
      return;
    }
    render(true);
    raf = requestAnimationFrame(tick);
  }

  playBtn.addEventListener('click', function () {
    if (playing) { setPlaying(false); return; }
    if (cur >= END) { cur = START - 0.4; render(false); }
    setPlaying(true);
  });
  range.addEventListener('input', function () {
    setPlaying(false);
    cur = +range.value + 0.999;
    var text = '';
    MILESTONES.forEach(function (m) { if (m[0] <= cur) { text = m[1]; } });
    capEl.textContent = +range.value >= +range.max ? '' : text;
    if (+range.value >= +range.max) { cur = END; capEl.innerHTML = restCaption; }
    render(false);
    playBtn.querySelector('.lbl').textContent = cur >= END ? 'Play the timeline' : 'Resume';
  });
  $('map-speed').addEventListener('click', function () {
    speed = speed === 1 ? 2 : speed === 2 ? 4 : 1;
    this.textContent = 'Speed ' + speed + '\u00d7';
  });
  $('map-all').addEventListener('click', function () {
    setPlaying(false); cur = END; capEl.innerHTML = restCaption; render(false);
    playBtn.querySelector('.lbl').textContent = 'Play the timeline';
    if (lit) { lit.classList.remove('is-lit'); lit = null; }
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
    tipEl.appendChild(el('small', { text: G.fmtDate(e.date) + (e.county ? ' \u00b7 ' + e.county : '') }));
    tipEl.appendChild(document.createTextNode(
      it.cat === 'taken' ? 'Body taken' + (e.dest && e.dest !== 'board' && e.dest !== 'college' ? ': ' + e.school.replace(/\s*\(.*$/, '') : ' by the Board') + '.'
        : it.cat === 'returned' ? 'Buried by family, friends or the county.'
          : e.status === 'Conflicting' ? 'Sources conflict.' : e.status === 'Maybe' ? 'Uncertain.' : 'Not yet traced.'));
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
