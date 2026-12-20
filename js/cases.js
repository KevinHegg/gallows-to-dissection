/* Case files: single cases, one sheet per screen.
   The words of each file are written here, in FILES. Facts on a cover, clippings and transcriptions
   are read from data/site-data.js by ID, so they follow the comprehensive master.
   Every quotation must be copied from the page it cites. See README, "Case files". */
(function () {
  'use strict';
  var D = window.GTD_DATA || { executions: [], articles: [] };
  var CUTOFF = 1948;
  var exById = {}, artById = {};
  D.executions.forEach(function (e) { exById[e.id] = e; });
  D.articles.forEach(function (a) { artById[a.id] = a; });

  var PLANET = 'Richmond Planet, August 28, 1897, page 1';
  var HEGG = 'Kevin Hegg, \u201cUneven Justice\u201d';

  var FILES = [
    {
      id: 'law', title: 'The law', when: '1884',
      pages: [
        { t: 'cover', kicker: 'File 1', title: 'The law', lines: ['Virginia, 1884'],
          lead: 'How the state came to own the bodies of the people it executed.' },
        { t: 'text', h: 'A supply of bodies', p: [
          'In the nineteenth century a medical school needed corpses to teach anatomy, and almost no one gave a body willingly. Virginia\u2019s schools bought from grave robbers. The graves they opened were mostly those of Black Richmonders and the poor.',
          'In 1884 the General Assembly answered the anger at grave robbing with a law. It gave the anatomy professors a lawful supply: the dead whom no one claimed, and the bodies of the executed. It took away the family\u2019s right to object.' ] },
        { t: 'pic', img: 'img/acts-1884-chapter-48.jpg', iw: 584, ih: 406,
          alt: 'Printed text of Chapter 48 of the Virginia Acts of 1883-84.',
          cap: '\u201cAn ACT to promote Medical Science, and to protect Graves and Cemeteries from desecration.\u201d In force January 28, 1884.',
          src: 'Acts of Assembly, 1883\u201384, chapter 48.' },
        { t: 'text', h: 'Two more laws', p: [
          'In 1894 Virginia made attempted rape a capital crime. For rape and attempted rape it executed only Black people.',
          'In 1908 a new law let a family claim its dead. The family had to learn the date and pay to bring the body home.' ] },
        { t: 'stats', h: 'What it came to',
          after: 'The files that follow are about one person each. They are built from the newspapers of the time. Each quotation is copied from the page, and the page can be opened and checked.' }
      ]
    },
    {
      id: 'fife', title: 'Joseph Fife', when: '1897', eid: 'anat-18970826-51760-01',
      pages: [
        { t: 'cover', kicker: 'File 2', eid: 'anat-18970826-51760-01',
          lead: 'A college gave up its claim to his body in writing. The Board sent the body somewhere else.' },
        { t: 'pic', img: 'img/planet-1897-09-04-fife-father.jpg', iw: 481, ih: 543,
          alt: 'Newspaper halftone of a young man seated and an older man standing beside him.',
          cap: 'Joseph Fife, seated, and his father. John Mitchell, Jr., the editor of the Richmond Planet, took the photograph on August 25, 1897, the day before the hanging. Fife is barefoot.',
          src: 'Richmond Planet, September 4, 1897. Date of the photograph from ' + HEGG + '.' },
        { t: 'text', h: 'The charge', p: [
          'Fife was about nineteen. In July 1897 he was indicted in Richmond for attempted criminal assault, the newspapers\u2019 phrase for attempted rape. The jury took half an hour.',
          'Virginia had made the attempt a hanging crime only three years before. He was sentenced to hang.' ],
          src: HEGG + ', from the Norfolk Virginian, July 17 and 21, 1897.' },
        { t: 'quote', h: 'Before the hanging',
          before: 'Nearly three weeks before the day, the Planet wrote that a request would be made to the Anatomical Board for his body. Of the law that gave the Board its claim, it said:',
          q: ['\u201ca hideous enactment, and every feeling of nature is against it.\u201d'],
          src: 'Richmond Planet, August 7, 1897, as quoted in ' + HEGG + '. The page has not been read for this file.' },
        { t: 'doc', h: 'The secretary\u2019s answer', art: 'A0067',
          before: 'His mother and the Rev. S. C. Burrell went to see Dr. William P. Matthews, the secretary of the Board.',
          img: 'img/cases/fife-1897-08-28-usual-action.jpg', iw: 720, ih: 708,
          alt: 'Newspaper column headed Dr. Matthews\u2019 Usual Action. The transcription follows.',
          lines: [
            'Dr. William P. Matthews, secretary of the Anatomical Board resorted to the same tactics, which he so unsuccessfully employed in the Solomon Marable case.',
            'He told Rev. S. C. Burrell and Mrs. Fife, who together had called to see him that he could not tell to what college the body would be assigned until near the time for the execution.',
            'When that was ascertained he could call on the college aforesaid and if it would waive its right to the body, the family could have it.',
            'On the 24th inst., he informed Rev Burrell that it would be consigned to the Medical College of Virginia on College and Marshall Sts. According by the kindness of Dr W. Augustus Lee, Rev. Burrell secured the following order:' ],
          src: PLANET + '.' },
        { t: 'doc', h: 'The college gives up its claim', art: 'A0067',
          before: 'Burrell went to the Medical College and came away with this order to the city sergeant. It is dated the day before the hanging.',
          img: 'img/cases/fife-1897-08-28-waiver.jpg', iw: 720, ih: 778,
          alt: 'Newspaper column headed Yielded Up Their Right, printing a letter. The transcription follows.',
          lines: [
            'Claiborne Epps, Esq., Sergeant of City of Richmond,',
            'Dear Sir:\u2014The family of Fife, condemned to be hanged to-morrow, having asked for the privilege of interring the remains, the faculty of the Medical College of Virginia, entitled to the possession of the body after execution (as I am informed) hereby waives its right and authorizes you to deliver it (Fife\u2019s body) to his near relatives.',
            { sig: 'H. H. Levy, M. D., Chairman, Faculty of Medical College of Virginia.' } ],
          src: PLANET + '.' },
        { t: 'pic', img: 'img/planet-1897-08-28-fife-gallows.jpg', iw: 820, ih: 1118,
          alt: 'Newspaper line drawing of a wooden scaffold with four men standing on the platform, one of them under the rope. The printed caption reads Fife on the Gallows.',
          cap: '\u201cFife on the Gallows.\u201d He was hanged in Richmond on the morning of August 26, 1897. The Planet printed this drawing with its report.',
          src: PLANET + '.' },
        { t: 'doc', h: 'At the scaffold', art: 'A0067',
          img: 'img/cases/fife-1897-08-28-sad-news.jpg', iw: 720, ih: 670,
          alt: 'Newspaper column headed The Sad News for a Mother. The transcription follows.',
          lines: [
            'Dr. Matthews was present at the execution, and after having encouraged the family to believe that they would secure the remains deliberately assigned them to the Medical Department of the University of Virginia, where the order in question would become inoperative.',
            'The heart-broken father had to return home, where a distressed mother was already incapacitated by the dreadful calamity which had overtaken her boy, and he dare not tell her the dreadful news which had come so suddenly to him.',
            '[\u2026] He also asked to see his mother. This could not be complied with.' ],
          src: PLANET + '.' },
        { t: 'pic', img: 'img/planet-1897-08-28-fife-drop.jpg', iw: 820, ih: 937,
          alt: 'Newspaper line drawing of the same scaffold. Three men stand on the platform. Below it a hooded figure hangs. The printed caption reads The Drop.',
          cap: '\u201cThe Drop.\u201d The second of the Planet\u2019s drawings.',
          src: PLANET + '.' },
        { t: 'doc', h: 'Three telegrams', art: 'A0067',
          before: 'The body was shipped to Charlottesville. The family and Burrell followed it by wire.',
          img: 'img/cases/fife-1897-08-28-telegrams.jpg', iw: 720, ih: 1499,
          alt: 'Newspaper column printing three short messages. The transcription follows.',
          lines: [
            'Union Station, Charlottesville, Va., August 26th, 1897. To Rev. S. C. Burrell, Corner 3rd and Leigh Sts., Richmond, Va., The body has been released. See Dr. Matthews.',
            { sig: 'Rev R. B. Hardy.' },
            'George Fife, Richmond, Va., See Dr Matthews, Manchester, about body of Joe Fife.',
            { sig: 'W. G. Christian' },
            'Dr. W. G. Christian, University of Virginia, Dear Sir: Have been seen\u2014satisfactory.',
            { sig: 'W. P. Matthews.' } ],
          note: 'The Planet calls W. G. Christian the president of the University of Virginia. It says he would act only on hearing from Matthews, and that Matthews was \u201cvery wrathy\u201d when shown Christian\u2019s telegram.',
          src: PLANET + '.' },
        { t: 'quote', h: 'Too late', art: 'A0067',
          q: ['But it was too late. The expense was too great for Rev. Burrell, and Fife\u2019s parents were penniless, so the struggle had to be given up and Fife\u2019s remains are now in Charlottesville, Virginia.'],
          after: 'The college had given up its claim. The university had released the body. The secretary had at last written his consent. What was left was the cost of bringing a body home, and the family did not have it.',
          src: PLANET + '.' },
        { t: 'clip', h: 'What the daily paper printed', art: 'A0066',
          before: 'The Times of Richmond gave the body one line of its headline.',
          q: 'His Body Was Shipped to the University of Virginia for Medical Purposes.' },
        { t: 'end', h: 'What is not known', eid: 'anat-18970826-51760-01',
          p: ['The Planet\u2019s last word is that his remains were in Charlottesville. No source found so far says what became of them there, or where they lie.'],
          credit: 'This file follows the Richmond Planet\u2019s account and ' + HEGG + '.' }
      ]
    }
  ];
  var PLANNED = ['Morris Hopkins, 1895', 'Solomon Marable, 1896', 'Charles Williams, 1897', 'W. W. Watts, 1900', 'James Mooring, 1943'];

  /* ---------- small helpers ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || '');
    if (!m) { return iso || ''; }
    return MONTHS[+m[2] - 1] + (+m[3] ? ' ' + (+m[3]) + ',' : '') + ' ' + m[1];
  }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (attrs[k] == null) { continue; }
      if (k === 'text') { n.textContent = attrs[k]; } else { n.setAttribute(k, attrs[k]); }
    }
    (kids || []).forEach(function (c) { if (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); } });
    return n;
  }
  function paras(list, cls) {
    return (list || []).map(function (s) {
      return typeof s === 'string' ? el('p', { class: cls || null, text: s }) : el('p', { class: 'sig', text: s.sig });
    });
  }
  function srcLine(text, art) {
    var a = art && artById[art], p = el('p', { class: 'src' }, [text || '']);
    if (a && a.url) {
      p.appendChild(document.createTextNode(' '));
      p.appendChild(el('a', { href: a.url, target: '_blank', rel: 'noopener', text: 'Open the page \u2192' }));
    }
    return p;
  }
  function picture(pg) {
    return el('figure', null, [
      el('img', { src: pg.img, width: pg.iw || null, height: pg.ih || null, alt: pg.alt || '', loading: 'lazy', decoding: 'async' }),
      pg.cap ? el('figcaption', { text: pg.cap }) : null
    ]);
  }

  /* ---------- one sheet for each kind of page ---------- */
  var KIND = {
    cover: function (pg, file) {
      var e = pg.eid && exById[pg.eid], kids = [el('p', { class: 'kicker', text: pg.kicker || 'Case file' })];
      kids.push(el('h1', { text: e ? e.name : pg.title }));
      if (e) {
        kids.push(el('p', { class: 'meta', text: 'Executed ' + fmtDate(e.date) + ' \u00b7 ' + e.method }));
        kids.push(el('p', { class: 'meta', text: [[e.race, (e.sex || '').toLowerCase()].join(' ').trim(), e.county, 'Convicted of ' + (e.crime || '').toLowerCase()].filter(Boolean).join(' \u00b7 ') }));
        if (e.status === 'Yes') {
          kids.push(el('span', { class: 'stamp', text: 'State Anatomical Board' }));
          kids.push(el('p', { class: 'fate', text: 'The body was sent to ' + (/^University|^Medical/.test(e.school) ? 'the ' : '') + e.school + '.' }));
        }
      } else { (pg.lines || []).forEach(function (l) { kids.push(el('p', { class: 'meta', text: l })); }); }
      if (pg.lead) { kids.push(el('p', { class: 'lead', style: 'margin-top:1rem', text: pg.lead })); }
      kids.push(el('p', { class: 'hint', text: file.pages.length + ' pages \u00b7 swipe, or use the arrows' }));
      return { cls: 'cover', kids: kids };
    },
    text: function (pg) {
      return { cls: 'text', kids: [el('h2', { text: pg.h })].concat(paras(pg.p), pg.src ? [srcLine(pg.src)] : []) };
    },
    quote: function (pg) {
      return { cls: 'quote', kids: [
        pg.h ? el('h2', { text: pg.h }) : null,
        pg.before ? el('p', { text: pg.before }) : null,
        el('blockquote', null, paras(pg.q)),
        srcLine(pg.src, pg.art),
        pg.after ? el('p', { style: 'margin-top:1rem', text: pg.after }) : null
      ] };
    },
    pic: function (pg) {
      return { cls: 'pic', kids: [picture(pg), pg.src ? srcLine(pg.src, pg.art) : null] };
    },
    doc: function (pg) {
      return { cls: 'doc', kids: [
        el('h2', { text: pg.h }),
        pg.before ? el('p', { text: pg.before }) : null,
        picture(pg),
        el('div', { class: 'read' }, [el('p', { class: 'label', text: 'It reads' })].concat(paras(pg.lines))),
        pg.note ? el('p', { class: 'note', text: pg.note }) : null,
        srcLine(pg.src, pg.art)
      ] };
    },
    clip: function (pg) {
      var a = artById[pg.art] || {}, kids = [el('h2', { text: pg.h }), pg.before ? el('p', { text: pg.before }) : null];
      if (pg.q) { kids.push(el('blockquote', null, [el('p', { text: pg.q })])); }
      if (a.clip) {
        kids.push(el('figure', { style: 'margin-top:.8rem' }, [el('img', { src: a.clip, loading: 'lazy', decoding: 'async',
          alt: 'Clipping from ' + (a.paper || '') + ', ' + fmtDate(a.date) + '. The words quoted above are in its headline.' })]));
      }
      kids.push(srcLine((a.paper || '').replace(/\s*\(.*\)\s*/, '') + ', ' + fmtDate(a.date) + (a.page ? ', page ' + a.page : '') + '.', pg.art));
      return { cls: 'doc', kids: kids };
    },
    stats: function (pg) {
      var V = D.executions.filter(function (e) { return e.year <= CUTOFF; });
      var sent = V.filter(function (e) { return e.status === 'Yes'; });
      var black = sent.filter(function (e) { return e.race === 'Black'; });
      return { cls: 'stats', kids: [
        el('h2', { text: pg.h }),
        el('dl', null, [
          el('div', null, [el('dt', { text: String(V.length) }), el('dd', { text: 'people executed by Virginia, 1880 to 1948' })]),
          el('div', null, [el('dt', { text: String(sent.length) }), el('dd', { text: 'bodies sent to the Board or straight to a medical school' })]),
          el('div', null, [el('dt', { text: String(black.length) }), el('dd', { text: 'of those ' + sent.length + ' were Black' })])
        ]),
        pg.after ? el('p', { text: pg.after }) : null
      ] };
    },
    end: function (pg, file, fi) {
      var leads = D.articles.filter(function (a) { return a.eid === pg.eid && a.chk && a.chk !== 'excerpt'; }).length;
      var kids = [el('h2', { text: pg.h })].concat(paras(pg.p));
      if (leads) { kids.push(el('p', { text: leads + (leads === 1 ? ' more report is' : ' more reports are') + ' listed for this case and not yet read.' })); }
      var links = el('div', { class: 'links' });
      if (pg.eid) { links.appendChild(el('a', { href: 'index.html#r-' + pg.eid }, [el('span', { class: 'arrow', text: '\u2192 ' }), 'His record, with every source'])); }
      if (FILES[fi + 1]) { links.appendChild(jump(FILES[fi + 1].id, 'Next file: ' + FILES[fi + 1].title)); }
      links.appendChild(jump('contents', 'All files'));
      kids.push(links);
      if (pg.credit) { kids.push(el('p', { class: 'src', style: 'margin-top:1rem', text: pg.credit })); }
      return { cls: 'end', kids: kids };
    }
  };
  function jump(id, label) {
    var b = el('button', { type: 'button' }, [el('span', { class: 'arrow', text: '\u2192 ' }), label]);
    b.addEventListener('click', function () { go(first[id] || 0); });
    return b;
  }

  /* ---------- build the track ---------- */
  var track = document.getElementById('track');
  var pages = [];        /* { file, n, of, label } for every screen */
  var first = { contents: 0 };

  (function contents() {
    var list = el('ol');
    FILES.forEach(function (f, i) {
      var b = el('button', { type: 'button' }, [
        el('span', { class: 'n', text: String(i + 1) }),
        el('span', { class: 't', text: f.title + (f.eid ? ', ' + f.when : '') }),
        el('span', { class: 'd', text: (f.eid ? '' : f.when + ' \u00b7 ') + f.pages.length + ' pages' })
      ]);
      b.addEventListener('click', function () { go(first[f.id]); });
      list.appendChild(el('li', null, [b]));
    });
    var sheet = el('div', { class: 'sheet toc' }, [
      el('span', { class: 'tab', text: 'Case files' }),
      el('p', { class: 'kicker', text: 'From the Gallows to the Dissection Table' }),
      el('h1', { text: 'Case files' }),
      el('p', { class: 'lead', style: 'margin-top:.7rem', text: 'The main site counts everyone. Each file here follows one case, in the words of the newspapers that reported it.' }),
      list,
      el('p', { class: 'soon', text: 'In preparation: ' + PLANNED.join('; ') + '.' }),
      el('p', { class: 'src', text: 'A first draft, December 2026. Research by Kevin Hegg.' })
    ]);
    track.appendChild(el('section', { class: 'pg', id: 'contents', 'aria-label': 'Contents' }, [sheet]));
    pages.push({ file: null, label: 'Case files' });
  }());

  FILES.forEach(function (f, fi) {
    first[f.id] = pages.length;
    f.pages.forEach(function (pg, i) {
      var made = KIND[pg.t](pg, f, fi);
      var sheet = el('div', { class: 'sheet ' + made.cls }, [
        el('span', { class: 'tab', text: 'File ' + (fi + 1) + ' \u00b7 ' + f.title }),
        el('span', { class: 'folio', text: (i + 1) + ' / ' + f.pages.length })
      ].concat(made.kids));
      track.appendChild(el('section', { class: 'pg', 'aria-label': f.title + ', page ' + (i + 1) + ' of ' + f.pages.length }, [sheet]));
      pages.push({ file: f, n: i + 1, of: f.pages.length, label: f.title });
    });
  });

  /* ---------- turning pages ---------- */
  var cur = 0;
  var title = document.getElementById('bar-title'), count = document.getElementById('bar-count');
  var prev = document.getElementById('prev'), next = document.getElementById('next'), fill = document.getElementById('line-fill');
  var more = document.getElementById('more'), sections = track.querySelectorAll('.pg');
  /* a long sheet scrolls inside its own screen: say so until the reader reaches its foot */
  function cue() { var s = sections[cur]; more.hidden = !(s && s.scrollHeight - s.clientHeight - s.scrollTop > 24); }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(i) {
    cur = i;
    var p = pages[i];
    title.textContent = p.label;
    count.textContent = p.file ? p.n + ' / ' + p.of : '';
    prev.disabled = i === 0; next.disabled = i === pages.length - 1;
    fill.style.width = (pages.length > 1 ? (i / (pages.length - 1)) * 100 : 0) + '%';
    var hash = p.file ? '#' + p.file.id + (p.n > 1 ? '/' + p.n : '') : '';
    try { history.replaceState(null, '', hash || location.pathname + location.search); } catch (err) { /* sandboxed frames may refuse */ }
    document.title = (p.file ? p.label + ' \u00b7 ' : '') + 'Case files';
    cue();
  }
  function go(i, instant) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || calm ? 'auto' : 'smooth' });
    if (instant || calm) { show(i); }
  }
  var tick = false;
  track.addEventListener('scroll', function () {
    if (tick) { return; }
    tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i !== cur && pages[i]) { show(i); }
    });
  }, { passive: true });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  document.getElementById('to-contents').addEventListener('click', function () { go(0); });
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) { return; }
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { go(cur + 1); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { go(cur - 1); ev.preventDefault(); }
    else if (ev.key === 'Home') { go(0); ev.preventDefault(); }
  });
  window.addEventListener('resize', function () { go(cur, true); cue(); });
  Array.prototype.forEach.call(sections, function (s) { s.addEventListener('scroll', cue, { passive: true }); });
  track.addEventListener('load', cue, true);   /* pictures change a sheet's height when they arrive */

  function fromHash() {
    var m = /^#([a-z0-9-]+)(?:\/(\d+))?$/.exec(location.hash || '');
    if (!m || first[m[1]] == null) { return 0; }
    var f = FILES.filter(function (x) { return x.id === m[1]; })[0];
    return first[m[1]] + (f && m[2] ? Math.max(1, Math.min(f.pages.length, +m[2])) - 1 : 0);
  }
  window.addEventListener('hashchange', function () { var i = fromHash(); if (i !== cur) { go(i, true); } });
  var start = fromHash();
  show(start);
  if (start) { requestAnimationFrame(function () { go(start, true); }); }
}());
