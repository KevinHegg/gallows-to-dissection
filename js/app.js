/* From the Gallows to the Dissection Table: figures, charts, names, records and press.
   Plain script, no dependencies. Data comes from data/site-data.js (window.GTD_DATA)
   and data/certificates.js (window.GTD_CERTS). */
(function () {
  'use strict';

  /* The map, the charts and the headline figures stop at the end of this year:
     the Board was abolished on July 1, 1948, and the last death certificate that
     names a medical school is dated October 1948. The records list keeps every year. */
  var CUTOFF_YEAR = 1948;

  var DATA = window.GTD_DATA || { executions: [], articles: [], built: '' };
  var ALL = DATA.executions.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  var V = ALL.filter(function (e) { return e.year >= 1880 && e.year <= CUTOFF_YEAR; });
  var AFTER = ALL.filter(function (e) { return e.year > CUTOFF_YEAR; });
  var A = DATA.articles;
  /* Lead status describes this edition, independently of earlier research or clipping credit. */
  const isLead = GTDPress.isLead;
  var AR = A.filter(function (a) { return !isLead(a); });   /* the articles that have been read */
  var byId = {}, artsBy = {};
  ALL.forEach(function (e) { byId[e.id] = e; });
  A.forEach(function (a) {
    if (!a.eid) return;
    [a.eid].concat((a.related_eids || '').split(' ').filter(Boolean)).forEach(function (id) {
      (artsBy[id] = artsBy[id] || []).push(a);
    });
  });
  var CERTS = window.GTD_CERTS || [];
  var certBy = {}, certsByEid = {};
  CERTS.forEach(function (c) { certBy[c.file] = c; (certsByEid[c.eid] = certsByEid[c.eid] || []).push(c); });
  var APPEALS = window.GTD_APPEALS || [];
  var appealsBy = {};
  APPEALS.forEach(function (a) { (appealsBy[a.eid] = appealsBy[a.eid] || []).push(a); });

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var RELEASED = 'Board took custody, later released to family';
  var CATS = ['sent', 'buried', 'unknown'];
  var LABEL = { sent: 'Board or school', buried: 'Other disposition', unknown: 'Unresolved' };
  var BIN0 = 1879, BIN = 5;   /* five-year periods that start in 1884 and 1894, the years the law changed */

  /* ---------- helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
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
  /* sent = delivered to the State Anatomical Board or a medical school; buried = by family, friends or the county */
  function cat(e) { return e.status === 'Yes' ? 'sent' : e.status === 'No' ? 'buried' : 'unknown'; }
  function pct(a, b) { return b ? Math.round(100 * a / b) : 0; }
  function count(list, f) { var n = 0; list.forEach(function (x) { if (f(x)) { n++; } }); return n; }
  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function people(n) { return n + (n === 1 ? ' person' : ' people'); }
  function tallyOf(list) { var c = { sent: 0, buried: 0, unknown: 0 }; list.forEach(function (e) { c[cat(e)]++; }); return c; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function statusWord(e) {
    if (e.status === 'Yes' && era(e) === 0) { return 'Medical school'; }
    if (e.status === 'Yes') { return e.outcome === RELEASED ? 'To the Board, released' : 'Board or school'; }
    if (e.status === 'No') { return 'Other disposition'; }
    if (e.status === 'Conflicting') { return 'Sources conflict'; }
    if (e.status === 'Maybe') { return 'Uncertain'; }
    return 'Unknown';
  }
  function personTip(e) {
    return '<b>' + esc(e.name) + '</b>' + fmtDate(e.date) + (e.county ? ' \u00b7 ' + esc(e.county) : '') + '<br>' +
      (e.race && e.race !== 'unknown' ? esc(e.race) + ' \u00b7 ' : '') + esc(e.crime) + '<br>' + statusWord(e);
  }

  var records = window.GTD_RECORDS;
  var api = window.GTD = { E: V, ALL: ALL, A: A, byId: byId, artsBy: artsBy, cat: cat, fmtDate: fmtDate, el: el, svgEl: svgEl };

  // The four players have different units (years, quarters and newspaper accounts).
  // One multiplier follows the reader between them. All controls update together.
  api.playback = (function(){
    const rates=[0.5,1,2,3], controls=[],listeners=[];
    let step=1;
    function change(delta,source){
      const next=step+delta;
      if(next<0 || next>=rates.length) return;
      const previous=rates[step];
      step=next;
      controls.forEach(sync=>sync(sync===source));
      listeners.forEach(f=>f(rates[step],previous));
    }
    function control(id,context){
      const slower=el('button',{type:'button',class:'slower',text:'−',title:'Slower','aria-label':'Slower · '+context});
      const faster=el('button',{type:'button',class:'faster',text:'+',title:'Faster','aria-label':'Faster · '+context});
      const value=el('b',{'aria-atomic':'true'});
      const group=el('div',{id,class:'playback-speed',role:'group','aria-label':'Playback speed · '+context},[slower,value,faster]);
      function sync(announce){
        value.setAttribute('aria-live',announce?'polite':'off');
        value.textContent=(step===0?'½':rates[step])+'×';
        slower.disabled=step===0;
        faster.disabled=step===rates.length-1;
      }
      slower.onclick=()=>change(-1,sync);
      faster.onclick=()=>change(1,sync);
      controls.push(sync);
      sync(false);
      return group;
    }
    return {control,get rate(){return rates[step];},onChange:f=>listeners.push(f)};
  })();

  // Pink Barbour’s county and court note both name Rockingham. The legacy ID
  // embeds Rockbridge's code, so correct the two plotted locations only.
  api.mapFips = e => e.id==='anat-19100923-51163-01' && e.county==='Rockingham' ? '51165' : e.fips;

  if (document.body.hasAttribute('data-network')) {
    api.articleCard=GTDPress.articleCard;
    api.openRecord=id=>{ if(byId[id]) location.href='index.html#r-'+id; };
    document.addEventListener('click',ev=>{
      const link=ev.target.closest('[data-record]');
      if(link){ev.preventDefault();api.openRecord(link.dataset.record);}
    });
    return;
  }

  /* ---------- figures used in the text ---------- */
  var isB = function (e) { return e.race === 'Black'; };
  var isW = function (e) { return e.race === 'White'; };
  var isY = function (e) { return e.status === 'Yes'; };
  var isN = function (e) { return e.status === 'No'; };
  var known = function (e) { return isY(e) || isN(e); };
  function era(e) {
    if (e.date < '1884-01-28') { return 0; }
    if (e.date < '1908-10-01') { return 1; }
    return 2;
  }
  var S = { cutoff: CUTOFF_YEAR };
  S.n_all = ALL.length;
  S.early = count(ALL, function(e){ return e.year < 1880; });
  S.all_yes = count(ALL, isY);
  S.n_images = CERTS.reduce(function(n,c){return n + c.images;},0);
  S.n_after = AFTER.length;
  S.n_exec = V.length;
  S.n_sent = count(V, isY);
  S.n_buried = count(V, isN);
  S.n_known = S.n_sent + S.n_buried;
  S.n_unknown = S.n_exec - S.n_known;
  S.black_total = count(V, isB);
  S.white_total = count(V, isW);
  S.black_share = pct(S.black_total, S.n_exec);
  S.black_sent = count(V, function (e) { return isB(e) && isY(e); });
  S.black_known = count(V, function (e) { return isB(e) && known(e); });
  S.white_sent = count(V, function (e) { return isW(e) && isY(e); });
  S.white_known = count(V, function (e) { return isW(e) && known(e); });
  S.black_pct = pct(S.black_sent, S.black_known);
  S.white_pct = pct(S.white_sent, S.white_known);
  S.trial_threat = ALL.filter(function (e) { return e.trial && e.trial.threat; }).length;
  S.rape_total = count(V, function (e) { return e.rape; });
  S.rape_black = count(V, function (e) { return e.rape && isB(e); });
  S.att_total = count(V, function (e) { return /attempt/i.test(e.crime); });
  S.att_black = count(V, function (e) { return /attempt/i.test(e.crime) && isB(e); });
  S.gap_total = count(V, function (e) { return e.date >= '1908-10-01' && e.date < '1912-07-01'; });
  S.gap_unknown = count(V, function (e) { return e.date >= '1908-10-01' && e.date < '1912-07-01' && !known(e); });
  S.n_age = count(V, function (e) { return e.age !== ''; });
  S.n_articles = AR.length;
  S.n_ocr = count(A, a => a.reading === 'ocr');
  S.n_index = count(A, a => a.chk === 'index');
  S.n_leads = A.length - AR.length - S.n_index;
  S.n_editorial = count(AR, function (a) { return a.genre === 'Editorial'; });
  S.n_reporting = count(AR, function (a) { return a.genre === 'Reporting'; });
  S.n_editorial_tl = (function () { var seen = {}, n = 0; AR.forEach(function (a) { var k = a.paper + '|' + a.date + '|' + a.page; if (a.genre === 'Editorial' && !a.chk && !/^no$/i.test(a.head || '') && !seen[k]) { seen[k] = true; n++; } }); return n; }());
  S.sent_black = count(V, function (e) { return isY(e) && isB(e); });
  var papers = {};
  AR.forEach(function (a) { papers[a.paper.replace(/\s*\(.*\)\s*/, '').replace(/^The /, '').trim().toLowerCase()] = 1; });
  S.n_papers = Object.keys(papers).length;
  S.n_mapped = count(V, function (e) { return !!e.fips; });
  S.n_unmapped = S.n_exec - S.n_mapped;
  // Only a named school establishes a link to a particular city.
  S.map_uva = count(V, function(e){ return e.dest === 'uva'; });
  S.map_named_richmond = count(V, function(e){ return e.dest === 'mcv' || e.dest === 'ucm'; });
  S.map_noline = S.n_sent - S.map_uva - S.map_named_richmond;
  var notEspy = count(ALL, function (e) { return /not in (the )?Espy/i.test(e.change); });
  var WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  S.n_not_espy = notEspy <= 10 ? WORDS[notEspy] : String(notEspy);
  [1, 2].forEach(function (k) {
    var bt = count(V, function (e) { return era(e) === k && isB(e) && isY(e); });
    var bk = count(V, function (e) { return era(e) === k && isB(e) && known(e); });
    S['era' + k + '_black_pct'] = pct(bt, bk);
  });
  /* What the sheet held before the AI-assisted pass ("was"), against what it holds now. */
  var inOrig = function (e) { return !!e.was && e.was !== '(not in original sheet)'; };
  var wasDoc = function (e) { return e.was === 'Yes' || e.was === 'No'; };
  S.ai_rows0 = count(ALL, inOrig);
  S.ai_added = S.n_all - S.ai_rows0;
  S.ai_added_espy = count(ALL, function (e) { return /^Added \(Espy/.test(e.change); });
  /* found by checking a longer published list of executions against the newspapers */
  S.ai_press_list = count(ALL, function (e) { return /^New execution confirmed in the press/.test(e.change); });
  S.ai_art_chatgpt = count(AR, function (a) { return /ChatGPT/.test(a.by); });
  S.ai_doc0 = count(ALL, wasDoc);
  S.ai_doc1 = count(ALL, known);
  S.ai_doc_net = S.ai_doc1 - S.ai_doc0;
  S.ai_yes0 = count(ALL, function (e) { return e.was === 'Yes'; });
  S.ai_yes1 = count(ALL, isY);
  S.ai_yes_add = S.ai_yes1 - S.ai_yes0;
  S.ai_no0 = count(ALL, function (e) { return e.was === 'No'; });
  S.ai_no1 = count(ALL, isN);
  S.ai_no_add = S.ai_no1 - S.ai_no0;
  S.ai_newdisp = count(ALL, function (e) { return known(e) && !wasDoc(e); });
  S.ai_newdisp_added = count(ALL, function (e) { return known(e) && !inOrig(e); });
  S.ai_resolved = S.ai_newdisp - S.ai_newdisp_added;
  S.ai_lost = count(ALL, function (e) { return wasDoc(e) && !known(e); });
  S.ai_confirmed = count(ALL, function (e) { return /^Confirmed/.test(e.change) && known(e); });
  S.ai_conflict = count(ALL, function (e) { return /^Conflict/.test(e.change); });
  S.ai_art_claude = count(AR, function (a) { return /Claude/.test(a.by); });
  S.ai_art_muse = count(AR, function (a) { return /Muse/.test(a.by); });
  S.ai_art_muse_vc = count(AR, function (a) { return /Muse/.test(a.by) && /Virginia Chronicle/.test(a.archive); });
  S.n_dc = count(ALL, function (e) { return /death certificate/i.test(e.basis); });
  S.n_certs = CERTS.length;
  var clusters = {};
  APPEALS.forEach(function (a) { clusters[a.cluster] = 1; });
  S.n_appeals = Object.keys(clusters).length;
  S.n_appeal_people = Object.keys(appealsBy).length;
  var vaClusters = {}, fedClusters = {}, ownVa = {};
  APPEALS.forEach(function (a) {
    var va = /Virginia$/.test(a.court || 'Supreme Court of Appeals of Virginia') && !/^U\.S\./.test(a.court || '');
    (va ? vaClusters : fedClusters)[a.cluster] = 1;
    if (va && !/co-defendant/i.test(a.kind || '')) { ownVa[a.eid] = 1; }
  });
  S.n_appeals_va = Object.keys(vaClusters).length;
  S.n_appeals_fed = Object.keys(fedClusters).length;
  /* the race comparison counts a person's own case in the state court, not a co-defendant's or a federal petition */
  var apB = count(ALL, function (e) { return isB(e) && ownVa[e.id]; }), apW = count(ALL, function (e) { return isW(e) && ownVa[e.id]; });
  S.appeal_black = apB; S.appeal_white = apW;
  S.appeal_black_pct = pct(apB, count(ALL, isB)); S.appeal_white_pct = pct(apW, count(ALL, isW));
  if (DATA.built) {
    var bp = DATA.built.split('-');
    S.built = MONTHS[parseInt(bp[1], 10) - 1] + ' ' + parseInt(bp[2], 10) + ', ' + bp[0];
  }
  each('[data-stat]', function (n) {
    var k = n.getAttribute('data-stat');
    if (S[k] !== undefined && S[k] !== '') { n.textContent = S[k]; }
  });
  api.S = S;

  /* ---------- shared chart pieces ---------- */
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
  /* hoverOnly: the mark opens a record when clicked, so the tooltip must not swallow the click */
  function bindTip(node, html, hoverOnly) {
    node.addEventListener('pointerenter', function (ev) { if (!hoverOnly || ev.pointerType === 'mouse') { showTip(html, ev.clientX, ev.clientY); } });
    node.addEventListener('pointermove', function (ev) { if (!hoverOnly || ev.pointerType === 'mouse') { showTip(html, ev.clientX, ev.clientY); } });
    node.addEventListener('pointerleave', hideTip);
    if (!hoverOnly) { node.addEventListener('click', function (ev) { showTip(html, ev.clientX, ev.clientY); ev.stopPropagation(); }); }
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
  each('[data-legend="outcome"]', function (n) {
    n.appendChild(el('span', null, [el('i', { class: 'key key-sent' }), 'Board or school']));
    n.appendChild(el('span', null, [el('i', { class: 'key key-buried' }), 'Other disposition']));
    n.appendChild(el('span', null, [el('i', { class: 'key key-unknown' }), 'Unknown']));
  });

  /* A 100% bar: the share linked to the Board or a school against the share buried. */
  function shareRow(label, sent, kn, long, beforeAct) {
    var recipient = beforeAct ? 'a medical school' : 'the Board or a school';
    var p = pct(sent, kn);
    var row = el('div', { class: 'hb-row' + (long ? ' long' : '') });
    row.appendChild(el('div', { class: 'hb-label', text: label }));
    var track = el('div', { class: 'hb-track', role: 'img', 'aria-label': label + ': ' + p + ' percent linked to ' + recipient + ', ' + sent + ' of ' + kn + ' known' });
    if (kn) {
      var a = el('div', { class: 'hb-seg s-sent', style: 'flex:' + Math.max(sent, 0.0001) + ' 1 0' });
      var b = el('div', { class: 'hb-seg s-buried', style: 'flex:' + Math.max(kn - sent, 0.0001) + ' 1 0' });
      bindTip(a, '<b>' + label + '</b>' + (beforeAct ? 'Medical school' : LABEL.sent) + ': ' + sent + ' of ' + kn + ' (' + p + '%)');
      bindTip(b, '<b>' + label + '</b>Other disposition: ' + (kn - sent) + ' of ' + kn + ' (' + (100 - p) + '%)');
      if (sent) { track.appendChild(a); }
      if (kn - sent) { track.appendChild(b); }
    } else {
      track.appendChild(el('div', { class: 'hb-seg s-rest', style: 'flex:1' }));
    }
    row.appendChild(track);
    var v = el('p', { class: 'hb-val' });
    v.appendChild(el('b', { text: kn ? p + '%' : 'No classified cases' }));
    if (kn) { v.appendChild(document.createTextNode(' linked to ' + recipient + ' \u00b7 ' + sent + ' of ' + kn)); }
    row.appendChild(v);
    return row;
  }
  function shareLegend(sentLabel) {
    return el('div', { class: 'legend' }, [
      el('span', null, [el('i', { class: 'key key-sent' }), sentLabel || LABEL.sent]),
      el('span', null, [el('i', { class: 'key key-buried' }), 'Other disposition'])
    ]);
  }
  /* Count bars stacked by what happened to the body; every row shares one scale. */
  function stackRows(box, rows, max) {
    rows.forEach(function (r) {
      var c = tallyOf(r.list), n = r.list.length;
      var row = el('div', { class: 'sr-row' + (n ? '' : ' is-zero') });
      row.appendChild(el('div', { class: 'sr-label', text: r.label }));
      var track = el('div', { class: 'sr-track', role: 'img', 'aria-label': r.label + ': ' + n + '. Board or school ' + c.sent + ', other disposition ' + c.buried + ', unknown ' + c.unknown });
      CATS.forEach(function (k) {
        if (!c[k]) { return; }
        var seg = el('div', { class: 'sr-seg s-' + k, style: 'width:calc(' + (84 * c[k] / max).toFixed(2) + '% - 2px)' });
        bindTip(seg, '<b>' + esc(r.tip || r.label) + '</b>' + LABEL[k] + ': ' + c[k] + ' of ' + n);
        track.appendChild(seg);
      });
      track.appendChild(el('span', { class: 'sr-n', text: String(n) }));
      row.appendChild(track);
      box.appendChild(row);
    });
  }
  function panels(box, defs, max) {
    var wrap = el('div', { class: 'panels' });
    defs.forEach(function (d) {
      var p = el('div', { class: 'panel' });
      p.appendChild(el('p', { class: 'panel-h' }, [d.title + ' ', el('small', { text: d.sub || '' })]));
      stackRows(p, d.rows, max);
      wrap.appendChild(p);
    });
    box.appendChild(wrap);
  }
  function binStart(y) { return BIN0 + BIN * Math.floor((y - BIN0) / BIN); }
  function binList() { var out = []; for (var y = BIN0; y <= CUTOFF_YEAR; y += BIN) { out.push(y); } return out; }
  function binLabel(y) { return Math.max(1880,y) + '\u2013' + Math.min(y + BIN - 1, CUTOFF_YEAR); }
  function onResize(box, draw) {
    var last = box.clientWidth;
    window.addEventListener('resize', function () { if (Math.abs(box.clientWidth - last) > 20) { last = box.clientWidth; draw(); } });
  }

  /* ---------- chart: every person, by race ---------- */
  (function () {
    var box = $('chart-units'); if (!box) { return; }
    var groups = [
      ['Black', V.filter(isB)],
      ['White', V.filter(isW)],
      ['Race not recorded', V.filter(function (e) { return !isB(e) && !isW(e); })]
    ];
    var rows = [];
    groups.forEach(function (g) {
      if (!g[1].length) { return; }
      var c = tallyOf(g[1]);
      box.appendChild(el('p', { class: 'u-head' }, [el('b', { text: g[0] }),
        people(g[1].length) + ': ' + c.sent + ' linked to the Board or a school, ' + c.buried + ' other, ' + c.unknown + ' unknown']));
      var grid = el('div', { class: 'u-grid' });
      g[1].slice().sort(function (a, b) { return CATS.indexOf(cat(a)) - CATS.indexOf(cat(b)) || (a.date < b.date ? -1 : 1); }).forEach(function (e) {
        var sq = el('i', { class: 'u c-' + cat(e), 'data-record': e.id });
        bindTip(sq, personTip(e), true);
        grid.appendChild(sq);
      });
      box.appendChild(grid);
      rows.push([g[0], g[1].length, pct(g[1].length, V.length) + '%', c.sent, c.buried, c.unknown]);
    });
    $('table-units').appendChild(table(['Race', 'Executed', 'Share of all executed', 'Board or school', 'Other disposition', 'Unknown'], rows));
  })();

  /* ---------- chart: the sorting (race, charge, the body, where it went) ---------- */
  (function () {
    var box = $('chart-flow'); if (!box) { return; }
    var FATE_WORD = { sent: 'linked to the Board or a school', buried: 'other disposition', unknown: 'fate of the body unknown' };
    function raceOf(e) { return isB(e) ? 'Black' : isW(e) ? 'White' : 'Race not recorded'; }
    function chargeGroup(e) {
      var c = chargeOf(e);
      if (c === 'Attempted rape') { return 'Attempted rape'; }
      if (c === 'Rape' || c === 'Rape and murder') { return 'Rape'; }
      if (c === 'Murder' || c === 'Robbery and murder') { return 'Murder'; }
      return 'Other';
    }
    function whereOf(e) {
      var k = cat(e);
      if (k === 'sent') {
        return e.dest === 'uva' ? 'University of Virginia' : (e.dest === 'mcv' || e.dest === 'ucm') ? 'Richmond colleges'
          : e.dest === 'college' ? 'A college, not named' : 'The Board, no school named';
      }
      if (k === 'buried') { return /county/i.test(e.outcome) ? 'The county' : 'Other disposition'; }
      return 'Not recorded';
    }
    var SHORT = { 'Race not recorded': '', 'University of Virginia': 'Univ. of Va.', 'Richmond colleges': 'Richmond', 'A college, not named': '',
      'The Board, no school named': 'The Board', 'Other disposition': 'Other', 'The county': '', 'Not recorded': 'Unknown', sent: 'Board or school', buried: 'Other', unknown: 'Unresolved' };
    var stages = [
      { name: 'Race', of: raceOf, order: ['Black', 'White', 'Race not recorded'] },
      { name: 'Charge', of: chargeGroup, order: ['Rape', 'Attempted rape', 'Other', 'Murder'] },
      { name: 'The body', of: cat, order: CATS, full: LABEL },
      { name: 'Where it went', of: whereOf, order: ['University of Virginia', 'Richmond colleges', 'A college, not named', 'The Board, no school named',
        'Other disposition', 'The county', 'Not recorded'] }
    ];
    var rows = V.map(function (e) { return { p: stages.map(function (s) { return s.of(e); }), f: cat(e) }; });
    function fullName(st, k) { return st.full ? st.full[k] : k; }

    function draw() {
      box.textContent = '';
      var W = Math.max(280, box.clientWidth), N = rows.length;
      var LH = 20, BH = 22, BAND = W < 520 ? 78 : 96, GAP = 4;
      var H = stages.length * (LH + BH) + (stages.length - 1) * BAND + 4;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: W, height: H, class: 'flow', role: 'img',
        'aria-label': 'Flow diagram of ' + N + ' people executed, from race to charge to what happened to the body to where it went. The table below gives the same numbers.' });
      var gR = svgEl('g'), gN = svgEl('g'); svg.appendChild(gR); svg.appendChild(gN);
      /* nodes */
      stages.forEach(function (st, k) {
        st.y = k * (LH + BH + BAND) + LH;
        st.nodes = {};
        var present = st.order.filter(function (c) { return rows.some(function (r) { return r.p[k] === c; }); });
        st.scale = (W - GAP * (present.length - 1)) / N;
        var x = 0;
        present.forEach(function (c) {
          var mine = rows.filter(function (r) { return r.p[k] === c; });
          var node = { key: c, n: mine.length, x: x, w: mine.length * st.scale, out: 0, into: 0, t: { sent: 0, buried: 0, unknown: 0 } };
          mine.forEach(function (r) { node.t[r.f]++; });
          st.nodes[c] = node; x += node.w + GAP;
        });
        st.present = present;
      });
      /* ribbons between each pair of stages, split by what happened to the body */
      for (var k = 0; k < stages.length - 1; k++) {
        var a = stages[k], b = stages[k + 1], links = {};
        rows.forEach(function (r) {
          var id = r.p[k] + '|' + r.p[k + 1] + '|' + r.f;
          (links[id] = links[id] || { a: r.p[k], b: r.p[k + 1], f: r.f, v: 0 }).v++;
        });
        var list = Object.keys(links).map(function (id) { return links[id]; });
        var rank = function (l) { return a.present.indexOf(l.a) * 1000 + b.present.indexOf(l.b) * 10 + CATS.indexOf(l.f); };
        list.sort(function (p, q) { return rank(p) - rank(q); });
        list.forEach(function (l) { var n = a.nodes[l.a]; l.x0 = n.x + n.out * a.scale; n.out += l.v; l.w0 = l.v * a.scale; });
        var rank2 = function (l) { return b.present.indexOf(l.b) * 1000 + a.present.indexOf(l.a) * 10 + CATS.indexOf(l.f); };
        list.slice().sort(function (p, q) { return rank2(p) - rank2(q); })
          .forEach(function (l) { var n = b.nodes[l.b]; l.x1 = n.x + n.into * b.scale; n.into += l.v; l.w1 = l.v * b.scale; });
        var y0 = a.y + BH + 1, y1 = b.y - 1, ym = (y0 + y1) / 2;
        list.forEach(function (l) {
          var d = 'M' + l.x0.toFixed(1) + ',' + y0 + 'C' + l.x0.toFixed(1) + ',' + ym + ' ' + l.x1.toFixed(1) + ',' + ym + ' ' + l.x1.toFixed(1) + ',' + y1 +
            'L' + (l.x1 + l.w1).toFixed(1) + ',' + y1 + 'C' + (l.x1 + l.w1).toFixed(1) + ',' + ym + ' ' + (l.x0 + l.w0).toFixed(1) + ',' + ym + ' ' + (l.x0 + l.w0).toFixed(1) + ',' + y0 + 'Z';
          var path = svgEl('path', { d: d, class: 'rib c-' + l.f });
          var pair = rows.filter(function (r) { return r.p[k] === l.a && r.p[k + 1] === l.b; }).length;
          var html = '<b>' + people(l.v) + '</b>' + esc(fullName(a, l.a)) + ' \u2192 ' + esc(fullName(b, l.b)) +
            (k < 2 ? '<br>' + FATE_WORD[l.f] + (pair !== l.v ? ' (' + l.v + ' of ' + pair + ')' : '') : '');
          bindTip(path, html);
          path.addEventListener('click', function () {
            Array.prototype.forEach.call(svg.querySelectorAll('.rib.is-on'), function (x) { x.classList.remove('is-on'); });
            path.classList.add('is-on');
          });
          gR.appendChild(path);
        });
      }
      /* bars and labels */
      stages.forEach(function (st, k) {
        gN.appendChild(svgEl('rect', { x: 0, y: st.y - 16, width: st.name.length * 7.4 + 8, height: 14, class: 'flow-plate' }));
        var name = svgEl('text', { x: 3, y: st.y - 5, class: 'flow-stage' }); name.textContent = st.name; gN.appendChild(name);
        st.present.forEach(function (c) {
          var n = st.nodes[c];
          var fate = k < 2 ? '' : (k === 2 ? c : rows.filter(function (r) { return r.p[k] === c; })[0].f);
          var rect = svgEl('rect', { x: n.x.toFixed(1), y: st.y, width: Math.max(1, n.w).toFixed(1), height: BH, class: 'flow-bar' + (fate ? ' c-' + fate : '') });
          bindTip(rect, '<b>' + esc(fullName(st, c)) + '</b>' + people(n.n) + (k < 2 ? '<br>' + n.t.sent + ' linked to the Board or a school, ' + n.t.buried + ' other, ' + n.t.unknown + ' unknown' : ''));
          gN.appendChild(rect);
          /* a label goes inside the bar when it fits; the list under the chart names every group */
          var opts = [fullName(st, c), SHORT[c] || ''];
          for (var i = 0; i < opts.length; i++) {
            if (opts[i] && (opts[i].length + String(n.n).length + 1) * 6.3 + 7 <= n.w) {
              var t = svgEl('text', { x: (n.x + 5).toFixed(1), y: st.y + 15, class: 'flow-label' + (fate === 'unknown' ? ' on-light' : '') });
              t.textContent = opts[i] + ' ';
              var num = svgEl('tspan', { class: 'flow-n' }); num.textContent = n.n; t.appendChild(num);
              gN.appendChild(t); break;
            }
          }
        });
      });
      box.appendChild(svg);
    }
    draw(); onResize(box, draw);

    /* the same numbers in words and in a table */
    var rapeAll = rows.filter(function (r) { return r.p[1] === 'Rape' || r.p[1] === 'Attempted rape'; });
    var rapeBlack = rapeAll.filter(function (r) { return r.p[0] === 'Black'; }).length;
    var last = stages[3];
    var note = $('note-flow');
    stages.forEach(function (st) {
      note.appendChild(el('span', { class: 'flow-key' }, [el('b', { text: st.name + ', left to right: ' }),
        st.present.map(function (c) { return fullName(st, c) + ' ' + st.nodes[c].n; }).join(' \u00b7 ')]));
    });
    note.appendChild(el('span', { class: 'flow-key' }, ['Of the ' + rapeAll.length + ' executions coded as rape-related, ' + rapeBlack +
      ' were Black. \u201cMurder\u201d includes robbery and murder; \u201crape\u201d includes rape-related murder allegations; classifications are not verified convictions; \u201cother\u201d is robbery, arson and train wrecking.']));
    var trows = [];
    stages[0].order.forEach(function (r0) {
      stages[1].order.forEach(function (c1) {
        var g = rows.filter(function (r) { return r.p[0] === r0 && r.p[1] === c1; });
        if (g.length) { trows.push([r0 + ', ' + c1.toLowerCase(), g.length, count(g, function (r) { return r.f === 'sent'; }), count(g, function (r) { return r.f === 'buried'; }), count(g, function (r) { return r.f === 'unknown'; })]); }
      });
    });
    var holder = $('table-flow');
    holder.appendChild(table(['Race and recorded offense', 'Executed', 'Board or school', 'Other disposition', 'Unknown'], trows));
    holder.appendChild(table(['Where the body went', 'People'], last.order.filter(function (c) { return last.nodes[c]; }).map(function (c) { return [c, last.nodes[c].n]; })));
  })();

  /* ---------- chart: the photographs, and the men sent to the University in the same years ---------- */
  (function () {
    var box = $('chart-session'); if (!box) { return; }
    var photos = [];
    try { photos = JSON.parse(box.getAttribute('data-photos') || '[]'); } catch (err) { photos = []; }
    /* the school year a body would have been used in: one sent after the session closed in mid-June waits for September */
    function session(e) { var y = +e.date.slice(0, 4); return e.date.slice(5) > '06-15' ? y : y - 1; }
    function label(y) { return y + '\u2013' + ((y + 1) % 100 === 0 ? y + 1 : ('0' + (y + 1) % 100).slice(-2)); }
    var men = V.filter(function (e) { return e.dest === 'uva'; }), by = {}, pby = {};
    men.forEach(function (e) { var k = session(e); (by[k] = by[k] || []).push(e); });
    photos.forEach(function (p) { pby[p.y] = p; });
    var years = Object.keys(by).map(Number).concat(photos.map(function (p) { return p.y; }));
    if (!years.length) { return; }
    var list = el('ol', { class: 'sess' }), trows = [];
    for (var y = Math.min.apply(null, years); y <= Math.max.apply(null, years); y++) {
      var p = pby[y], m = by[y] || [];
      var li = el('li', { class: 'sess-row' + (p ? ' has-photo' : '') + (!p && !m.length ? ' is-empty' : '') });
      li.appendChild(el('span', { class: 'sess-y', text: label(y) }));
      var col = el('div', { class: 'sess-men' });
      m.forEach(function (e) {
        col.appendChild(el('button', { type: 'button', class: 'sess-man', 'data-record': e.id },
          [el('i', { class: 'u c-sent' }), el('span', { class: 'sess-who' }, [el('span', { text: e.name }), ' ', el('small', { text: fmtDate(e.date, true) })])]));
      });
      if (p && !m.length) { col.appendChild(el('span', { class: 'sess-none', text: 'No executed man is recorded as sent to the University this year.' })); }
      li.appendChild(col);
      if (p) {
        var cap = el('span', null, [el('b', { text: 'Photograph' + (p.loose ? ', dated ' + p.label : '') + '. ' }), p.club || '']);
        li.appendChild(p.img
          ? el('a', { class: 'sess-photo', href: p.href || '#dignity' }, [el('img', { src: p.img, alt: '', loading: 'lazy', width: 72, height: 54 }), cap])
          : el('div', { class: 'sess-photo' }, [cap]));
      }
      list.appendChild(li);
      if (p || m.length) { trows.push([label(y), m.map(function (e) { return e.name + ' (' + fmtDate(e.date, true) + ')'; }).join('; ') || 'none recorded', p ? 'yes' : 'no']); }
    }
    box.appendChild(list);
    var hit = photos.filter(function (p) { return by[p.y]; });
    S.session_hit = hit.length; S.session_photos = photos.length;
    each('[data-stat="session_hit"]', function (n) { n.textContent = hit.length; });
    each('[data-stat="session_photos"]', function (n) { n.textContent = photos.length; });
    $('note-session').textContent = people(men.length).replace('people', 'men') + ' in all are recorded as sent to the University, ' +
      fmtDate(men[0].date).replace(/^.* /, '') + '\u2013' + men[men.length - 1].date.slice(0, 4) + '. In the photographed years: ' +
      hit.map(function (p) { return by[p.y].map(function (e) { return e.name; }).join(', ') + ' (' + label(p.y) + ')'; }).join('; ') + '.';
    $('table-session').appendChild(table(['School year', 'Executed men sent to the University', 'Photograph survives'], trows));
  })();

  /* ---------- chart: charge by race ---------- */
  function chargeOf(e) {
    var x = e.crime.toLowerCase();
    if (/attempt/.test(x)) { return 'Attempted rape'; }
    if (/rape/.test(x) && /murder/.test(x)) { return 'Rape and murder'; }
    if (/rape/.test(x)) { return 'Rape'; }
    if (/robbery/.test(x) && /murder/.test(x)) { return 'Robbery and murder'; }
    if (/murder/.test(x)) { return 'Murder'; }
    if (/robbery/.test(x)) { return 'Robbery'; }
    if (/arson/.test(x)) { return 'Arson'; }
    return 'Other';
  }
  (function () {
    var box = $('chart-charges'); if (!box) { return; }
    var order = ['Murder', 'Robbery and murder', 'Rape', 'Attempted rape', 'Rape and murder', 'Robbery', 'Arson'];
    var max = 1;
    function rowsFor(f, who) {
      return order.map(function (k) {
        var list = V.filter(function (e) { return f(e) && chargeOf(e) === k; });
        max = Math.max(max, list.length);
        return { label: k, list: list, tip: who + ', ' + k.toLowerCase() };
      });
    }
    var rb = rowsFor(isB, 'Black'), rw = rowsFor(isW, 'White');
    panels(box, [{ title: 'Black', sub: people(S.black_total), rows: rb }, { title: 'White', sub: people(S.white_total), rows: rw }], max);
    var rest = V.filter(function (e) { return (!isB(e) && !isW(e)) || chargeOf(e) === 'Other'; });
    if (rest.length) {
      $('note-charges').textContent = 'Not shown: ' + people(rest.length) + ' whose race is not recorded (' +
        rest.map(function (e) { return e.name + ', ' + e.year + ', ' + e.crime.toLowerCase(); }).join('; ') + ').';
    }
    $('table-charges').appendChild(table(['Recorded offense', 'Black', 'White'], order.map(function (k, i) { return [k, rb[i].list.length, rw[i].list.length]; })));
  })();

  /* ---------- chart: rape charges by five-year period ---------- */
  (function () {
    var box = $('chart-rape'); if (!box) { return; }
    var bins = binList(), cols = {}, labs = [];
    var list = V.filter(function (e) { return e.rape; });
    box.appendChild(el('p', { class: 'col-flag', text: 'The line marks the January 1894 change in the penalty for attempted rape.' }));
    var wrap = el('div', { class: 'cols' });
    bins.forEach(function (b) {
      cols[b] = el('div', { class: 'col' + (b === 1894 ? ' is-law' : '') });
      wrap.appendChild(cols[b]);
      labs.push(el('span', { text: '\u2019' + String(Math.max(1880,b)).slice(2) }));
    });
    list.forEach(function (e) {
      var m = el('i', { class: 'um c-' + cat(e) + (/attempt/i.test(e.crime) ? ' is-sq' : ''), 'data-record': e.id });
      bindTip(m, personTip(e), true);
      cols[binStart(e.year)].appendChild(m);
    });
    box.appendChild(wrap);
    box.appendChild(el('div', { class: 'col-lab' }, labs));
    var others = list.filter(function (e) { return !isB(e); });
    $('note-rape').textContent = S.rape_black + ' of the ' + S.rape_total + ' were Black' +
      (others.length ? '. The remaining records include ' + others.map(function (e) { return e.name + ' (' + (e.race && e.race !== 'unknown' ? e.race.toLowerCase() : 'race not recorded') + ', ' + e.year + ', ' + e.crime.toLowerCase().replace(/\s*-\s*/g, ' and ') + ')'; }).join('; ') : '') +
      '. The first column covers 1880–83. The rest cover five years each.';
    $('table-rape').appendChild(table(['Years', 'Rape-related (other)', 'Attempted rape code', 'Of these, linked to the Board or a school'], bins.map(function (b) {
      var inb = list.filter(function (e) { return binStart(e.year) === b; });
      var a = count(inb, function (e) { return /attempt/i.test(e.crime); });
      return [binLabel(b), inb.length - a, a, count(inb, isY)];
    })));
  })();

  /* ---------- chart: share by race ---------- */
  (function () {
    var box = $('chart-race'); if (!box) { return; }
    const scope=$('race-scope');
    const races=[['Black', S.black_total, S.black_sent, S.black_known],['White', S.white_total, S.white_sent, S.white_known]];
    function draw(){
      const all=scope.checked;
      const legend=shareLegend(), wrap=el('div',{class:'hb'});
      if(all)legend.append(el('span',{},[el('i',{class:'key key-unknown'}),'Unresolved']));
      for(const [race,total,sent,known] of races){
        const unresolved=total-known, other=known-sent, base=all?total:known;
        const row=el('div',{class:'hb-row'},[el('div',{class:'hb-label',text:race})]);
        const track=el('div',{class:'hb-track',role:'img','aria-label':race+' · '+sent+' Board or school, '+other+' other disposition, '+unresolved+' unresolved'+(all?' included':' excluded')});
        for(const [key,n] of [['sent',sent],['buried',other],['unknown',all?unresolved:0]]){
          if(!n)continue;
          const part=el('div',{class:'hb-seg s-'+key,style:'flex:'+n+' 1 0'});
          bindTip(part,'<b>'+race+'</b>'+LABEL[key]+' · '+n+' of '+base);
          track.append(part);
        }
        row.append(track,el('p',{class:'hb-val'},[el('b',{text:pct(sent,base)+'%'}),' · '+sent+' of '+base+' linked to the Board or a school. '+unresolved+' unresolved '+(all?'included.':'excluded.')]));
        wrap.append(row);
      }
      box.replaceChildren(legend,wrap);
    }
    scope.addEventListener('change',draw);
    draw();
    $('table-race').appendChild(table(['Race','Executed','Board or school','Other disposition','Unresolved','% of classified','% of all'],races.map(([name,total,sent,known])=>[name,total,sent,known-sent,total-known,pct(sent,known)+'%',pct(sent,total)+'%'])));
  })();

  /* ---------- chart: legal regime ---------- */
  (function () {
    var box = $('chart-era'); if (!box) { return; }
    var eras = [
      [0, '1880 to January 27, 1884', 'Before the Board existed, medical schools negotiated directly with condemned men.'],
      [1, 'January 28, 1884 to September 1908', 'The new law gave the Board priority over families.'],
      [2, 'October 1908 to ' + CUTOFF_YEAR, 'Families could claim a body at their own expense.']
    ];
    box.appendChild(shareLegend('Transfer'));
    var rows = [];
    eras.forEach(function (d) {
      box.appendChild(el('div', { class: 'hb-group' }, [d[1], el('small', { text: d[2] })]));
      var wrap = el('div', { class: 'hb' });
      [['Black', isB], ['White', isW]].forEach(function (r) {
        var t = count(V, function (e) { return era(e) === d[0] && r[1](e) && isY(e); });
        var k = count(V, function (e) { return era(e) === d[0] && r[1](e) && known(e); });
        var all = count(V, function (e) { return era(e) === d[0] && r[1](e); });
        wrap.appendChild(shareRow(r[0], t, k, false, d[0] === 0));
        rows.push([d[1] + ', ' + r[0], all, d[0] === 0 ? 'Medical school' : LABEL.sent, t, k - t, all - k, k ? pct(t, k) + '%' : '\u2013']);
      });
      box.appendChild(wrap);
    });
    $('table-era').appendChild(table(['Period and race', 'Executed', 'Recipient', 'Linked cases', 'Other disposition', 'Unknown', '% linked, among classified'], rows));
  })();

  /* ---------- chart: charge, Black people only ---------- */
  (function () {
    var box = $('chart-charge'); if (!box) { return; }
    box.appendChild(shareLegend());
    var wrap = el('div', { class: 'hb' });
    var rows = [];
    [['Rape-related coding', function (e) { return e.rape; }], ['Other recorded offenses', function (e) { return !e.rape; }]].forEach(function (r) {
      var t = count(V, function (e) { return isB(e) && r[1](e) && isY(e); });
      var k = count(V, function (e) { return isB(e) && r[1](e) && known(e); });
      var all = count(V, function (e) { return isB(e) && r[1](e); });
      wrap.appendChild(shareRow(r[0], t, k, true));
      rows.push([r[0], all, t, k - t, all - k, pct(t, k) + '%']);
    });
    box.appendChild(wrap);
    $('table-charge').appendChild(table(['Recorded offense (Black people executed)', 'Executed', 'Board or school', 'Other disposition', 'Unknown', '% linked, among classified'], rows));
  })();

  /* ---------- chart: five-year periods, one panel per race ---------- */
  (function () {
    var box = $('chart-time'); if (!box || !V.length) { return; }
    var years = binList();
    function binsFor(list) {
      var bins = years.map(function (y) { return { y: y, sent: 0, buried: 0, unknown: 0 }; });
      list.forEach(function (e) { var b = bins[(binStart(e.year) - BIN0) / BIN]; if (b) { b[cat(e)]++; } });
      return bins;
    }
    var sets = [['Black', binsFor(V.filter(isB)), S.black_total], ['White', binsFor(V.filter(isW)), S.white_total]];
    var max = 0;
    sets.forEach(function (s) { s[1].forEach(function (b) { max = Math.max(max, b.sent + b.buried + b.unknown); }); });
    var top = Math.ceil(max / 10) * 10;

    function drawPanel(holder, name, bins, W) {
      var narrow = W < 420;
      var H = 230, L = 28, R = 4, T = 22, B = 24;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': name + ' people executed in each five-year period, stacked by what happened to the body. The table below gives the numbers.' });
      var pw = (W - L - R) / bins.length, bw = Math.min(pw - 3, 30);
      var ys = function (v) { return T + (H - T - B) * (1 - v / top); };
      for (var g = 0; g <= top; g += 10) {
        svg.appendChild(svgEl('line', { class: 'ax', x1: L, x2: W - R, y1: ys(g), y2: ys(g) }));
        var t = svgEl('text', { x: L - 5, y: ys(g) + 3.5, 'text-anchor': 'end' }); t.textContent = g; svg.appendChild(t);
      }
      [[1884.07, '1884 act'], [1908.79, '1908']].forEach(function (m) {
        var x = L + (m[0] - BIN0) / BIN * pw;
        svg.appendChild(svgEl('line', { class: 'mark', x1: x, x2: x, y1: T - 5, y2: H - B }));
        var mt = svgEl('text', { class: 'mark-t', x: x + 3, y: T - 9 }); mt.textContent = m[1]; svg.appendChild(mt);
      });
      bins.forEach(function (b, i) {
        var x = L + i * pw + (pw - bw) / 2, yy = H - B;
        CATS.forEach(function (k) {
          var v = b[k]; if (!v) { return; }
          var h = (H - T - B) * v / top;
          var inset = k === 'unknown' ? 0.6 : 0;
          svg.appendChild(svgEl('rect', { class: 'b-' + k, x: x + inset, y: yy - h + 1 + inset, width: bw - 2 * inset, height: Math.max(1, h - 2 - 2 * inset), rx: 1.5 }));
          yy -= h;
        });
        if (!narrow || i % 2 === 1) {
          var lt = svgEl('text', { x: x + bw / 2, y: H - B + 14, 'text-anchor': 'middle' });
          lt.textContent = '\u2019' + String(Math.max(1880,b.y)).slice(2); svg.appendChild(lt);
        }
        var hit = svgEl('rect', { class: 'hit', x: L + i * pw, y: T, width: pw, height: H - T - B });
        bindTip(hit, '<b>' + name + ', ' + binLabel(b.y) + '</b>' + (b.y + BIN <= 1884 ? 'Medical school' : LABEL.sent) + ': ' + b.sent + '<br>Other disposition: ' + b.buried + '<br>Unknown: ' + b.unknown);
        svg.appendChild(hit);
      });
      holder.appendChild(svg);
    }
    function draw() {
      box.textContent = '';
      var wrap = el('div', { class: 'panels' });
      box.appendChild(wrap);
      sets.forEach(function (s) {
        var p = el('div', { class: 'panel' });
        p.appendChild(el('p', { class: 'sm-title' }, [s[0] + ' ', el('small', { text: people(s[2]) })]));
        wrap.appendChild(p);
        drawPanel(p, s[0], s[1], Math.max(260, p.clientWidth));
      });
    }
    draw(); onResize(box, draw);
    $('table-time').appendChild(table(['Years', 'Black: Board or school', 'Black: other disposition', 'Black: unknown', 'White: Board or school', 'White: other disposition', 'White: unknown'], years.map(function (y, i) {
      var b = sets[0][1][i], w = sets[1][1][i];
      return [binLabel(y), b.sent, b.buried, b.unknown, w.sent, w.buried, w.unknown];
    })));
  })();

  /* ---------- chart: where the bodies were sent, year by year ---------- */
  (function () {
    var box = $('chart-dest'); if (!box) { return; }
    var rows = [
      ['uva', 'University of Virginia, Charlottesville', 30],
      ['ucm', 'University College of Medicine, Richmond', 30],
      ['mcv', 'Medical College of Virginia, Richmond', 30],
      ['college', 'A medical college, not named', 30],
      ['board', 'The Board; no school named', 64]
    ];
    var sent = V.filter(isY);
    function draw() {
      box.textContent = '';
      var W = Math.max(280, box.clientWidth), narrow = W < 520;
      var L = 6, R = 8, labH = 18, gap = 10, y = 22;
      var x0 = 1880, x1 = CUTOFF_YEAR + 1;
      var xs = function (yr) { return L + (W - L - R) * (yr - x0) / (x1 - x0); };
      var total = 22; rows.forEach(function (r) { total += labH + r[2] + gap; });
      var H = total + 22;
      var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Recorded destinations by year. The table below gives the numbers.' });
      var marks = svgEl('g', {});
      rows.forEach(function (r) {
        var list = sent.filter(function (e) { return (e.dest || 'board') === r[0]; });
        var lab = svgEl('text', { class: 'row-lab', x: L, y: y + 12 }); lab.textContent = r[1];
        var n = svgEl('tspan', { class: 'row-n', dx: 8 }); n.textContent = list.length; lab.appendChild(n);
        svg.appendChild(lab);
        var top = y + labH, mid = top + r[2] / 2;
        svg.appendChild(svgEl('rect', { class: 'band', x: L, y: top, width: W - L - R, height: r[2] }));
        var byYear = {};
        list.forEach(function (e) { (byYear[e.year] = byYear[e.year] || []).push(e); });
        Object.keys(byYear).forEach(function (yr) {
          var g = byYear[yr], d = Math.min(6.4, (r[2] - 6) / g.length);
          g.forEach(function (e, k) {
            var c = svgEl('circle', { class: 'd-sent', cx: xs(+yr + 0.5).toFixed(1), cy: (mid + (k - (g.length - 1) / 2) * d).toFixed(1), r: narrow ? 2.5 : 3.2, 'data-record': e.id });
            bindTip(c, personTip(e), true);
            marks.appendChild(c);
          });
        });
        y = top + r[2] + gap;
      });
      [[1908.79, 'Oct. 1908: the chair'], [1912.45, 'June 1912: death certificates']].forEach(function (m, i) {
        var x = xs(m[0]);
        svg.appendChild(svgEl('line', { class: 'mark', x1: x, x2: x, y1: 0, y2: y - gap }));
        if (i === 1) {
          var t = svgEl('text', { class: 'mark-t', x: x + 4, y: 10 }); t.textContent = narrow ? '1912: certificates begin' : 'June 1912: death certificates begin'; svg.appendChild(t);
        } else if (!narrow) {
          var t0 = svgEl('text', { class: 'mark-t', x: x - 4, y: 10, 'text-anchor': 'end' }); t0.textContent = m[1]; svg.appendChild(t0);
        }
      });
      for (var yr = 1880; yr <= CUTOFF_YEAR; yr += narrow ? 20 : 10) {
        var tx = svgEl('text', { x: xs(yr), y: H - 6, 'text-anchor': 'middle' }); tx.textContent = yr; svg.appendChild(tx);
        svg.appendChild(svgEl('line', { class: 'ax', x1: xs(yr), x2: xs(yr), y1: y - gap + 2, y2: y - gap + 7 }));
      }
      svg.appendChild(marks);
      box.appendChild(svg);
    }
    draw(); onResize(box, draw);
    $('table-dest').appendChild(table(['Destination', 'Bodies', 'First year', 'Last year'], rows.map(function (r) {
      var ys = sent.filter(function (e) { return (e.dest || 'board') === r[0]; }).map(function (e) { return e.year; });
      return [r[1], ys.length, ys.length ? Math.min.apply(null, ys) : '', ys.length ? Math.max.apply(null, ys) : ''];
    })));
  })();

  /* ---------- chart: age ---------- */
  (function () {
    var box = $('chart-age'); if (!box) { return; }
    var bands = [['Under 18', 0, 17], ['18 to 20', 18, 20], ['21 to 25', 21, 25], ['26 to 30', 26, 30], ['31 to 40', 31, 40], ['41 to 50', 41, 50], ['Over 50', 51, 200]];
    var max = 1;
    function rowsFor(f, who) {
      return bands.map(function (b) {
        var list = V.filter(function (e) { return f(e) && e.age !== '' && +e.age >= b[1] && +e.age <= b[2]; });
        max = Math.max(max, list.length);
        return { label: b[0], list: list, tip: who + ', ' + b[0].toLowerCase() };
      });
    }
    var rb = rowsFor(isB, 'Black'), rw = rowsFor(isW, 'White');
    var nb = count(V, function (e) { return isB(e) && e.age !== ''; }), nw = count(V, function (e) { return isW(e) && e.age !== ''; });
    panels(box, [{ title: 'Black', sub: nb + ' with an age', rows: rb }, { title: 'White', sub: nw + ' with an age', rows: rw }], max);
    $('table-age').appendChild(table(['Age', 'Black', 'White'], bands.map(function (b, i) { return [b[0], rb[i].list.length, rw[i].list.length]; })));
  })();

  /* ---------- chart: places ---------- */
  (function () {
    var box = $('chart-place'); if (!box) { return; }
    var by = {};
    V.forEach(function (e) { if (e.county) { (by[e.county] = by[e.county] || []).push(e); } });
    var top = Object.keys(by).sort(function (a, b) { return by[b].length - by[a].length || (a < b ? -1 : 1); }).slice(0, 10);
    var rows = top.map(function (k) { return { label: k, list: by[k] }; });
    stackRows(box, rows, rows.length ? rows[0].list.length : 1);
    $('table-place').appendChild(table(['City or county', 'Executed', 'Board or school', 'Other disposition', 'Unknown'], rows.map(function (r) {
      var c = tallyOf(r.list); return [r.label, r.list.length, c.sent, c.buried, c.unknown];
    })));
  })();

  /* ---------- the names ---------- */
  var sentList = ALL.filter(isY);
  (function () {
    var wall = $('namewall'); if (!wall) { return; }
    var group = null;
    sentList.forEach(function (e) {
      var g = e.year > CUTOFF_YEAR ? 'After ' + CUTOFF_YEAR : Math.floor(e.year / 10) * 10 + 's';
      if (g !== group) { group = g; wall.appendChild(el('li', { class: 'decade', text: g })); }
      var b = el('button', { type: 'button', 'data-record': e.id, 'data-list': 'sent' }, [
        el('span', { class: 'yr', text: String(e.year) }),
        el('span', { class: e.outcome === RELEASED ? 'rel' : null }, [
          document.createTextNode(e.name + ' '),
          el('span', { class: 'who', text: '(' + [e.race && e.race !== 'unknown' ? e.race : 'race not recorded', e.sex === 'Female' ? 'female' : ''].filter(Boolean).join(', ') + ')' })
        ])
      ]);
      wall.appendChild(el('li', null, [b]));
    });
  })();

  /* ---------- record dialog ---------- */
  var dlg = $('record'), recBody = $('rec-body');
  var curList = ALL, curIdx = -1;
  const featured = Array.from(document.querySelectorAll('#files .files-grid [data-record]'), a => byId[a.dataset.record]);
  function withThe(school) {
    if (/^Medical college \(unspecified\)/i.test(school)) { return 'a medical college, not named'; }
    return (/^(Medical College|University|State)/.test(school) ? 'the ' : '') + school;
  }
  const {articleCard,tabset,kindLabel} = GTDPress;
  api.articleCard = articleCard;
  /* The full return belongs with the person. Some forms also have a burial detail. */
  var CERT_KIND = { unknown:'Unclear', cremated:'Cremation', sent: 'Board or school', buried: 'Burial or removal', stored: '\u201cStored\u201d' };
  function certCard(c, opts) {
    opts = opts || {};
    var card = el('article', { class: 'cert k-' + c.kind, 'data-person': c.eid });
    card.appendChild(el('p', { class: 'cert-head' }, [el('time', { text: fmtDate(c.date) }), el('span', { class: 'cert-kind', text: CERT_KIND[c.kind] || '' })]));
    if (!opts.noName) { card.appendChild(el(opts.h || 'h3', { class: 'cert-name', text: c.name })); }
    function showPages(panel) {
      for (var i=1; i<=c.images; i++) {
        var path='img/certs/'+c.file+(i===1?'':'-p'+i)+'.jpg';
        var page=c.images>1 ? ' · Page '+i+' of '+c.images : '';
        var title=c.form+' · '+c.name+', '+fmtDate(c.date)+page;
        var size=c.sizes ? c.sizes[i-1] : [];
        var img=el('img',{src:path,alt:title,width:size[0],height:size[1],loading:'lazy',decoding:'async'});
        panel.appendChild(el('a',{class:'clip death-scan',href:path,target:'_blank',rel:'noopener',
          title:'Open full size', 'aria-label':'Open full size · '+title},[img]));
        panel.appendChild(el('div',{class:'scan-caption'},[
          el('span',{text:c.form+page}),
          el('a',{href:path,target:'_blank',rel:'noopener',text:'Full size ↗','aria-label':'Full size · '+title}),
          el('a',{href:path,download:path.split('/').pop(),text:'Save JPG','aria-label':'Save JPG · '+title})
        ]));
      }
    }
    if (c.images && c.detail) {
      var views=[
        { label:'Whole certificate', build:showPages },
        { label:'Burial line', build:function(p) {
          var wide=c.w[0]/c.w[1]>5;
          var img=el('img',{class:'cert-line'+(wide?' is-wide':''),src:'img/certs/'+c.file+'-line.jpg',
            width:c.w[0],height:c.w[1],loading:'lazy',alt:'Burial entry for '+c.name+'. Transcription below.'});
          if(wide) {
            p.appendChild(el('div',{class:'scrollx',tabindex:'0',role:'group','aria-label':'Burial entry. Scroll sideways.'},[img]));
            p.appendChild(el('p',{class:'art-note scroll-hint',text:'Scroll sideways to read the whole line.'}));
          } else p.appendChild(img);
        }}
      ];
      if (!opts.record) views.reverse();
      card.appendChild(tabset(views,'Views of the certificate'));
    } else if (c.images) {
      showPages(card);
    } else {
      card.appendChild(el('p',{class:'art-note',text:c.form+' · Transcription'}));
    }
    var dl = el('dl', { class: 'cert-dl' });
    c.lines.forEach(function (l) {
      dl.appendChild(el('div', null, [el('dt', { text: l[0] }), el('dd', null, [l[1], l[2] ? el('span', { class: 'how', text: l[2] }) : null])]));
    });
    card.appendChild(dl);
    if (c.note && !opts.noNote) { card.appendChild(el('p', { class: 'cert-note', text: c.note })); }
    if (!opts.noRecord && byId[c.eid]) {
      card.appendChild(el('div', { class: 'art-links' }, [el('button', { type: 'button', class: 'link-btn', 'data-record': c.eid, text: 'Open the case file for ' + byId[c.eid].name })]));
    }
    return card;
  }
  function dlRow(dl, label, value) {
    if (!value) { return; }
    var dd = el('dd');
    if (/^https?:\/\//.test(value)) { dd.appendChild(el('a', { href: value, rel: 'noopener', target: '_blank', text: value })); }
    else { dd.textContent = value; }
    dl.appendChild(el('div', null, [el('dt', { text: label }), dd]));
  }
  function renderRecord(e) {
    recBody.textContent = '';
    var c = cat(e);
    const story=records.story(e);
    const name=story?.preferTitle?story.title:e.name;
    const sex=e.sex==='Male'?'Man':'Woman';
    const who=[e.race==='unknown'?sex:e.race+' '+sex.toLowerCase(),e.age?'Age '+e.age:''].filter(Boolean);
    const person=[
      el('p',{class:'rec-kicker',text:'Case file · '+e.year+(e.county?' · '+e.county:'')}),
      el('h2',{id:'rec-name',text:name}),
      el('p',{class:'rec-facts',text:who.join(' · ')})
    ];
    const lead=story?el('p',{class:'story-lead',text:story.pages[0].lead}):null;
    const detail=el('dl',{class:'case-facts'});
    dlRow(detail,'Recorded offense',e.crime.replace(/\s*-\s*/g,' and '));
    dlRow(detail,'Execution',fmtDate(e.date)+' · '+e.method);
    dlRow(detail,'Locality',e.county||'Unrecorded');
    if(e.method==='Electrocution' && e.date>='1908-10-13')dlRow(detail,'Execution site','State Penitentiary, Richmond');
    const caseInfo=el('section',{class:'case-info',id:'rec-case'},[
      el('h3',{text:'The case'}),detail,
      el('p',{class:'art-note',text:'The register may list an allegation. Check the court proceedings for the conviction and sentence.'})]);
    var arts = (artsBy[e.id] || []).slice().sort(function (a,b) {return a.date.localeCompare(b.date);});
    var citations = arts.filter(a => a.chk === 'index');
    var leads = arts.filter(a => isLead(a) && a.chk !== 'index'); arts = arts.filter(function (a) { return !isLead(a); });
    var certs = certsByEid[e.id] || [], aps = appealsBy[e.id] || [];
    var nav = el('nav', { class:'source-jumps', 'aria-label':'Primary sources for '+e.name });
    function jump(target, label) {
      var button=el('button',{type:'button',text:label});
      button.onclick=function(){
        var node=recBody.querySelector(target);
        goToSource(node);
      };
      nav.appendChild(button);
    }
    var deathLabel = certs.length && /death register/i.test(certs[0].form) ? 'Death register' : 'Death certificate';
    if (e.trial || e.pardoned) jump('#rec-trial', e.pardoned?'Pardon':'Trial');
    if (story) jump('#rec-story','The story');
    if (records.hasKin(e)) jump('#rec-kin','Family');
    jump('#rec-custody','The body');
    if (certs.length) jump('#rec-death',deathLabel);
    if (arts.length) jump('#rec-news','Newspapers · '+arts.length);
    if (citations.length) jump('#rec-index','Citations · '+citations.length);
    if (aps.length) jump('#rec-court','Court · '+aps.length);
    if (records.hasFiling(e)) jump('#rec-filing','Legal request');
    if (records.hasDocs(e)) jump('#rec-documents','Archives');
    if (leads.length) jump('#rec-leads','Leads · '+leads.length);
    jump('#rec-research','Evidence notes');
    if (api.storyLink) api.storyLink(e.id,nav);
    recBody.append(el('h3',{id:'rec-custody',text:'The body'}));
    var st = el('div', { class: 'rec-status' });
    if (window.GTD_EVIDENCE.byId.get(e.id).weak) {
      st.appendChild(el('span',{class:'rec-label unknown',text:'Classification needs review'}));
      st.appendChild(el('p',{text:'Register category · '+(e.status==='Yes'?'Board or medical school':'Other disposition')}));
    } else if (c === 'sent') {
      st.appendChild(el('span',{class:'stamp',text:era(e) === 0 ? 'Medical school' : 'Board or medical school'}));
      st.appendChild(el('p',{text:e.outcome === RELEASED ? 'The Board took custody and later released the body to the family.' : e.school || e.outcome}));
    } else if (c === 'buried') {
      st.appendChild(el('span',{class:'rec-label buried',text:'Other disposition'}));
      st.appendChild(el('p',{text:e.outcome || 'See the record below.'}));
    } else {
      st.appendChild(el('span', { class: 'rec-label unknown', text: statusWord(e) }));
      st.appendChild(el('p', { text: e.outcome || 'The surviving sources leave the disposition unresolved.' }));
    }
    recBody.appendChild(st);
    const review=window.GTD_EVIDENCE.byId.get(e.id);
    if(review.note) recBody.appendChild(el('p',{class:'ev-caution',text:review.note}));
    if(review.missing) recBody.appendChild(el('p',{class:'ev-caution',text:'This entry lacks a linked death record, direct newspaper image or passage, or court entry beyond a provisional match.'}));

    var dl = el('dl', { class: 'rec-dl' });
    if (!review.bodyInNote) dlRow(dl, 'What the sources say about the body', e.body);
    dlRow(dl, 'The family', e.family);
    dlRow(dl, era(e) === 0 ? (c === 'sent' ? 'Transfer to the medical school' : 'Historical context') : 'The Board', e.board);
    if (!certs.length && /death register/i.test(e.basis)) dlRow(dl,'Source',e.basis);
    // Citations embedded in disposition summaries link to that person's article only.
    recBody.appendChild(dl);
    recBody.querySelectorAll('.rec-dl dd,.ev-caution').forEach(function(dd){
      if (dd.children.length || !/\b[AH]\d{4}\b/.test(dd.textContent)) return;
      var parts=dd.textContent.split(/(\b[AH]\d{4}\b)/g);
      dd.replaceChildren();
      parts.forEach(function(part){
        const item=(artsBy[e.id]||[]).find(a=>a.id===part);
        if(!item) {dd.append(part);return;}
        const b=el('button',{type:'button',class:'rec-ref',text:part,title:item.paper+', '+fmtDate(item.date)});
        b.onclick=()=>{
          const card=recBody.querySelector('[data-aid="'+part+'"]');
          goToSource(card);
        };
        dd.append(b);
      });
    });
    if (!dl.childNodes.length) dl.remove();

    const bodyNodes=[...recBody.children];
    recBody.replaceChildren();
    records.relatives(recBody,e);
    records.filing(recBody,e);
    if (certs.length) recBody.appendChild(el('h3',{id:'rec-death',text:deathLabel}));
    certs.forEach(function (c) {
      recBody.appendChild(certCard(c, { record:true, noName: c.name === e.name, noRecord: true }));
    });

    if (aps.length) {
      recBody.appendChild(el('h3', { id:'rec-court', text: 'Court proceedings · ' + aps.length }));
      aps.forEach(function (a) {
        var decided = a.date < '1883' ? a.date.slice(0, 4) : fmtDate(a.date);   /* early dates in the database are approximate */
        recBody.appendChild(el('div', { class: 'art' }, [
          el('p', { class: 'art-head', text: a['case'] + ', ' + a.cite }),
          el('p', { class: 'art-meta', text: (a.court || 'Supreme Court of Appeals of Virginia') + ' \u00b7 ' + decided +
            (a.kind ? ' \u00b7 ' + (a.kind === 'Own appeal' ? 'Appeal' : a.kind) : '') }),
          a.basis ? el('p', { class: 'art-note', text: /order was not read/.test(a.basis) ? 'Provisional match by name and date. The order has not been examined.' : 'Identification · ' + a.basis }) : null,
          a.note ? el('p', { class: 'art-note', text: a.note }) : null,
          el('div', { class: 'art-links' }, [el('a', { class: 'link-btn', href: a.url || 'https://www.courtlistener.com/opinion/' + a.cluster + '/opinion/', rel: 'noopener', target: '_blank', text: 'View at CourtListener' })])
        ]));
      });
    }

    records.documents(recBody,e);
    if (arts.length) recBody.appendChild(el('h3', { id:'rec-news',text:'Newspaper articles (' + arts.length + ')' }));
    if (!arts.length && !citations.length && !certs.length && !leads.length && !aps.length && !e.dc && !records.hasDocs(e)) {
      recBody.appendChild(el('p',{class:'empty-source',text:'No primary source is linked to this case file yet.'}));
    }
    arts.forEach(function (a) { recBody.appendChild(articleCard(a)); });
    if (citations.length) {
      recBody.appendChild(el('h3', { id:'rec-index', text:'Newspaper citations (' + citations.length + ')' }));
      recBody.appendChild(el('p', {class:'art-note', text:'From Kevin Hegg’s newspaper index for “Uneven Justice.” These entries give bibliographic details and research notes.'}));
      citations.forEach(a => recBody.appendChild(articleCard(a)));
    }
    if (leads.length) {
      recBody.appendChild(el('h3', { id:'rec-leads', text: 'Newspaper leads (' + leads.length + ')' }));
      recBody.appendChild(el('p', { class: 'art-note', text: 'These citations remain unverified.' }));
      leads.forEach(function (a) { recBody.appendChild(articleCard(a)); });
    }
    const notes=el('section',{class:'case-notes',id:'rec-research'},[
      el('h3',{text:'Evidence notes'}),
      el('p',{text:'Source for the disposition · '+(e.basis && e.basis!=='None' ? e.basis : 'No source specified in the register')})
    ]);
    if(review.flags.length)notes.append(el('ul',{},review.flags.map(text=>el('li',{text}))));
    notes.append(el('a',{href:'#r-'+e.id,text:'Permanent link to this case',class:'case-url'}),el('small',{text:e.id}));
    recBody.append(notes);
    compose(e,lead,person,caseInfo,nav,bodyNodes);
  }
  // One tree of evidence for both reading modes. Section links reveal the same
  // nodes, including any open transcripts and selected certificate views.
  const originalTitle=document.title;
  let sheets=[], current=0, paged=false, returnHash='', activeCase=null;
  const contents=$('rec-sections'),mode=$('rec-mode'),footer=$('rec-pages');
  function sheet(title,cls,items) {
    const n=el('section',{class:'case-sheet '+cls,'aria-label':title},items);
    n.dataset.label=title;
    recBody.append(n);
    return n;
  }
  // Split only the presentation of dated citations. Keep their text intact.
  function trialCitation(title) {
    const parts=/^(.+, )(\w+ \d{1,2}, \d{4})(, p\. .+)?$/.exec(title);
    if(!parts)return title;
    const date=el('span',{class:'source-date'},[parts[2]]);
    if(parts[3])date.append(el('span',{text:parts[3]}));
    return el('span',{},[parts[1].slice(0,-2),el('span',{class:'vh',text:', '}),date]);
  }
  function trialSection(e) {
    if (!e.trial && !e.pardoned) return null;
    const node=el('section',{class:'case-info',id:'rec-trial'},[
      el('h3',{text:e.pardoned?'Posthumous pardon · 2021':'Trial and review'})]);
    if(e.pardoned) {
      node.append(el('p',{text:e.name+' was one of the Martinsville Seven.'}));
      for(const child of $('precedent').children) node.append(child.cloneNode(true));
    }
    if(e.trial) {
      const facts=el('dl',{class:'trial-facts'});
      for(const [label,value] of e.trial.facts) dlRow(facts,label,value);
      const sources=el('div',{class:'trial-links'},[el('strong',{text:'Sources'})]);
      for(const id of e.trial.ids) {
        const a=A.find(row=>row.id===id);
        const title=a?a.paper.replace(/^The /,'').replace(/ \(.*$/,'')+', '+fmtDate(a.date)+(a.page?', p. '+a.page:''):id;
        sources.append(el('button',{type:'button',class:'link-btn','data-newspaper':id},[trialCitation(title)]));
      }
      for(const [title,href] of e.trial.links) sources.append(el('a',{
        href,rel:'noopener',target:'_blank'},[trialCitation(title)]));
      if(e.pardoned) node.append(el('h4',{text:'The trial'}));
      node.append(facts,sources);
    }
    return node;
  }
  function compose(e,lead,person,caseInfo,nav,bodyNodes) {
    const rest=[...recBody.children];
    recBody.replaceChildren();
    const cover=sheet('Overview','case-cover',[...person,nav,caseInfo,trialSection(e),lead].filter(Boolean));
    const story=records.story(e);
    records.narrative(recBody,e);
    if(story?.id==='marable') {
      const chronology=$('marable-chronology').content.cloneNode(true);
      recBody.lastElementChild.append(chronology);
    }
    const family=rest.find(n=>n.id==='rec-kin');
    const filing=rest.find(n=>n.id==='rec-filing');
    if(family) cover.append(family);
    if(filing) cover.append(filing);
    sheet('The body','case-body',bodyNodes);
    const sections=rest.filter(n=>n!==family && n!==filing);
    const notes=sections.pop();
    let group='',header=null;
    for (const node of sections) {
      if(node.matches('h3')) {header=node;group=node.textContent;continue;}
      const label=node.querySelector('.art-head,.cert-head,h3')?.textContent || group || 'Sources';
      const meta=node.querySelector('.art-meta')?.textContent.split(' · ')[0];
      const title=label+(meta?' · '+meta:'');
      const page=sheet(title,'case-source',[header,node]);
      if(!header && group && !node.id)page.dataset.group=group;
      header=null;
    }
    sheet('Evidence notes','case-end',[notes]);
    sheets=[...recBody.children];
    contents.replaceChildren(el('option',{value:'',text:'Contents',disabled:true}));
    sheets.forEach((s,i)=>{
      const label=s.dataset.label;
      contents.append(el('option',{value:String(i),text:(i+1)+' · '+label}));
    });
    contents.value='';
  }
  function currentSheet(){
    if(paged)return current;
    const edge=recBody.getBoundingClientRect().top+55;
    let i=0;
    while(i+1<sheets.length && sheets[i+1].getBoundingClientRect().top<=edge)i++;
    return i;
  }
  function displaySheet(index,focus=false) {
    current=Math.max(0,Math.min(sheets.length-1,index));
    const selected=sheets[current];
    for(const item of sheets)item.hidden=paged && item!==selected;
    dlg.classList.toggle('paged',paged);
    mode.setAttribute('aria-pressed',String(paged));
    mode.title=paged?'Read by scrolling':'Read page by page';
    mode.querySelector('span').textContent=paged?'Scroll':'Pages';
    footer.hidden=!paged;
    $('sheet-title').textContent=activeCase.name;
    $('sheet-count').textContent='Page '+(current+1)+' of '+sheets.length;
    footer.style.setProperty('--progress',((current+1)*100/sheets.length)+'%');
    contents.value='';
    for(const [dir,key] of [[-1,'prev'],[1,'next']]){
      const b=$('sheet-'+key),boundary=!sheets[current+dir],other=curList[curIdx+dir];
      b.disabled=boundary && !other;
      b.classList.toggle('cross-file',!!(boundary&&other));
      const label=(dir<0?'Previous':'Next')+(boundary&&other?' file · '+other.name:' page');
      b.title=label;
      b.setAttribute('aria-label',label);
      b.textContent=boundary&&other?(dir<0?'← File':'File →'):(dir<0?'←':'→');
    }
    recBody.scrollTop=0;
    if(focus)recBody.focus({preventScroll:true});
  }
  function goToSource(node) {
    if(!node)return;
    const s=node.closest('.case-sheet');
    const i=sheets.indexOf(s);
    if(i<0)return;
    if(paged && current!==i)displaySheet(i);
    node.tabIndex=-1;
    node.focus({preventScroll:true});
    recBody.scrollTop+=node.getBoundingClientRect().top-recBody.getBoundingClientRect().top-18;
  }
  api.goToSource=goToSource;
  function moveFile(dir,last=false){
    const entry=curList[curIdx+dir];
    if(!entry)return;
    openRecord(entry.id,curList,{paged,last});
    if(paged&&!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      recBody.animate([{opacity:.5,transform:'translateX('+(dir*15)+'px)'},{opacity:1,transform:'none'}],{duration:230});
    }
  }
  function turn(dir){
    if(sheets[current+dir])displaySheet(current+dir,true);
    else moveFile(dir,dir<0);
  }
  let caseOrigin;
  function openRecord(id,list,opts={}) {
    const e=byId[id];if(!e || !dlg)return;
    const alreadyOpen=dlg.open;
    if(!alreadyOpen)caseOrigin=document.activeElement;
    if(!alreadyOpen) returnHash=/^#(?:r-|marable$|steps$|news-)/.test(location.hash)?'':location.hash;
    curList=list?.includes?.(e)?list:ALL;
    curIdx=curList.indexOf(e);
    activeCase=e;
    paged=opts.paged??(alreadyOpen&&paged);
    renderRecord(e);
    $('rec-copy').textContent='Copy link';
    $('rec-pos').textContent=(curList===featured?'Seven Lives':curList===ALL?'File':'Result')+' '+(curIdx+1)+' / '+curList.length;
    for(const [dir,key] of [[-1,'prev'],[1,'next']]){
      const target=curList[curIdx+dir],b=$('rec-'+key);
      b.disabled=!target;
      b.title=(dir<0?'Previous':'Next')+' case file'+(target?' · '+target.name:'');
      b.setAttribute('aria-label',b.title);
    }
    if(!alreadyOpen)dlg.showModal();
    displaySheet(opts.last?sheets.length-1:(opts.page||1)-1,true);
    document.title=e.name+' · '+e.year+' · '+originalTitle;
    const hash='#r-'+id;
    if(location.hash!==hash){
      // One history entry per visit. Paging and switching files keep the return location.
      if(!alreadyOpen&&!opts.direct)history.pushState({caseVisit:true},'',hash);
      else history.replaceState(history.state,'',hash);
    }
    if(opts.chronology){
      const n=recBody.querySelector('.case-chronology');
      if(n){n.open=true;goToSource(n);}
    }
  }
  api.openRecord=openRecord;
  $("sheet-prev").onclick=()=>turn(-1);
  $("sheet-next").onclick=()=>turn(1);
  $('rec-top').onclick=()=>displaySheet(0,true);
  $('rec-prev').onclick=()=>moveFile(-1);
  $('rec-next').onclick=()=>moveFile(1);
  $('rec-close').onclick=()=>dlg.close();
  contents.onchange=()=>{
    const i=Number(contents.value);
    if(paged)displaySheet(i,true);
    else goToSource(sheets[i]);
    contents.value='';
  };
  mode.onclick=()=>{
    const i=currentSheet(),s=sheets[i];
    const offset=recBody.getBoundingClientRect().top-s.getBoundingClientRect().top;
    paged=!paged;
    displaySheet(i);
    recBody.scrollTop+=s.getBoundingClientRect().top-recBody.getBoundingClientRect().top+offset;
  };
  $('rec-copy').onclick=async function(){
    const url=new URL('index.html#r-'+activeCase.id,location.href).href;
    try{await navigator.clipboard.writeText(url);this.textContent='Copied';setTimeout(()=>{this.textContent='Copy link';},1900);}
    catch {window.prompt('Copy this case file link',url);}
  };
  dlg.addEventListener('close',()=>{
    if(dlg.open)return;
    document.title=originalTitle;
    if(location.hash==='#r-'+activeCase?.id){
      history.replaceState(null,'',location.pathname+location.search+returnHash);
    }
    recBody.replaceChildren();sheets=[];activeCase=null;
    if(caseOrigin?.isConnected && (document.activeElement===document.body || dlg.contains(document.activeElement)))caseOrigin.focus({preventScroll:true});
    caseOrigin=null;
  });
  dlg.addEventListener('click',ev=>{if(ev.target===dlg)dlg.close();});
  dlg.addEventListener('keydown',ev=>{
    if(ev.defaultPrevented||ev.altKey||ev.ctrlKey||ev.metaKey||ev.target.closest('select,input,textarea,[role="tablist"],.scrollx'))return;
    const dir=ev.key==='ArrowLeft'?-1:ev.key==='ArrowRight'?1:0;
    if(dir){ev.preventDefault();if(paged)turn(dir);else moveFile(dir);}
  });
  let touch=null;
  recBody.addEventListener('touchstart',ev=>{
    touch=paged && ev.touches.length===1&&!ev.target.closest('.scrollx,select')?ev.touches[0]:null;
  },{passive:true});
  recBody.addEventListener('touchend',ev=>{
    if(!touch||!paged||ev.touches.length||window.visualViewport?.scale>1)return;
    const dx=ev.changedTouches[0].clientX-touch.clientX,dy=ev.changedTouches[0].clientY-touch.clientY;
    touch=null;
    if(Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(dy))turn(dx<0?1:-1);
  },{passive:true});

  /* ---------- records explorer ---------- */
  var PAGE = 10, page = 0, filtered = ALL;
  var fPardon = $('f-pardon');
  var fSource = $('f-source'), q = $('q'), fStatus = $('f-status'), fRace = $('f-race'), fEra = $('f-era'), fCharge = $('f-charge'), fArt = $('f-articles'), fApp = $('f-appeal');
  function hay(e) { return ((e.id === 'anat-19320520-51083-01' ? 'Samuel Pannell ' : '') + e.name + ' ' + e.sort + ' ' + e.county + ' ' + e.crime + ' ' + e.year + ' ' + e.school + ' ' + records.searchable(e)).toLowerCase(); }
  // On small screens keep the name search, review checkbox and Clear in reach.
  const compact = window.matchMedia('(max-width:46rem)');
  let extra, toggle;
  function showFilters(open) {
    extra.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
  }
  function arrangeFilters(){
    const form=$('filters');
    if(!form)return;
    if(compact.matches && !extra){
      extra=el('div',{id:'more-filters',class:'filter-extra'});
      toggle=el('button',{type:'button',class:'filter-toggle','aria-controls':extra.id,text:'More filters'});
      toggle.onclick=()=>showFilters(extra.hidden);
      form.append(toggle,extra);
      for(const field of [fSource,fStatus,fRace,fEra,fCharge,fArt,fApp])extra.append(field.closest('label'));
      showFilters(false);
    }else if(!compact.matches && extra){
      for(const field of [fSource,fStatus,fRace,fEra,fCharge])form.insertBefore(field.closest('label'),$('pardon-review'));
      for(const field of [fArt,fApp])form.insertBefore(field.closest('label'),$('f-reset'));
      extra.remove();toggle.remove();extra=toggle=null;
    }
    updateExtra();
  }
  function updateExtra() {
    if(!extra)return;
    const count=[fStatus.value,fRace.value,fEra.value,fCharge.value,fSource.value,fArt.checked,fApp.checked].filter(Boolean).length;
    toggle.textContent=count?'More filters ('+count+' active)':'More filters';
    if(count && extra.hidden)showFilters(true);
  }
  function applyFilters() {
    updateExtra();
    var terms = (q.value || '').toLowerCase().split(/\s+/).filter(Boolean);
    var st = fStatus.value, race = fRace.value, er = fEra.value.split('-'), ch = fCharge.value, art = fArt.checked;
    if(!fPardon.checked && location.hash==='#pardon-review') history.replaceState(null,'','#records');
    filtered = ALL.filter(function (e) {
      if (fPardon.checked && !e.pardon_review) return false;
      if (st === 'Other' ? !(e.status === 'Maybe' || e.status === 'Conflicting') : (st && e.status !== st)) { return false; }
      if (race === 'other' ? (e.race === 'Black' || e.race === 'White') : (race && e.race !== race)) { return false; }
      if (er.length === 2 && (e.year < +er[0] || e.year > +er[1])) { return false; }
      if (ch === 'rape' && !e.rape) { return false; }
      if (ch === 'other' && e.rape) { return false; }
      if (art && !e.n) { return false; }
      if (fApp && fApp.checked && !appealsBy[e.id]) { return false; }
      if (fSource.value==='hegg') {
        if (!(artsBy[e.id] || []).some(a => a.hegg_ids)) return false;
      } else if (fSource.value==='state' ? !ownVa[e.id] : !records.match(fSource.value,e)) return false;
      if (terms.length) { var h = hay(e); for (var i = 0; i < terms.length; i++) { if (h.indexOf(terms[i]) < 0) { return false; } } }
      return true;
    });
    page = 0;
    renderResults();
  }
  // In the pardon review, say what the sources report about the trial.
  function trialNote(e) {
    if(!e.trial)return '';
    if(e.pardoned)return 'Already pardoned in 2021';
    const days=e.trial.days;
    return [e.trial.threat?'Mob or threat reported':'',
      days&&days<=4?'Tried '+(days===1?'the day after':days+' days after')+' arrest':''].filter(Boolean).join(' \u00b7 ');
  }
  function turnResults(direction) {
    page+=direction;
    renderResults();
    const count=$('result-count');
    count.tabIndex=-1;
    count.focus({preventScroll:true});
    count.scrollIntoView({block:'start'});
  }
  function renderResults() {
    var list = $('results'), pager = $('pager');
    if (!list) { return; }
    list.textContent = '';
    $('result-count').textContent = filtered.length === ALL.length
      ? 'All ' + ALL.length + ' case files, oldest first.'
      : plural(filtered.length, 'case file') + ' match' + (filtered.length === 1 ? 'es' : '') + '. ' + count(filtered, isY) + (filtered.length && filtered.every(function (e) { return era(e) === 0; }) ? ' linked to a medical school.' : ' linked to the Board or a school.');
    if(fPardon.checked && filtered.length){
      const mobs=filtered.filter(e=>e.trial?.threat).length;
      $('result-count').textContent=plural(filtered.length,'case file')+' in the pardon review.'+(mobs?' Sources report a mob or threat in '+mobs+'.':'')+
        (filtered.filter(e=>e.pardoned).length===7?' Governor Northam pardoned seven of these men in 2021.':'');
    }
    if (!filtered.length) {
      const empty=el('li',{class:'empty',text:'No case files match. '});
      // A filter left on should not make a person look absent from the register.
      if([fPardon,fArt,fApp].some(n=>n.checked) || [fSource,fStatus,fRace,fEra,fCharge].some(n=>n.value)){
        const all=el('button',{type:'button',class:'btn btn-quiet',text:'Search all '+ALL.length+' case files'});
        all.onclick=()=>{const text=q.value;$('filters').reset();q.value=text;applyFilters();q.focus({preventScroll:true});};
        empty.append('A filter is on. ',all);
      } else empty.append('Try a shorter search.');
      list.appendChild(empty);
    }
    filtered.slice(page * PAGE, page * PAGE + PAGE).forEach(function (e) {
      var b = el('a', { href:'#r-'+e.id, class: 'res', 'data-record': e.id, 'data-list': 'filtered' }, [
        el('span', { class: 'res-date', text: fmtDate(e.date, true) }),
        el('span', { class: 'res-name' },[e.name,records.hasStory(e)?el('small',{class:'has-story',text:'Illustrated story'}):null]),
        el('span', { class: 'res-meta' }, [[e.county, e.race && e.race !== 'unknown' ? e.race : '', e.crime].filter(Boolean).join(' \u00b7 '),
          fPardon.checked && trialNote(e) ? el('span',{class:'res-trial',text:trialNote(e)}) : null]),
        el('span', { class: 'res-side' }, [
          el('span', { class: 'st st-' + cat(e), text: (fPardon.checked ? 'Body: ' : '') + statusWord(e) }),
          e.n ? el('span', { class: 'res-n', text: plural(e.n, 'press item') }) : null
        ])
      ]);
      list.appendChild(el('li', null, [b]));
    });
    pager.textContent = '';
    var pages = Math.ceil(filtered.length / PAGE);
    if (pages > 1) {
      var prev = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Earlier', disabled: page === 0 });
      var next = el('button', { type: 'button', class: 'btn btn-quiet', text: 'Later', disabled: page >= pages - 1 });
      prev.addEventListener('click', function () { turnResults(-1); });
      next.addEventListener('click', function () { turnResults(1); });
      pager.appendChild(prev);
      pager.appendChild(el('span', { text: 'Page ' + (page + 1) + ' of ' + pages }));
      pager.appendChild(next);
    }
  }
  if (q) {
    records.coverage(applyFilters);
    fSource.append(el('option',{value:'story',text:'Illustrated stories'}));
    $('story-filter').onclick=()=>{
      $('filters').reset();fSource.value='story';applyFilters();
      fSource.focus({preventScroll:true});$('filters').scrollIntoView({block:'start'});
    };
    fSource.append(el('option',{value:'hegg',text:'Hegg’s newspaper index'}));
    fSource.append(el('option',{value:'state',text:'Virginia opinions'}));
    ['Black','White'].forEach(function(race){
      const group=ALL.filter(e=>e.race===race), n=group.filter(e=>ownVa[e.id]).length;
      const b=el('button',{type:'button',class:'court-share'},[
        el('strong',{text:race}),el('span',{text:n+' of '+group.length+' · '+pct(n,group.length)+'%'})
      ]);
      b.style.setProperty('--share',100*n/group.length+'%');
      b.onclick=()=>{
        $('filters').reset();
        fSource.value='state';fRace.value=race;
        applyFilters();
        const target=$('result-count');
        target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
      };
      $('court-bars').append(b);
    });
    [q, fPardon, fSource, fStatus, fRace, fEra, fCharge, fArt, fApp].forEach(function (n) { if (!n) { return; } n.addEventListener('input', applyFilters); if(n !== q) n.addEventListener('change', applyFilters); });
    $('filters').addEventListener('submit', function (ev) { ev.preventDefault(); });
    $('filters').addEventListener('reset', function () { setTimeout(applyFilters, 0); });
    arrangeFilters();
    compact.addListener(arrangeFilters);
    renderResults();
  }

  /* ---------- press ---------- */
  (function () {
    var list = $('presslist'), more = $('press-more'); if (!list) { return; }
    function sourceList(target, count, items) {
      if (!$(target)) return;
      const full = items.filter(a => a.reading === 'checked').length;
      const partial = items.filter(a => a.reading === 'passage').length;
      const leads = items.filter(isLead).length;
      $(count).textContent = full + ' full transcripts' + (partial ? ' · ' + partial + (partial === 1 ? ' excerpt' : ' excerpts') : '') +
        (leads ? ' · ' + leads + ' research leads' : '');
      for (const a of items.sort((a,b) => a.date.localeCompare(b.date))) {
        const label = isLead(a) ? 'Research lead' : a.reading === 'passage' ? 'Excerpt' :
          a.id === 'A0565' ? 'Full transcript with supplied readings' : 'Full transcript';
        $(target).appendChild(el('li', null, [
          el('button', { type:'button', class:'source-button', 'data-newspaper':a.id, text:a.topic }),
          el('span', { class:'art-meta', text:a.paper + ' · ' + fmtDate(a.date) + ' · ' + label })
        ]));
      }
    }
    sourceList('review-list', 'reading-count', A.filter(a => DATA.press_review?.[a.id]));
    sourceList('recovery-list', 'recovery-count', A.filter(a => a.clip.startsWith('clips/recovered-') || a.id === 'A0391'));
    const scans = new Map();
    for (const a of A) {
      if (a.clip.startsWith('clips/source-') && !scans.has(a.clip)) scans.set(a.clip,a);
    }
    sourceList('scan-list', 'scan-count', [...scans.values()]);
    var FIRST = 5, kind = 'editorial', showAll = false;
    var isEd = function (a) { return a.genre === 'Editorial' && !isLead(a); };
    var read = function (a) { return !isLead(a); };
    var groups = {
      leads: function (a) { return isLead(a) && !a.eid; },
      editorial: isEd,
      law: function (a) { return read(a) && !isEd(a) && (a.type === 'Editorial / law and policy' || a.type === 'Editorial or comment on this case'); },
      other: function (a) { return read(a) && !isEd(a) && (a.type === 'Other body (not an execution)' ||
        (!a.eid && DATA.press_review?.[a.id] && /execution/i.test(a.type) && !/Lynching/.test(a.type))); },
      lynching: function (a) { return read(a) && !isEd(a) && a.type === 'Lynching victim (not a legal execution)'; }
    };
    each('[data-press]', function (b) {
      var n = A.filter(groups[b.getAttribute('data-press')]).length;
      b.appendChild(el('span', { class: 'chip-n', text: ' ' + n }));
    });
    function draw() {
      list.textContent = '';
      var items = A.filter(groups[kind]).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      items.slice(0, showAll ? items.length : FIRST).forEach(function (a) {
        list.appendChild(el('li', null, [articleCard(a, { record: true })]));
      });
      if (more) {
        more.hidden = items.length <= FIRST;
        more.textContent = showAll ? 'Show fewer' : 'Show all ' + items.length;
      }
    }
    each('[data-press]', function (b) {
      b.addEventListener('click', function () {
        each('[data-press]', function (x) { x.classList.toggle('is-on', x === b); });
        kind = b.getAttribute('data-press'); showAll = false; draw();
      });
    });
    if (more) { more.addEventListener('click', function () { showAll = !showAll; draw(); if (!showAll) { $('press').scrollIntoView(); } }); }
    draw();
  })();

  /* ---------- death certificates ---------- */
  (function () {
    var box = $('certs'); if (!box) { return; }
    function draw(mode) {
      box.textContent = '';
      CERTS.filter(function (c) { return mode === 'all' || (mode === 'key' ? c.key : c.kind === mode); })
        .forEach(function (c) { box.appendChild(certCard(c)); });
    }
    each('[data-certs]', function (b) {
      b.addEventListener('click', function () {
        each('[data-certs]', function (x) { x.classList.toggle('is-on', x === b); });
        draw(b.getAttribute('data-certs'));
      });
    });
    draw('key');
  })();
  each('[data-cert]', function (n) {
    var c = certBy[n.getAttribute('data-cert')];
    if (c) { n.appendChild(certCard(c, { noRecord: true, noNote: true, h: 'h4' })); }
  });

  /* ---------- newspaper evidence beside the story ---------- */
  function proofInto(box, id, max) {
    if (box.firstChild) { return; }
    var arts = (artsBy[id] || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    if (!arts.length) { return; }
    arts = arts.filter(a => a.chk !== 'index');
    if (!arts.length) return;
    var shown = arts;
    if (arts.length > max) {   /* prefer articles that have a clipping, then keep date order */
      shown = arts.filter(function (a) { return a.clip; }).concat(arts.filter(function (a) { return !a.clip; })).slice(0, max)
        .sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    }
    box.appendChild(el('p', { class: 'proof-h', text: 'Newspaper evidence' }));
    shown.forEach(function (a) { box.appendChild(articleCard(a)); });
    if (arts.length > shown.length) { box.appendChild(el('p', { class: 'art-note', text: (arts.length - shown.length) + ' more in the case file.' })); }
  }
  function lazyProof(box, id, max) {
    var d = box.closest ? box.closest('details') : null;
    if (!d) { proofInto(box, id, max); return; }
    d.addEventListener('toggle', function () { if (d.open) { proofInto(box, id, max); } });
    if (d.open) { proofInto(box, id, max); }
  }
  each('.tl-body > [data-record]', function (b) {
    var box = el('div', { class: 'proof' });
    b.parentNode.insertBefore(box, b);
    lazyProof(box, b.getAttribute('data-record'), 2);
  });
  /* <div data-articles="A0270,A0271"> draws those articles, whoever they are about */
  each('[data-articles]', function (box) {
    box.classList.add('proof');
    var ids = (box.getAttribute('data-articles') || '').split(',').map(function (x) { return x.trim(); });
    var fill = function () {
      if (box.firstChild) { return; }
      var arts = A.filter(function (a) { return ids.indexOf(a.id) >= 0; });
      if (!arts.length) { return; }
      box.appendChild(el('p', { class: 'proof-h', text: 'Newspaper evidence' }));
      arts.forEach(function (a) { box.appendChild(articleCard(a)); });
    };
    var d = box.closest ? box.closest('details') : null;
    if (!d) { fill(); return; }
    d.addEventListener('toggle', function () { if (d.open) { fill(); } });
    if (d.open) { fill(); }
  });
  each('[data-proof]', function (box) {
    box.classList.add('proof');
    lazyProof(box, box.getAttribute('data-proof'), parseInt(box.getAttribute('data-max'), 10) || 3);
  });

  /* ---------- expandable text ---------- */
  each('[data-fold-all]', function (b) {
    var first = b.textContent;
    b.addEventListener('click', function () {
      var box = document.querySelector(b.getAttribute('data-fold-all'));
      if (!box) { return; }
      var open = b.getAttribute('aria-pressed') !== 'true';
      Array.prototype.forEach.call(box.querySelectorAll('details'), function (d) { if (!d.classList.contains('tableview')) { d.open = open; } });
      b.setAttribute('aria-pressed', open ? 'true' : 'false');
      b.textContent = open ? 'Close all' : first;
    });
  });
  // Fold exhibits on phones and tablets after their charts have been measured. Keep the
  // original nodes and listeners, including the targets of deep links.
  const narrow=window.matchMedia('(max-width:60rem)');
  const foldSections=[
    ['#files .files-grid','Explore the six illustrated stories'],
    ['#executions-by-year','Execution map and yearly totals'],
    ['[aria-labelledby="comparison-heading"] .charts','Charts by race and offense'],
    ['#card-flow,#card-race','Custody by recorded offense and race'],
    ['#card-era','Racial disparities before and after 1908'],
    ['#family-claims','When families asked for the body'],
    ['#dignity .gallery','Three dissecting club photographs'],
    ['#card-session','Compare photographs with school years'],
    ['#overview .source-figure','Decade chart and evidence by period']
  ];
  const openFolds=new Set();
  function arrangeExhibits() {
    if(!narrow.matches){
      each('details.phone-fold',function(d){ d.firstElementChild.remove(); d.replaceWith(...d.children); });
      return;
    }
    for(const [selector,label] of foldSections){
      const nodes=Array.from(document.querySelectorAll(selector));
      if(!nodes.length || nodes[0].closest('.phone-fold'))continue;
      const d=el('details',{class:'phone-fold'},[el('summary',{text:label})]);
      const keepOpen=openFolds.has(selector) || nodes.some(node=>node.contains(document.activeElement));
      nodes[0].before(d);
      d.append(...nodes);
      if(keepOpen)d.open=true;
      d.addEventListener('toggle',()=>{
        if(!d.isConnected)return;
        openFolds[d.open?'add':'delete'](selector);
        if(d.open)window.dispatchEvent(new Event('resize'));
        window.dispatchEvent(new Event('scroll'));
      });
    }
    reveal(location.hash.slice(1));
  }
  arrangeExhibits();
  narrow.addListener(arrangeExhibits);
  function reveal(id) {
    var n = id && $(id);
    if(id==='files'||id==='overview'){
      const panel=n?.querySelector('.phone-fold');
      if(panel)panel.open=true;
    }
    while (n) { if (n.tagName === 'DETAILS') { n.open = true; } n = n.parentElement; }
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
    if (!a) return;
    reveal(a.hash.slice(1));
    if(['#pardon-review','#find-person'].includes(a.hash) && location.hash===a.hash && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey){
      ev.preventDefault();
      fromHash();
    }
  });

  /* ---------- timeline: an entry for every editorial and letter ---------- */
  (function () {
    var tl = $('tl'); if (!tl) { return; }
    function key(text) {   /* 'October 10, 1903' -> '1903-10-10'; 'After 1948' sorts last */
      if (/^after/i.test(text)) { return '9999'; }
      var y = (text.match(/\d{4}/) || ['0000'])[0], mo = 0, d = 0;
      MONTHS.forEach(function (m, i) { if (!mo && text.indexOf(m) >= 0) { mo = i + 1; } });
      var dm = text.match(/[a-z] (\d{1,2}),/); if (dm) { d = +dm[1]; }
      return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
    }
    var items = Array.prototype.slice.call(tl.children);
    items.forEach(function (li) { var t = li.querySelector('time'); li._key = t ? key(t.textContent) : '0000'; });
    var shown = {};
    each('#tl [data-article]', function (li) { shown[li.getAttribute('data-article')] = 1; });
    var onTimeline = {};   /* one entry for an editorial even when the sheet lists it once for each person it names */
    A.filter(function (a) { return a.genre === 'Editorial' && !a.chk && !shown[a.id] && !/^no$/i.test(a.head || ''); })
      .sort(function (a, b) { return a.date < b.date ? -1 : 1; })
      .filter(function (a) { var k = a.paper + '|' + a.date + '|' + a.page; if (onTimeline[k]) { return false; } onTimeline[k] = true; return true; })
      .forEach(function (a) {
        var topic = a.topic && a.topic.indexOf(': ') > 0 ? a.topic.slice(a.topic.indexOf(': ') + 2) : a.topic;
        var title = a.head || (topic && !/^[\[(]/.test(topic) ? topic : a.paper.replace(/ \(.*/, '') + ' on the law');
        var body = el('div', { class: 'tl-body' });
        var d = el('details', null, [
          el('summary', null, [el('time', { text: fmtDate(a.date) }), el('span', { class: 'tag', text: (kindLabel(a) === 'Editorial' ? 'Editorial' : 'Letter') + ' \u00b7 ' + a.paper.replace(/ \(.*/, '') }), el('h3', { text: title })]),
          body
        ]);
        d.addEventListener('toggle', function () { if (d.open && !body.firstChild) { body.appendChild(articleCard(a, { record: true })); } });
        var li = el('li', { class: 'tl-item tl-auto', 'data-kind': 'editorial', 'data-article': a.id }, [d]);
        li._key = a.date;
        var before = null;
        for (var i = 0; i < items.length; i++) { if (items[i]._key > li._key) { before = items[i]; break; } }
        tl.insertBefore(li, before);
        items.splice(before ? items.indexOf(before) : items.length, 0, li);
      });
  })();

  /* ---------- timeline filter ---------- */
  each('[data-tl]', function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-tl');
      each('[data-tl]', function (x) { x.classList.toggle('is-on', x === b); });
      each('.tl-item', function (li) { li.hidden = !(k === 'all' || li.getAttribute('data-kind') === k); });
    });
  });

  /* ---------- open a record from anywhere on the page ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-record]') : null;
    if (!b) { return; }
    if (b.tagName === 'A') { if(ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); }
    if (b.closest('.press-reader')) b.closest('.press-reader').close();
    var which = b.getAttribute('data-list');
    const group=b.closest('.files-grid,#annual,#life-list');
    if(group){openRecord(b.dataset.record,group.matches('.files-grid') ? featured : Array.from(group.querySelectorAll('[data-record]'),a=>byId[a.dataset.record]));return;}
    openRecord(b.getAttribute('data-record'), which === 'sent' ? sentList : which === 'filtered' ? filtered : ALL);
  });
  each('[data-record]', function (b) { if (!byId[b.getAttribute('data-record')]) { b.hidden = true; } });
  function fromHash(ev) {
    var h = location.hash || '';
    const listLink=['#pardon-review','#find-person','#records'].includes(h);
    // Going back from a case file returns to the same page of the same list.
    if(listLink && dlg.open && /#r-/.test(ev?.oldURL||'')){dlg.close();return;}
    if (/^#(circulation$|press-title$|pn-|wire)/.test(h)) return location.replace('press-network.html'+h);
    if (h==='#ev-rates') return location.replace('ai.html'+h);
    if (h==='#records' && fPardon.checked && /#pardon-review$/.test(ev?.oldURL||'')) {
      fPardon.checked=false;
      applyFilters();
    }
    if (h==='#pardon-review' || h==='#find-person') {
      if(dlg.open) dlg.close();
      $('filters').reset();
      fPardon.checked=h==='#pardon-review';
      applyFilters();
      if(extra)showFilters(false);
      // An initial fragment jump can run after the scripts and steal focus.
      const align=()=>requestAnimationFrame(()=>{
        if(location.hash!==h)return;
        (fPardon.checked?fPardon:q).focus({preventScroll:true});
        const target=innerHeight<640 && fPardon.checked ? $('pardon-review') : $('filters');
        target.scrollIntoView({block:'start'});
      });
      if(document.readyState==='complete')align();
      else window.addEventListener('load',align,{once:true});
      return;
    }
    if(h==='#pardons-2021'){
      $('pardons-2021').querySelector('details').open=true;
      $('pardons-2021').hidden=false;
      reveal('pardons-2021');
      $('pardons-2021').scrollIntoView({block:'start'});
    }
    const m=/^#r-([\w-]+)(?:\/page\/(\d+))?$/.exec(h);
    if(m && byId[m[1]]) {
      if(dlg.open&&activeCase?.id===m[1]&&!m[2])return;
      const list=m[2]&&featured.includes(byId[m[1]])?featured:ALL;
      openRecord(m[1],list,{direct:true,paged:!!m[2],page:Number(m[2])});
      return;
    }
    if(['#marable','#steps','#marable-h'].includes(h)){
      openRecord('anat-18960703-51147-01',ALL,{direct:true,chronology:h==='#steps'});
      return;
    }
    if(dlg.open)dlg.close();
    if (h.startsWith('#news-')) { GTDPress.show(h.slice(6)); return; }
    if(h.length>1)reveal(h.slice(1));
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();

  /* ---------- top bar: the section being read, and the two-row menu on narrow screens ---------- */
  (function () {
    var links = [], ticking = false, current = null;
    each('.nav a', function (a) {
      var h = a.getAttribute('href'), s = h.charAt(0) === '#' ? $(h.slice(1)) : null;
      if (s || h.charAt(0) !== '#') { links.push([a, s]); }   /* a link to another page has no section to follow */
    });
    var bar = $('topbar'), btn = $('here'), menu = $('menu');
    var label = btn && btn.querySelector('.here-label');
    var groups = [], gBtn = {}, picked = null, mark = null, secs = null, openedAt = 0, scrim = null;
    function groupOf(a) { return a.getAttribute('data-group') || 'More'; }
    function labelOf(a) { return a.getAttribute('data-label') || a.textContent; }
    links.forEach(function (l) { if (groups.indexOf(groupOf(l[0])) < 0) { groups.push(groupOf(l[0])); } });

    function placeMark() {
      var b = gBtn[picked]; if (!b || !mark || menu.hidden) { return; }
      mark.style.setProperty('--x', b.offsetLeft + 'px');
      mark.style.setProperty('--y', b.offsetTop + 'px');
      mark.style.setProperty('--h', b.offsetHeight + 'px');
      mark.style.setProperty('--w', b.offsetWidth);
    }
    /* show one part's sections in the second row; it slides in from the side the reader is moving toward */
    function pick(g, animate) {
      var dir = picked && groups.indexOf(g) < groups.indexOf(picked) ? -1 : 1, changed = g !== picked;
      picked = g;
      groups.forEach(function (x) { gBtn[x].setAttribute('aria-pressed', x === g ? 'true' : 'false'); });
      secs.textContent = '';
      links.forEach(function (l) {
        if (groupOf(l[0]) !== g) { return; }
        var a = el('a', { class: 'ms' + (l[0] === current ? ' is-here' : ''), href: l[0].getAttribute('href'), text: labelOf(l[0]) });
        if (l[0] === current) { a.setAttribute('aria-current', 'true'); }
        a.addEventListener('click', function () { close(); });
        secs.appendChild(a);
      });
      secs.classList.remove('swap');
      if (animate && changed) { secs.style.setProperty('--dir', dir); void secs.offsetWidth; secs.classList.add('swap'); }
      placeMark();
    }
    function open() {
      menu.hidden = false; scrim.hidden = false; btn.setAttribute('aria-expanded', 'true'); openedAt = window.pageYOffset;
      picked = null; pick(current ? groupOf(current) : groups[0], false);
    }
    function close(focus) {
      if (!menu || menu.hidden) { return; }
      menu.hidden = true; scrim.hidden = true; btn.setAttribute('aria-expanded', 'false');
      if (focus) { btn.focus(); }
    }
    if (btn && menu && groups.length) {
      var rowG = el('div', { class: 'menu-row menu-groups', role: 'group', 'aria-label': 'Parts of the site' });
      groups.forEach(function (g) {
        var b = el('button', { type: 'button', class: 'mg', 'aria-pressed': 'false', text: g });
        b.addEventListener('click', function () { pick(g, true); });
        gBtn[g] = b; rowG.appendChild(b);
      });
      mark = el('span', { class: 'menu-mark', 'aria-hidden': 'true' }); rowG.appendChild(mark);
      secs = el('div', { class: 'menu-row menu-secs' });
      menu.appendChild(rowG); menu.appendChild(secs);
      scrim = el('div', { class: 'scrim', hidden: true }); document.body.appendChild(scrim);
      btn.addEventListener('click', function (ev) { ev.stopPropagation(); if (menu.hidden) { open(); } else { close(); } });
      document.addEventListener('click', function (ev) { if (!menu.hidden && !bar.contains(ev.target)) { close(); } });
      document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !menu.hidden) { close(true); } });
      window.addEventListener('resize', placeMark);
    }

    function update() {
      ticking = false;
      var top = window.pageYOffset, room = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) { bar.style.setProperty('--p', room > 0 ? Math.min(1, top / room).toFixed(4) : 0); }
      if (menu && !menu.hidden && Math.abs(top - openedAt) > 60) { close(); }
      var mid = window.innerHeight * 0.4, here = null;
      links.forEach(function (l) { if (l[1] && l[1].getClientRects().length && l[1].getBoundingClientRect().top <= mid) { here = l[0]; } });
      if (here === current) { return; }
      current = here;
      /* the wide row has no link for a menu-only section, so it marks the one before it */
      var shown = here, i = links.length;
      while (shown && shown.hasAttribute('data-menu-only')) {
        while (i-- && links[i][0] !== shown) { /* find it */ }
        shown = i > 0 ? links[i - 1][0] : null; i = links.length;
      }
      links.forEach(function (l) { l[0].classList.toggle('is-here', l[0] === shown); });
      if (shown) {
        var nav = shown.parentNode;
        if (nav.scrollWidth > nav.clientWidth) { nav.scrollLeft = shown.offsetLeft - nav.offsetLeft - 24; }
      }
      if (label) {
        var text = here ? labelOf(here) : 'Contents';
        if (label.textContent !== text) { label.textContent = text; label.classList.remove('flip'); void label.offsetWidth; label.classList.add('flip'); }
      }
      groups.forEach(function (g) { if (gBtn[g]) { gBtn[g].classList.toggle('is-here', !!here && groupOf(here) === g); } });
      if (menu && !menu.hidden) { pick(picked, false); }
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  })();

  /* ---------- Markdown export of the page gets every record, not just this page of results ---------- */
  window.addEventListener('claude:export', function (ev) {
    try {
      ev.detail.setRows('#results', ALL.map(function (e) {
        return { Date: e.date, Name: e.name, 'County or city': e.county, Race: e.race, Charge: e.crime, Body: statusWord(e), Destination: e.school, 'What the sources say': e.body };
      }));
    } catch (err) { /* not in that viewer */ }
  });
  /* Full historical register: a separate denominator from the Board-era comparisons. */
  (function () {
    var box = $('full-register-bars'), target = $('full-register-table');
    if (!box || !target) return;
    var bins = [];
    for (var y=1860;y<=1960;y+=10) {
      var items=ALL.filter(function(e){return e.year>=y && e.year<y+10;});
      var label=Math.max(y,1865)+'–'+Math.min(y+9,1962);
      bins.push({label:label,counts:tallyOf(items),total:items.length});
    }
    var maximum=Math.max.apply(null,bins.map(function(b){return b.total;}))||1;
    box.appendChild(el('div',{class:'legend','data-legend':'outcome'},[
      el('span',{class:'key'},[el('i',{class:'sw c-sent'}),' Board or school']),
      el('span',{class:'key'},[el('i',{class:'sw c-buried'}),' Other disposition']),
      el('span',{class:'key'},[el('i',{class:'sw c-unknown'}),' Unknown or disputed'])]));
    bins.forEach(function(b){
      var track=el('div',{class:'full-register-track','aria-hidden':'true'},CATS.map(function(k){return el('span',{class:'c-'+k,style:'width:'+100*b.counts[k]/maximum+'%'});}));
      const row=el('button',{type:'button',class:'full-register-row'},[el('span',{text:b.label}),track,el('span',{class:'full-register-total',text:String(b.total)}),
        el('span',{class:'vh',text:' case files. '+b.counts.sent+' Board or school, '+b.counts.buried+' other disposition, '+b.counts.unknown+' unknown. View them.'})]);
      row.onclick=()=>{
        $('filters').reset();
        fEra.value=b.label.replace('–','-');
        applyFilters();
        fEra.focus({preventScroll:true});
        $('filters').scrollIntoView({block:'start'});
      };
      box.append(row);
    });
    target.appendChild(table(['Period','Executed','Board or school','Other disposition','Unknown / disputed'],bins.map(function(b){return [b.label,b.total,b.counts.sent,b.counts.buried,b.counts.unknown];})));
  })();
})();
