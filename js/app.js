/* From the Gallows to the Dissection Table: figures, charts, names, records and press.
   Plain script, no dependencies. Data comes from data/site-data.js (window.GTD_DATA). */
(function () {
  'use strict';

  var DATA = window.GTD_DATA || { executions: [], articles: [], built: '' };
  var E = DATA.executions.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  var A = DATA.articles;
  var byId = {};
  var artsBy = {};
  E.forEach(function (e) { byId[e.id] = e; });
  A.forEach(function (a) { if (a.eid) { (artsBy[a.eid] = artsBy[a.eid] || []).push(a); } });

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var RELEASED = 'Board took custody, later released to family';

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) { return; }
        if (k === 'class') { n.className = v; }
        else if (k === 'text') { n.textContent = v; }
        else { n.setAttribute(k, v === true ? '' : v); }
      });
    }
    (kids || []).forEach(function (k) { if (k) { n.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); } });
    return n;
  }
  function svgEl(tag, attrs) {
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function fmtDate(d, short) {
    var p = String(d).split('-');
    var y = p[0], m = parseInt(p[1], 10), day = parseInt(p[2], 10);
    if (!m) { return y; }
    var mon = short ? MONTHS[m - 1].slice(0, 3) : MONTHS[m - 1];
    return day ? mon + ' ' + day + ', ' + y : mon + ' ' + y;
  }
  function cat(e) { return e.status === 'Yes' ? 'taken' : e.status === 'No' ? 'returned' : 'unknown'; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function count(list, f) { var n = 0; list.forEach(function (x) { if (f(x)) { n++; } }); return n; }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }

  var api = window.GTD = { E: E, A: A, byId: byId, artsBy: artsBy, cat: cat, fmtDate: fmtDate, el: el, svgEl: svgEl };

  /* ---------- figures used in the text ---------- */
  var isB = function (e) { return e.race === 'Black'; };
  var isW = function (e) { return e.race === 'White'; };
  var isY = function (e) { return e.status === 'Yes'; };
  var isN = function (e) { return e.status === 'No'; };
  var known = function (e) { return isY(e) || isN(e); };
  function era(e) {
    if (e.date < '1884-01-28') { return 0; }
    if (e.date < '1908-10-01') { return 1; }
    if (e.date < '1948-07-01') { return 2; }
    return 3;
  }
  var S = {};
  S.n_exec = E.length;
  S.yr_min = E.length ? E[0].year : '';
  S.yr_max = E.length ? E[E.length - 1].year : '';
  S.n_taken = count(E, isY);
  S.n_returned = count(E, isN);
  S.n_unknown = count(E, function (e) { return e.status === 'Unknown'; });
  S.n_known = S.n_taken + S.n_returned;
  S.n_untraced = S.n_exec - S.n_known;
  S.black_taken = count(E, function (e) { return isB(e) && isY(e); });
  S.black_known = count(E, function (e) { return isB(e) && known(e); });
  S.black_total = count(E, isB);
  S.white_taken = count(E, function (e) { return isW(e) && isY(e); });
  S.white_known = count(E, function (e) { return isW(e) && known(e); });
  S.white_total = count(E, isW);
  S.black_pct = pct(S.black_taken, S.black_known);
  S.white_pct = pct(S.white_taken, S.white_known);
  S.rape_total = count(E, function (e) { return e.rape; });
  S.rape_black = count(E, function (e) { return e.rape && isB(e); });
  S.att_total = count(E, function (e) { return /attempt/i.test(e.crime); });
  S.att_black = count(E, function (e) { return /attempt/i.test(e.crime) && isB(e); });
  S.gap_total = count(E, function (e) { return e.date >= '1908-10-01' && e.date < '1912-07-01'; });
  S.gap_unknown = count(E, function (e) { return e.date >= '1908-10-01' && e.date < '1912-07-01' && !known(e); });
  S.n_articles = A.length;
  var papers = {};
  A.forEach(function (a) { papers[a.paper.replace(/\s*\(.*\)\s*/, '').replace(/^The /, '').trim().toLowerCase()] = 1; });
  S.n_papers = Object.keys(papers).length;
  S.n_mapped = count(E, function (e) { return !!e.fips; });
  S.n_unmapped = S.n_exec - S.n_mapped;
  var notEspy = count(E, function (e) { return /not in Espy/i.test(e.change); });
  var WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  S.n_not_espy = notEspy <= 10 ? WORDS[notEspy] : String(notEspy);
  [1, 2].forEach(function (k) {
    var bt = count(E, function (e) { return era(e) === k && isB(e) && isY(e); });
    var bk = count(E, function (e) { return era(e) === k && isB(e) && known(e); });
    S['era' + k + '_black_pct'] = pct(bt, bk);
  });
  if (DATA.built) {
    var bp = DATA.built.split('-');
    S.built = MONTHS[parseInt(bp[1], 10) - 1] + ' ' + parseInt(bp[2], 10) + ', ' + bp[0];
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-stat]'), function (n) {
    var k = n.getAttribute('data-stat');
    if (S[k] !== undefined && S[k] !== '') { n.textContent = S[k]; }
  });
  api.S = S;

  /* ---------- shared chart tooltip ---------- */
  var tip = el('div', { class: 'viz-tip', hidden: true });
  document.body.appendChild(tip);
  function showTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    var w = tip.offsetWidth, h = tip.offsetHeight;
    var left = Math.min(window.innerWidth - w - 8, Math.max(8, x + 12));
    var top = y - h - 12; if (top < 8) { top = y + 16; }
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function hideTip() { tip.hidden = true; }
  function bindTip(node, html) {
    node.addEventListener('pointerenter', function (ev) { showTip(html, ev.clientX, ev.clientY); });
    node.addEventListener('pointermove', function (ev) { showTip(html, ev.clientX, ev.clientY); });
    node.addEventListener('pointerleave', hideTip);
    node.addEventListener('click', function (ev) { showTip(html, ev.clientX, ev.clientY); ev.stopPropagation(); });
  }
  document.addEventListener('click', hideTip);
  window.addEventListener('scroll', hideTip, { passive: true });

  function table(head, rows) {
    var t = el('table');
    t.appendChild(el('thead', null, [el('tr', null, head.map(function (h) { return el('th', { scope: 'col', text: h }); }))]));
    t.appendChild(el('tbody', null, rows.map(function (r) {
      return el('tr', null, r.map(function (c, i) { return el(i ? 'td' : 'th', i ? { text: String(c) } : { scope: 'row', text: String(c) }); }));
    })));
    return t;
  }

  /* A 100% bar: red share taken, blue share returned. */
  function shareRow(label, taken, kn, long) {
    var p = pct(taken, kn);
    var row = el('div', { class: 'hb-row' + (long ? ' long' : '') });
    row.appendChild(el('div', { class: 'hb-label', text: label }));
    var track = el('div', { class: 'hb-track', role: 'img', 'aria-label': label + ': ' + p + ' percent taken, ' + taken + ' of ' + kn + ' documented' });
    if (kn) {
      var a = el('div', { class: 'hb-seg s-taken', style: 'flex:' + Math.max(taken, 0.0001) + ' 1 0' });
      var b = el('div', { class: 'hb-seg s-returned', style: 'flex:' + Math.max(kn - taken, 0.0001) + ' 1 0' });
      bindTip(a, '<b>' + label + '</b>Taken by the Board: ' + taken + ' of ' + kn + ' (' + p + '%)');
      bindTip(b, '<b>' + label + '</b>Buried by family or county: ' + (kn - taken) + ' of ' + kn + ' (' + (100 - p) + '%)');
      if (taken) { track.appendChild(a); }
      if (kn - taken) { track.appendChild(b); }
    } else {
      track.appendChild(el('div', { class: 'hb-seg s-rest', style: 'flex:1' }));
    }
    row.appendChild(track);
    var v = el('p', { class: 'hb-val' });
    v.appendChild(el('b', { text: kn ? p + '% taken' : 'No documented cases' }));
    if (kn) { v.appendChild(document.createTextNode(' \u00b7 ' + taken + ' of ' + kn)); }
    row.appendChild(v);
    return row;
  }
  function shareLegend() {
    return el('div', { class: 'legend' }, [
      el('span', null, [el('i', { class: 'key key-taken' }), 'Taken by the Board']),
      el('span', null, [el('i', { class: 'key key-returned' }), 'Buried by family or county'])
    ]);
  }

  /* ---------- chart: race ---------- */
  (function () {
    var box = $('chart-race'); if (!box) { return; }
    box.appendChild(shareLegend());
    var wrap = el('div', { class: 'hb' });
    wrap.appendChild(shareRow('Black', S.black_taken, S.black_known));
    wrap.appendChild(shareRow('White', S.white_taken, S.white_known));
    box.appendChild(wrap);
    $('table-race').appendChild(table(['Race', 'Executed', 'Taken', 'Buried by family or county', 'Not traced', '% taken of documented'], [
      ['Black', S.black_total, S.black_taken, S.black_known - S.black_taken, S.black_total - S.black_known, S.black_pct + '%'],
      ['White', S.white_total, S.white_taken, S.white_known - S.white_taken, S.white_total - S.white_known, S.white_pct + '%']
    ]));
  })();

  /* ---------- chart: legal era ---------- */
  (function () {
    var box = $('chart-era'); if (!box) { return; }
    var eras = [
      [1, '1884 to October 1908', 'The Board may take any executed body. Families have no claim.'],
      [2, 'October 1908 to June 1948', 'Families may claim a body at their own cost. Otherwise it goes to the Board.'],
      [3, 'July 1948 to 1962', 'The Board is abolished. The Health Commissioner holds its powers.']
    ];
    box.appendChild(shareLegend());
    var rows = [];
    eras.forEach(function (d) {
      var g = el('div', { class: 'hb-group' }, [d[1], el('small', { text: d[2] })]);
      box.appendChild(g);
      var wrap = el('div', { class: 'hb' });
      [['Black', isB], ['White', isW]].forEach(function (r) {
        var t = count(E, function (e) { return era(e) === d[0] && r[1](e) && isY(e); });
        var k = count(E, function (e) { return era(e) === d[0] && r[1](e) && known(e); });
        var all = count(E, function (e) { return era(e) === d[0] && r[1](e); });
        wrap.appendChild(shareRow(r[0], t, k));
        rows.push([d[1] + ', ' + r[0], all, t, k - t, all - k, k ? pct(t, k) + '%' : '\u2013']);
      });
      box.appendChild(wrap);
    });
    $('table-era').appendChild(table(['Period and race', 'Executed', 'Taken', 'Buried by family or county', 'Not traced', '% taken of documented'], rows));
  })();

  /* ---------- chart: charge ---------- */
  (function () {
    var box = $('chart-charge'); if (!box) { return; }
    box.appendChild(shareLegend());
    var wrap = el('div', { class: 'hb' });
    var rows = [];
    [['Rape or attempted rape', function (e) { return e.rape; }], ['All other charges', function (e) { return !e.rape; }]].forEach(function (r) {
      var t = count(E, function (e) { return isB(e) && r[1](e) && isY(e); });
      var k = count(E, function (e) { return isB(e) && r[1](e) && known(e); });
      var all = count(E, function (e) { return isB(e) && r[1](e); });
      wrap.appendChild(shareRow(r[0], t, k, true));
      rows.push([r[0], all, t, k - t, all - k, pct(t, k) + '%']);
    });
    box.appendChild(wrap);
    $('table-charge').appendChild(table(['Charge (Black people executed)', 'Executed', 'Taken', 'Buried by family or county', 'Not traced', '% taken of documented'], rows));
  })();

  /* ---------- chart: destinations ---------- */
  (function () {
    var box = $('chart-dest'); if (!box) { return; }
    var names = { board: 'The Board; no school named', uva: 'University of Virginia', ucm: 'University College of Medicine', mcv: 'Medical College of Virginia', college: 'A medical college, not named' };
    var c = {};
    E.forEach(function (e) { if (isY(e)) { var k = e.dest || 'board'; c[k] = (c[k] || 0) + 1; } });
    var keys = Object.keys(c).sort(function (a, b) { return c[b] - c[a]; });
    var max = keys.length ? c[keys[0]] : 1;
    var wrap = el('div', { class: 'hb' });
    keys.forEach(function (k) {
      var row = el('div', { class: 'hb-row long' });
      row.appendChild(el('div', { class: 'hb-label', text: names[k] || k }));
      var track = el('div', { class: 'hb-track', role: 'img', 'aria-label': (names[k] || k) + ': ' + c[k] });
      var seg = el('div', { class: 'hb-seg s-taken', style: 'flex:0 0 ' + (100 * c[k] / max) + '%' });
      bindTip(seg, '<b>' + (names[k] || k) + '</b>' + plural(c[k], 'body').replace('bodys', 'bodies'));
      track.appendChild(seg);
      row.appendChild(track);
      row.appendChild(el('p', { class: 'hb-val' }, [el('b', { text: String(c[k]) })]));
      wrap.appendChild(row);
    });
    box.appendChild(wrap);
    $('table-dest').appendChild(table(['Destination', 'Bodies'], keys.map(function (k) { return [names[k] || k, c[k]]; })));
  })();

  /* ---------- chart: five-year periods ---------- */
  (function () {
    var box = $('chart-time'); if (!box || !E.length) { return; }
    var y0 = Math.floor(S.yr_min / 5) * 5, y1 = S.yr_max;
    var bins = [];
    for (var y = y0; y <= y1; y += 5) { bins.push({ y: y, taken: 0, returned: 0, unknown: 0 }); }
    E.forEach(function (e) { var b = bins[Math.floor((e.year - y0) / 5)]; if (b) { b[cat(e)]++; } });
    var max = 0; bins.forEach(function (b) { max = Math.max(max, b.taken + b.returned + b.unknown); });
    var top = Math.ceil(max / 10) * 10;

    $('legend-time').appendChild(el('span', null, [el('i', { class: 'key key-taken' }), 'Taken by the Board']));
    $('legend-time').appendChild(el('span', null, [el('i', { class: 'key key-returned' }), 'Buried by family or county']));
    $('legend-time').appendChild(el('span', null, [el('i', { class: 'key key-unknown' }), 'Not traced or uncertain']));

    function draw() {
      box.textContent = '';
      var W = Math.max(300, box.clientWidth), narrow = W < 520;
      var H = narrow ? 250 : 300, L = 30, R = 6, T = 26, B = 28;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Stacked bars of executions in each five-year period by what happened to the body. The table below gives the numbers.' });
      var pw = (W - L - R) / bins.length, bw = Math.min(pw - 4, 38);
      var ys = function (v) { return T + (H - T - B) * (1 - v / top); };
      for (var g = 0; g <= top; g += 10) {
        svg.appendChild(svgEl('line', { class: 'ax', x1: L, x2: W - R, y1: ys(g), y2: ys(g) }));
        var t = svgEl('text', { x: L - 6, y: ys(g) + 3.5, 'text-anchor': 'end' }); t.textContent = g; svg.appendChild(t);
      }
      [[1884.07, '1884 act'], [1908.79, '1908'], [1948.5, '1948']].forEach(function (m) {
        var x = L + (m[0] - y0) / 5 * pw;
        if (x < L || x > W - R) { return; }
        svg.appendChild(svgEl('line', { class: 'mark', x1: x, x2: x, y1: T - 6, y2: H - B }));
        var mt = svgEl('text', { class: 'mark-t', x: x + 3, y: T - 10 }); mt.textContent = m[1]; svg.appendChild(mt);
      });
      bins.forEach(function (b, i) {
        var x = L + i * pw + (pw - bw) / 2, yy = H - B;
        [['taken', 'b-taken'], ['returned', 'b-returned'], ['unknown', 'b-unknown']].forEach(function (s) {
          var v = b[s[0]]; if (!v) { return; }
          var h = (H - T - B) * v / top;
          var inset = s[0] === 'unknown' ? 0.6 : 0;
          svg.appendChild(svgEl('rect', { class: s[1], x: x + inset, y: yy - h + 1 + inset, width: bw - 2 * inset, height: Math.max(1, h - 2 - 2 * inset), rx: 1.5 }));
          yy -= h;
        });
        if (!narrow || i % 2 === 0) {
          var lt = svgEl('text', { x: x + bw / 2, y: H - B + 15, 'text-anchor': 'middle' });
          lt.textContent = narrow ? "'" + String(b.y).slice(2) : b.y; svg.appendChild(lt);
        }
        var hit = svgEl('rect', { class: 'hit', x: L + i * pw, y: T, width: pw, height: H - T - B });
        var end = Math.min(b.y + 4, y1);
        bindTip(hit, '<b>' + b.y + '\u2013' + end + '</b>Taken: ' + b.taken + '<br>Buried by family or county: ' + b.returned + '<br>Not traced or uncertain: ' + b.unknown);
        svg.appendChild(hit);
      });
      box.appendChild(svg);
    }
    draw();
    var last = box.clientWidth;
    window.addEventListener('resize', function () { if (Math.abs(box.clientWidth - last) > 20) { last = box.clientWidth; draw(); } });
    $('table-time').appendChild(table(['Years', 'Taken', 'Buried by family or county', 'Not traced or uncertain', 'Total'], bins.map(function (b) {
      return [b.y + '\u2013' + Math.min(b.y + 4, y1), b.taken, b.returned, b.unknown, b.taken + b.returned + b.unknown];
    })));
  })();

  /* ---------- the names ---------- */
  var takenList = E.filter(isY);
  (function () {
    var wall = $('namewall'); if (!wall) { return; }
    var dec = null;
    takenList.forEach(function (e) {
      var d = Math.floor(e.year / 10) * 10;
      if (d !== dec) { dec = d; wall.appendChild(el('li', { class: 'decade', text: d + 's' })); }
      var b = el('button', { type: 'button', 'data-record': e.id, 'data-list': 'taken' }, [
        el('span', { class: 'yr', text: String(e.year) }),
        el('span', { class: e.outcome === RELEASED ? 'rel' : null, text: e.name })
      ]);
      wall.appendChild(el('li', null, [b]));
    });
  })();

  /* ---------- record dialog ---------- */
  var dlg = $('record'), recBody = $('rec-body');
  var curList = E, curIdx = -1;
  function statusWord(e) {
    if (e.status === 'Yes') { return e.outcome === RELEASED ? 'Taken, released' : 'Taken'; }
    if (e.status === 'No') { return 'Buried'; }
    if (e.status === 'Conflicting') { return 'Sources conflict'; }
    if (e.status === 'Maybe') { return 'Uncertain'; }
    return 'Not traced';
  }
  function archiveLabel(a) {
    if (/loc\.gov/.test(a.url)) { return 'Page image at the Library of Congress'; }
    if (/virginiachronicle/.test(a.url)) { return 'Page at Virginia Chronicle'; }
    if (/newspapers\.com/.test(a.url)) { return 'Page at Newspapers.com (subscription)'; }
    return 'Source page';
  }
  function withThe(school) {
    if (/^Medical college \(unspecified\)/i.test(school)) { return 'a medical college, not named'; }
    return (/^(Medical College|University|State)/.test(school) ? 'the ' : '') + school;
  }
  function cleanNote(s) { return String(s || '').replace(/\s*#\d+\.?/g, '').replace(/\s+/g, ' ').trim(); }
  function articleCard(a, showRecord) {
    var card = el('div', { class: 'art' });
    var topic = a.topic && a.topic.indexOf(': ') > 0 ? a.topic.slice(a.topic.indexOf(': ') + 2) : '';
    card.appendChild(el('p', { class: 'art-head', text: a.paper }));
    var meta = fmtDate(a.date) + (a.page ? ', page ' + a.page : '') + ' \u00b7 ' + a.type;
    var m = el('p', { class: 'art-meta', text: meta });
    if (a.by === 'Muse' && a.text && !/^\[Note/.test(a.text)) { m.appendChild(el('span', { class: 'badge', text: 'AI transcription, unchecked' })); }
    card.appendChild(m);
    if (topic && !/^\[/.test(topic)) { card.appendChild(el('p', { class: 'art-note', text: 'Headline: ' + topic })); }
    if (a.withheld) {
      card.appendChild(el('p', { class: 'art-note', text: 'Published in 1929 or later, so the text is not reproduced here.' + (a.notes ? ' Summary: ' + cleanNote(a.notes) : '') }));
    } else if (/^\[Note in original sheet/.test(a.text)) {
      card.appendChild(el('p', { class: 'art-note', text: 'Researcher\u2019s note: ' + a.text.replace(/^\[[^\]]*\]\s*/, '') }));
    } else if (a.text && !/^\[illegible\]/.test(a.text)) {
      card.appendChild(el('p', { class: 'art-text', text: a.text }));
      if (a.notes && a.by === 'Claude') { card.appendChild(el('p', { class: 'art-note', text: cleanNote(a.notes) })); }
    } else if (a.notes) {
      card.appendChild(el('p', { class: 'art-note', text: cleanNote(a.notes) }));
    }
    if (a.clip) {
      var d = el('details', null, [el('summary', { text: 'Show the clipping' })]);
      d.addEventListener('toggle', function () {
        if (d.open && !d.querySelector('img')) { d.appendChild(el('img', { src: a.clip, alt: 'Clipping from ' + a.paper + ', ' + fmtDate(a.date) + '. The transcription is above.' })); }
      });
      card.appendChild(d);
    }
    var links = el('div', { class: 'art-links' });
    if (a.url) { links.appendChild(el('a', { class: 'link-btn', href: a.url, rel: 'noopener', target: '_blank', text: archiveLabel(a) })); }
    if (showRecord && a.eid && byId[a.eid]) { links.appendChild(el('button', { type: 'button', class: 'link-btn', 'data-record': a.eid, text: 'Record for ' + byId[a.eid].name })); }
    if (links.childNodes.length) { card.appendChild(links); }
    return card;
  }
  function dlRow(dl, label, value) {
    if (!value) { return; }
    var dd = el('dd');
    if (/^https?:\/\//.test(value)) { dd.appendChild(el('a', { href: value, rel: 'noopener', target: '_blank', text: label === 'Death certificate' ? 'Image at Ancestry (library subscription needed)' : value })); }
    else { dd.textContent = value; }
    dl.appendChild(el('div', null, [el('dt', { text: label }), dd]));
  }
  function renderRecord(e) {
    recBody.textContent = '';
    var c = cat(e);
    var place = e.county ? (e.date >= '1908-10-13' && e.method === 'Electrocution' ? 'Tried in ' + e.county + '; executed at the penitentiary, Richmond' : e.county) : 'County not recorded';
    recBody.appendChild(el('p', { class: 'rec-kicker', text: 'Executed ' + fmtDate(e.date) + (e.method ? ' \u00b7 ' + e.method : '') }));
    recBody.appendChild(el('h2', { id: 'rec-name', text: e.name }));
    var facts = [];
    var who = [e.race && e.race !== 'unknown' ? e.race : '', e.sex ? e.sex.toLowerCase() : ''].filter(Boolean).join(' ');
    if (who) { facts.push(who.charAt(0).toUpperCase() + who.slice(1) + (e.age ? ', age ' + e.age : '')); }
    else if (e.age) { facts.push('Age ' + e.age); }
    facts.push(place);
    if (e.crime) { facts.push('Convicted of ' + e.crime.toLowerCase().replace(/\s*-\s*/g, ' and ')); }
    recBody.appendChild(el('p', { class: 'rec-facts', text: facts.join(' \u00b7 ') }));

    var st = el('div', { class: 'rec-status' });
    if (c === 'taken') {
      st.appendChild(el('span', { class: 'stamp', text: 'State Anatomical Board' }));
      var line = e.outcome === RELEASED ? 'The Board took custody of the body and later released it to the family.'
        : 'The body was delivered to ' + (e.dest && e.dest !== 'board' ? withThe(e.school) : 'the State Anatomical Board') + '.';
      st.appendChild(el('p', { text: line }));
    } else if (c === 'returned') {
      st.appendChild(el('span', { class: 'rec-label returned', text: 'Not taken' }));
      st.appendChild(el('p', { text: e.outcome === 'Board waived its claim' ? 'The Board waived its claim and the family buried the body.' : e.outcome === 'Authorities refused to give the body to the Board' ? 'Local authorities refused to give the body to the Board.' : e.outcome === 'Buried by the county' ? 'The body was buried by the county.' : 'The body was buried by family or friends, or the record names a cemetery or undertaker.' }));
    } else {
      st.appendChild(el('span', { class: 'rec-label unknown', text: statusWord(e) }));
      st.appendChild(el('p', { text: e.status === 'Conflicting' ? 'The sources disagree about what happened to the body.' : e.status === 'Maybe' ? 'The record is suggestive but not conclusive.' : 'No source has yet been found that says what happened to the body.' }));
    }
    recBody.appendChild(st);

    var dl = el('dl', { class: 'rec-dl' });
    dlRow(dl, 'What the sources say about the body', e.body);
    dlRow(dl, 'The family', e.family);
    dlRow(dl, 'The Board', e.board);
    dlRow(dl, 'Evidence', e.basis && e.basis !== 'None' ? e.basis : '');
    dlRow(dl, 'Death certificate', e.dc);
    dlRow(dl, 'Research notes', e.notes);
    dlRow(dl, 'Notes from the original research sheet', e.orig);
    if (dl.childNodes.length) { recBody.appendChild(dl); }

    var arts = (artsBy[e.id] || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    recBody.appendChild(el('h3', { text: arts.length ? 'Newspaper articles (' + arts.length + ')' : 'No newspaper articles attached yet' }));
    arts.forEach(function (a) { recBody.appendChild(articleCard(a, false)); });
  }
  function setHash(id) {
    try { history.replaceState(null, '', id ? '#r-' + id : location.pathname + location.search); } catch (err) { /* sandboxed frames may refuse */ }
  }
  function openRecord(id, list) {
    var e = byId[id]; if (!e || !dlg) { return; }
    curList = list && list.indexOf(e) >= 0 ? list : E;
    curIdx = curList.indexOf(e);
    renderRecord(e);
    $('rec-pos').textContent = (curIdx + 1) + ' of ' + curList.length + (curList === E ? '' : ' in this list');
    $('rec-prev').disabled = curIdx <= 0;
    $('rec-next').disabled = curIdx >= curList.length - 1;
    if (!dlg.open) { if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute('open', ''); } }
    recBody.scrollTop = 0;
    recBody.focus();
    setHash(id);
  }
  api.openRecord = openRecord;
  if (dlg) {
    $('rec-close').addEventListener('click', function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); });
    $('rec-prev').addEventListener('click', function () { if (curIdx > 0) { openRecord(curList[curIdx - 1].id, curList); } });
    $('rec-next').addEventListener('click', function () { if (curIdx < curList.length - 1) { openRecord(curList[curIdx + 1].id, curList); } });
    dlg.addEventListener('close', function () { setHash(''); });
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) { dlg.close(); } });
    dlg.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { $('rec-prev').click(); }
      if (ev.key === 'ArrowRight') { $('rec-next').click(); }
    });
  }

  /* ---------- records explorer ---------- */
  var PAGE = 25, page = 0, filtered = E;
  var q = $('q'), fStatus = $('f-status'), fRace = $('f-race'), fEra = $('f-era'), fCharge = $('f-charge'), fArt = $('f-articles');
  function hay(e) { return (e.name + ' ' + e.sort + ' ' + e.county + ' ' + e.crime + ' ' + e.year + ' ' + e.school).toLowerCase(); }
  function applyFilters() {
    var terms = (q.value || '').toLowerCase().split(/\s+/).filter(Boolean);
    var st = fStatus.value, race = fRace.value, er = fEra.value.split('-'), ch = fCharge.value, art = fArt.checked;
    filtered = E.filter(function (e) {
      if (st === 'Other' ? !(e.status === 'Maybe' || e.status === 'Conflicting') : (st && e.status !== st)) { return false; }
      if (race === 'other' ? (e.race === 'Black' || e.race === 'White') : (race && e.race !== race)) { return false; }
      if (er.length === 2 && (e.year < +er[0] || e.year > +er[1])) { return false; }
      if (ch === 'rape' && !e.rape) { return false; }
      if (ch === 'other' && e.rape) { return false; }
      if (art && !e.n) { return false; }
      if (terms.length) { var h = hay(e); for (var i = 0; i < terms.length; i++) { if (h.indexOf(terms[i]) < 0) { return false; } } }
      return true;
    });
    page = 0;
    renderResults();
  }
  function renderResults() {
    var list = $('results'), pager = $('pager');
    if (!list) { return; }
    list.textContent = '';
    var t = count(filtered, isY);
    $('result-count').textContent = filtered.length === E.length
      ? 'All ' + E.length + ' records, oldest first.'
      : plural(filtered.length, 'record') + ' match' + (filtered.length === 1 ? 'es' : '') + '. ' + t + ' taken by the Board.';
    if (!filtered.length) { list.appendChild(el('li', { class: 'empty', text: 'No records match. Clear a filter or try a shorter search.' })); }
    filtered.slice(page * PAGE, page * PAGE + PAGE).forEach(function (e) {
      var c = cat(e);
      var b = el('button', { type: 'button', class: 'res', 'data-record': e.id, 'data-list': 'filtered' }, [
        el('span', { class: 'res-date', text: fmtDate(e.date, true) }),
        el('span', { class: 'res-name', text: e.name }),
        el('span', { class: 'res-meta', text: [e.county, e.race && e.race !== 'unknown' ? e.race : '', e.crime].filter(Boolean).join(' \u00b7 ') }),
        el('span', { class: 'res-side' }, [
          el('span', { class: 'st st-' + c, text: statusWord(e) }),
          e.n ? el('span', { class: 'res-n', text: plural(e.n, 'article') }) : null
        ])
      ]);
      list.appendChild(el('li', null, [b]));
    });
    pager.textContent = '';
    var pages = Math.ceil(filtered.length / PAGE);
    if (pages > 1) {
      var prev = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Earlier', disabled: page === 0 });
      var next = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Later', disabled: page >= pages - 1 });
      prev.addEventListener('click', function () { page--; renderResults(); $('records').scrollIntoView(); });
      next.addEventListener('click', function () { page++; renderResults(); $('records').scrollIntoView(); });
      pager.appendChild(prev);
      pager.appendChild(el('span', { text: 'Page ' + (page + 1) + ' of ' + pages }));
      pager.appendChild(next);
    }
  }
  if (q) {
    [q, fStatus, fRace, fEra, fCharge, fArt].forEach(function (n) { n.addEventListener('input', applyFilters); n.addEventListener('change', applyFilters); });
    $('filters').addEventListener('submit', function (ev) { ev.preventDefault(); });
    $('filters').addEventListener('reset', function () { setTimeout(applyFilters, 0); });
    renderResults();
  }

  /* ---------- press ---------- */
  (function () {
    var list = $('presslist'); if (!list) { return; }
    var groups = {
      law: function (a) { return a.type === 'Editorial / law and policy' || a.type === 'Editorial or comment on this case'; },
      other: function (a) { return a.type === 'Other body (not an execution)'; },
      lynching: function (a) { return a.type === 'Lynching victim (not a legal execution)'; }
    };
    function draw(kind) {
      list.textContent = '';
      A.filter(groups[kind]).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (a) {
        var li = el('li');
        var topic = a.topic && a.topic.indexOf(': ') > 0 ? a.topic.slice(a.topic.indexOf(': ') + 2) : '';
        var meta = el('p', { class: 'pr-meta', text: fmtDate(a.date) + ' \u00b7 ' + a.paper + (a.page ? ', p. ' + a.page : '') });
        if (a.by === 'Muse' && a.text && !a.withheld && !/^\[/.test(a.text)) { meta.appendChild(el('span', { class: 'badge', text: 'AI transcription, unchecked' })); }
        li.appendChild(meta);
        if (topic && !/^\[/.test(topic)) { li.appendChild(el('p', { class: 'pr-head', text: topic })); }
        if (a.withheld) { li.appendChild(el('p', { class: 'pr-note', text: (a.notes ? cleanNote(a.notes) + ' ' : '') + '(Published in 1929 or later; text not reproduced.)' })); }
        else if (/^\[Note in original sheet/.test(a.text)) { li.appendChild(el('p', { class: 'pr-note', text: a.text.replace(/^\[[^\]]*\]\s*/, '') })); }
        else {
          if (a.text) { li.appendChild(el('p', { class: 'pr-text', text: a.text })); }
          if (a.notes && a.by === 'Claude') { li.appendChild(el('p', { class: 'pr-note', text: cleanNote(a.notes) })); }
        }
        var links = el('div', { class: 'pr-links' });
        if (a.url) { links.appendChild(el('a', { class: 'link-btn', href: a.url, rel: 'noopener', target: '_blank', text: archiveLabel(a) })); }
        if (a.eid && byId[a.eid]) { links.appendChild(el('button', { type: 'button', class: 'link-btn', 'data-record': a.eid, text: 'Record for ' + byId[a.eid].name })); }
        if (links.childNodes.length) { li.appendChild(links); }
        list.appendChild(li);
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-press]'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(document.querySelectorAll('[data-press]'), function (x) { x.classList.toggle('is-on', x === b); });
        draw(b.getAttribute('data-press'));
      });
    });
    draw('law');
  })();

  /* ---------- timeline filter ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-tl]'), function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-tl');
      Array.prototype.forEach.call(document.querySelectorAll('[data-tl]'), function (x) { x.classList.toggle('is-on', x === b); });
      Array.prototype.forEach.call(document.querySelectorAll('.tl-item'), function (li) { li.hidden = !(k === 'all' || li.getAttribute('data-kind') === k); });
    });
  });

  /* ---------- open a record from anywhere on the page ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-record]') : null;
    if (!b) { return; }
    var which = b.getAttribute('data-list');
    openRecord(b.getAttribute('data-record'), which === 'taken' ? takenList : which === 'filtered' ? filtered : E);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-record]'), function (b) {
    if (!byId[b.getAttribute('data-record')]) { b.hidden = true; }
  });
  function fromHash() {
    var m = /^#r-(.+)$/.exec(location.hash || '');
    if (m && byId[m[1]]) { openRecord(m[1], E); }
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  /* ---------- section marker in the top bar ---------- */
  (function () {
    if (!('IntersectionObserver' in window)) { return; }
    var links = {};
    Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        Object.keys(links).forEach(function (k) { links[k].classList.toggle('is-here', k === en.target.id); });
        var a = links[en.target.id];
        if (a && a.parentNode.scrollWidth > a.parentNode.clientWidth) { a.parentNode.scrollLeft = a.offsetLeft - a.parentNode.offsetLeft - 24; }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (k) { var s = $(k); if (s) { io.observe(s); } });
  })();

  /* ---------- Markdown export of the page gets every record, not just this page of results ---------- */
  window.addEventListener('claude:export', function (ev) {
    try {
      ev.detail.setRows('#results', E.map(function (e) {
        return { Date: e.date, Name: e.name, 'County or city': e.county, Race: e.race, Charge: e.crime, Body: statusWord(e), Destination: e.school, 'What the sources say': e.body };
      }));
    } catch (err) { /* not in that viewer */ }
  });
})();
