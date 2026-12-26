/* mob.html and the short section on index.html. Data: data/mob.js, written by tools/build_mob.py. */
(function () {
  'use strict';
  const D = window.GTD_MOB, $ = id => document.getElementById(id), NS = 'http://www.w3.org/2000/svg';
  if (!D) { return; }
  const MONTHS = 'January February March April May June July August September October November December'.split(' ');
  function node(tag, text, cls) { const n = document.createElement(tag); if (text) { n.textContent = text; } if (cls) { n.className = cls; } return n; }
  function svg(tag, a, text) { const n = document.createElementNS(NS, tag); Object.entries(a || {}).forEach(([k, v]) => n.setAttribute(k, v)); if (text) { n.textContent = text; } return n; }
  function day(s) { const p = s.split('-').map(Number); return p[2] ? MONTHS[p[1] - 1] + ' ' + p[2] + ', ' + p[0] : p[1] ? MONTHS[p[1] - 1] + ' ' + p[0] : String(p[0]); }
  const P = D.people.map(([id, name, date, race, crime]) => ({ id, name, date, race, crime, year: +date.slice(0, 4), rape: /Rape/.test(crime), threat: D.threat[id], fx: D.effects[id] || {} }));
  const T = P.filter(p => p.threat), TRIAL = ['rush', 'lawyer', 'refused', 'jury', 'mercy', 'confession'];
  const KINDS = [['moved', 'Taken to another jail or hidden'], ['guard', 'Soldiers or a special guard at the jail or court'], ['rush', 'Trial rushed'],
    ['lawyer', 'No lawyer, or one found at the last minute'], ['jury', 'Jury decided under a threat about its verdict'], ['refused', 'Judge refused to move or delay the trial'],
    ['mercy', 'Appeal or plea for mercy met with the mob'], ['confession', 'Statement made after a rope or a threat']];
  const has = k => T.filter(p => p.fx[k]);
  const pct = (a, b) => Math.round(100 * a / b);

  document.querySelectorAll('[data-mob]').forEach(n => {
    const t = D.totals, all = P.length;
    n.textContent = { n: P.filter(p => p.threat).length, all, threatened: t.threatened, lynched: t.lynched,
      added: P.filter(p => p.threat && (p.threat.art || p.threat.new)).length,
      any: T.filter(p => Object.keys(p.fx).length).length, none: T.filter(p => !Object.keys(p.fx).length).length,
      trial: T.filter(p => TRIAL.some(k => p.fx[k])).length, trialblack: T.filter(p => p.race === 'Black' && TRIAL.some(k => p.fx[k])).length,
      tblack: T.filter(p => p.race === 'Black').length, exthr: t.executed_threatened, later: t.later_lynched, rest: t.threatened - t.executed_threatened - t.later_lynched,
      ...Object.fromEntries(KINDS.map(([k]) => ['k-' + k, has(k).length])),
      lynpct: pct(t.lynched_black, t.lynched), thrpct: pct(t.threatened_black, t.threatened_race_known),
      exepct: pct(P.filter(p => p.race === 'Black').length, all),
      rapeyes: P.filter(p => p.rape && p.race === 'Black' && p.year <= 1932 && p.threat).length,
      rapeall: P.filter(p => p.rape && p.race === 'Black' && p.year <= 1932).length }[n.dataset.mob];
  });

  /* ---------- kinds of effect ---------- */
  function bar(label, n, all, href, cls) {
    const el = node('div', null, 'mob-bar' + (cls ? ' ' + cls : '')), t = node('p'), name = node(href ? 'a' : 'span', label); if (href) { name.href = href; }
    t.append(name, node('b', `${n} of ${all}, ${pct(n, all)}%`)); const track = node('div'), fill = node('i'); fill.style.width = 100 * n / all + '%'; track.append(fill); el.append(t, track); return el;
  }
  if ($('mob-kinds')) {
    const page = document.querySelector('.mob-page') ? '' : 'mob.html';
    [['What officials did to hold off the mob', KINDS.slice(0, 2), 'is-hold'], ['What happened to the trial, the appeal or the plea for mercy', KINDS.slice(2), '']].forEach(([h, L, cls]) => {
      const g = node('div', null, 'mob-group'); g.append(node('h4', h));
      L.forEach(([k, label]) => g.append(bar(label, has(k).length, T.length, page + '#k-' + k, cls))); $('mob-kinds').append(g);
    });
  }
  function source(s) {
    /* A site article is linked, "case file" points at the name above, and anything else is a citation. */
    const out = document.createDocumentFragment();
    s.split('; ').forEach((x, i) => {
      if (i) { out.append('; '); }
      if (/^[AH]\d{4}$/.test(x)) { const a = node('a', 'newspaper report'); a.href = 'index.html#news-' + x; out.append(a); }
      else { out.append(x === 'case file' ? 'sources in the case file' : x); }
    });
    return out;
  }
  document.querySelectorAll('[data-kind-list]').forEach(box => {
    const L = has(box.dataset.kindList), d = node('details', null, 'tableview'), ul = node('ul', null, 'mob-names'); d.append(node('summary', L.length > 2 ? `See all ${L.length} people and the sources` : 'See the people and the sources'), ul);
    L.forEach(p => { const li = node('li'), a = node('a', p.name), s = node('small', `Executed ${day(p.date)} · `); a.href = 'index.html#r-' + p.id; s.append(source(p.fx[box.dataset.kindList])); li.append(a, s); ul.append(li); });
    box.append(d);
  });
  if ($('mob-outcome')) {
    const t = D.totals; [['Executed by Virginia', t.executed_threatened], ['Lynched after the threat', t.later_lynched], ['Another outcome, or not traced yet', t.threatened - t.executed_threatened - t.later_lynched, 'is-hold']]
      .forEach(([l, n, c]) => $('mob-outcome').append(bar(l, n, t.threatened, '', c)));
  }

  /* ---------- one dot per person ---------- */
  const box = $('mob-dots'); let kind = '', chosen = 0;
  const shown = p => !kind || (kind === 'rape') === p.rape;
  function dots() {
    box.replaceChildren();
    const wide = matchMedia('(min-width:48rem)').matches, spans = wide ? [[1880, 1962]] : [[1880, 1921], [1922, 1962]], C = 9;
    spans.forEach(([a, b]) => {
      const by = {}; P.filter(shown).forEach(p => { (by[p.year] = by[p.year] || []).push(p); });
      const top = Math.max(...P.filter(p => p.year >= a && p.year <= b).reduce((m, p) => m.set(p.year, (m.get(p.year) || 0) + 1), new Map()).values());
      const H = top * C + 6, W = (wide ? 83 : 42) * C, s = svg('svg', { class: 'mob-svg', viewBox: `0 0 ${W} ${H + 18}`, role: 'group', 'aria-label': `Executions by year, ${a} to ${b}` });
      for (let y = a; y <= b; y++) {
        const L = (by[y] || []).slice().sort((x, z) => !!z.threat - !!x.threat), x = (y - a) * C;
        L.forEach((p, i) => s.append(svg('circle', { cx: x + C / 2, cy: H - C / 2 - i * C, r: 3.7, class: p.threat ? 'yes' : 'no' })));
        if (y % 10 === 0 && y < b) { s.append(svg('text', { x: x, y: H + 14 }, String(y))); }
        if (L.length) {
          const r = svg('rect', { x, y: 0, width: C, height: H, class: 'col', role: 'button', tabindex: 0, 'aria-pressed': y === chosen, 'data-year': y,
            'aria-label': `${y}: ${L.length} executed, ${L.filter(p => p.threat).length} threatened with lynching first` });
          r.addEventListener('click', () => pick(y));
          r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(y); } });
          s.append(r);
        }
      }
      s.append(svg('line', { x1: 0, x2: W, y1: H, y2: H, class: 'base' })); box.append(s);
    });
  }
  function pick(y) {
    chosen = y; box.querySelectorAll('.col').forEach(c => c.setAttribute('aria-pressed', +c.dataset.year === y)); list();
  }
  function list() {
    const out = $('mob-year'), L = P.filter(p => p.year === chosen && shown(p)).sort((a, b) => !!b.threat - !!a.threat || a.date.localeCompare(b.date));
    out.replaceChildren();
    const h = node('h3', L.length ? `${chosen}: ${L.length} executed, ${L.filter(p => p.threat).length} threatened with lynching first` : 'Select a year'); out.append(h);
    if (!L.length) { return; }
    const ul = node('ul');
    L.forEach(p => {
      const li = node('li', null, p.threat ? 'is-yes' : ''), a = node('a', p.name); a.href = 'index.html#r-' + p.id;
      li.append(a, node('small', `Executed ${day(p.date)} · ${p.crime}`));
      if (p.threat) {
        const t = p.threat;
        li.append(node('small', t.first ? `Threat reported ${day(t.first)}${t.place ? ', ' + t.place : ''}` : 'A mob or a threat was reported during the case'));
        const s = node('small', 'Source: ' + (t.cite.length ? t.cite.join('; ') : t.art ? '' : t.src.join('; ')));
        if (t.art) { const n = node('a', 'newspaper report'); n.href = 'index.html#news-' + t.art; s.append(n); }
        li.append(s);
      }
      ul.append(li);
    });
    out.append(ul);
  }
  if (box) {
    document.querySelectorAll('.mob-filter button').forEach(b => b.addEventListener('click', () => {
      kind = b.dataset.kind; document.querySelectorAll('.mob-filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); dots(); list();
    }));
    matchMedia('(min-width:48rem)').addEventListener('change', dots);
    chosen = 1902; dots(); list();
  }

  /* ---------- shares ---------- */
  if ($('mob-bars')) {
    [['Black men executed for rape or attempted rape', p => p.race === 'Black' && p.rape], ['Black people executed for other crimes', p => p.race === 'Black' && !p.rape],
      ['White people executed for other crimes', p => p.race === 'White' && !p.rape]].forEach(([label, f]) => {
      const L = P.filter(p => p.year <= 1932 && f(p)); $('mob-bars').append(bar(label, L.filter(p => p.threat).length, L.length));
    });
  }

  /* ---------- three charts on one scale ---------- */
  const five = (pairs, y) => pairs.reduce((n, [k, v]) => n + (k >= y && k < y + 5 ? v : 0), 0);
  const years = []; for (let y = 1880; y < 1965; y += 5) { years.push(y); }
  const ex = Object.entries(P.reduce((m, p) => { m[p.year] = (m[p.year] || 0) + 1; return m; }, {})).map(([y, n]) => [+y, n]);
  const S = [['People lynched', D.lynched], ['People threatened with lynching', D.threatened], ['People executed', ex]].map(([n, d]) => [n, years.map(y => five(d, y))]);
  const host = $('mob-chart');
  if (host) {
    const W = 380, C = W / years.length, max = Math.max(...S.flatMap(s => s[1])), U = 100 / max, X = y => (y - 1880) / 5 * C;
    const label = S.map(([n, v]) => { const m = Math.max(...v), i = v.indexOf(m); return `${n}: most in ${years[i]} to ${years[i] + 4}, ${m}`; }).join('. ');
    const s = svg('svg', { class: 'mob-svg', viewBox: `0 0 ${W} 446`, role: 'img', 'aria-label': 'Counts for each five years. ' + label + '.' }); s.style.maxWidth = '46rem';
    [[1894, '1894 law'], [1908, '1908 electric chair']].forEach(([y, t], i) => {
      s.append(svg('line', { class: 'mark', x1: X(y), x2: X(y), y1: 20, y2: 428 }), svg('text', { x: i ? X(y) - 4 : X(y) + 4, y: 12, 'text-anchor': i ? 'start' : 'end' }, t));
    });
    S.forEach(([n, v], k) => {
      const base = 150 + k * 139, m = Math.max(...v), i = v.indexOf(m);
      v.forEach((q, j) => { if (q) { s.append(svg('rect', { x: j * C + 1.5, y: base - q * U, width: C - 3, height: q * U, class: j === i ? 'yes' : 'no' })); } });
      s.append(svg('line', { x1: 0, x2: W, y1: base, y2: base, class: 'base' }));
      s.append(svg('text', { x: W, y: base - 72, 'text-anchor': 'end', class: 'big' }, n), svg('text', { x: W, y: base - 55, 'text-anchor': 'end' }, `most: ${m}, ${years[i]}–${String(years[i] + 4).slice(2)}`));
    });
    [1880, 1900, 1920, 1940].forEach(y => s.append(svg('text', { x: X(y), y: 443 }, String(y)))); s.append(svg('text', { x: W, y: 443, 'text-anchor': 'end' }, '1964'));
    host.append(s);
    if ($('mob-table')) {
      const t = node('table'), hr = node('tr'); ['Years', 'Lynched', 'Threatened', 'Executed'].forEach(x => { const th = node('th', x); th.scope = 'col'; hr.append(th); }); t.append(hr);
      years.forEach((y, i) => { const r = node('tr'); [`${y}–${String(y + 4).slice(2)}`, ...S.map(q => String(q[1][i]))].forEach(x => r.append(node('td', x))); t.append(r); });
      $('mob-table').append(t);
    }
  }
})();
