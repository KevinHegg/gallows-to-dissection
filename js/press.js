// Embedded readers based on Chromium 83 lack Element.replaceChildren.
if (typeof Element !== 'undefined' && !Element.prototype.replaceChildren) {
  Object.defineProperty(Element.prototype,'replaceChildren',{
    configurable:true,writable:true,value:function(...nodes){
      this.textContent='';
      this.append(...nodes);
    }
  });
}

/* The same newspaper card serves the register, press maps and illustrated essays. */
window.GTDPress = (function () {
  'use strict';
  const byId = Object.fromEntries(GTD_DATA.executions.map(e => [e.id,e]));
  const works = new Map(GTD_DATA.articles.map(a => [a.id,a]));
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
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
  function fmtDate(d, short) {
    var p = String(d).split('-');
    var y = p[0], m = parseInt(p[1], 10), day = parseInt(p[2], 10);
    if (!m) { return y; }
    var mon = short ? MONTHS[m - 1].slice(0, 3) : MONTHS[m - 1];
    return day ? mon + ' ' + day + ', ' + y : mon + ' ' + y;
  }
  function isLead(a) { return !!a.chk && a.chk !== 'excerpt'; }
  var LEAD_NOTE = {
    summary: 'Summary only. Check the newspaper page before quoting.',
    search: 'Listed from a search result. The page has not been read.',
    kevin: 'Kevin Hegg\u2019s note on his own Newspapers.com clipping. The clipping has not been transcribed here.',
    quoted: 'As quoted in Kevin Hegg, \u201cUneven Justice.\u201d The quotation remains unverified against the newspaper page.'
  };
  function cleanNote(s) { return String(s || '').replace(/\s*#\d+\.?/g, '').replace(/\s+/g, ' ').trim(); }
  /* Tabs: [{label, build(panel)}]. The first tab is shown; a panel is built the first time it is shown. */
  var tabSeq = 0;
  function tabset(tabs, label) {
    var id = 'tab' + (++tabSeq);
    var box = el('div', { class: 'tabs' });
    var list = el('div', { class: 'tablist', role: 'tablist', 'aria-label': label });
    var btns = [], panels = [];
    function show(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        btns[k].setAttribute('aria-selected', on ? 'true' : 'false');
        btns[k].tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
        if (on && !panels[k].firstChild) { t.build(panels[k]); }
      });
      if (focus) { btns[i].focus(); }
    }
    tabs.forEach(function (t, k) {
      var b = el('button', { type: 'button', role: 'tab', id: id + '-b' + k, 'aria-controls': id + '-p' + k, text: t.label });
      var p = el('div', { class: 'tabpanel', role: 'tabpanel', id: id + '-p' + k, 'aria-labelledby': id + '-b' + k });
      b.addEventListener('click', function () { show(k); });
      b.addEventListener('keydown', function (ev) {
        var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (d) { ev.preventDefault(); ev.stopPropagation(); show((k + d + tabs.length) % tabs.length, true); }
      });
      btns.push(b); panels.push(p); list.appendChild(b);
    });
    box.appendChild(list);
    panels.forEach(function (p) { box.appendChild(p); });
    show(0);
    return box;
  }
  function restored(a) { return /Complete article transcribed from the scan/.test(a.notes); }
  function excerpt(a) {
    if (a.reading) return a.reading === 'passage';
    return a.extract || a.chk==='excerpt' ||
      /(?:opening|closing|one|first|disposition|shipment|transfer) (?:excerpt|passage|(?:three )?paragraph)|^opening through|^continued from the first page/i.test(a.notes) || ['A0037','A0061','A0067','A0127'].includes(a.id) ||
      /…|\.{3}|\[(?:further text|omitted|excerpt|continued|remainder)/i.test(a.text);
  }
  function unchecked(a) { return !a.reading && !restored(a) && /^(Muse|ChatGPT)/.test(a.by) && a.text && !a.withheld && !/^\[Note in original sheet/.test(a.text); }
  // Column numbers also identify the corresponding scan after the lead photograph.
  const marableSections = [
    [1, 'HIS LAST REQUEST.', 'His last request'],
    [2, 'HIS DYING STATEMENT.', 'His statement'],
    [3, 'THE LAST MESSAGE.', 'Message to his family'],
    [4, 'THE LAST WORDS.', 'At the gallows'],
    [5, 'THE BODY OF THE DEAD MAN.', 'The Board’s claim'],
    [6, 'THE ORDER TO DELIVER.', 'McGuire’s order'],
    [7, 'WOULD ARREST THEM.', 'The arrests'],
    [8, 'AROUSING BROTHER BAKER.', 'At the college'],
    [9, 'A SUCCESSFUL ARRANGEMENT.', 'Return to North Carolina']
  ];
  function marableJumps(p, targets) {
    const menu = el('details',{class:'art-note'},[el('summary',{text:'Find a section'})]);
    for (const [i,,label] of marableSections) {
      const btn = el('button',{type:'button', class:'link-btn', text:i+' · '+label});
      btn.onclick = () => {
        const target = targets[i];
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
      };
      menu.appendChild(el('div',{},[btn]));
    }
    p.appendChild(menu);
  }
  function transcriptionInto(p, a) {
    if(a.id==='H0073') {
      p.appendChild(el('p',{class:'art-note',text:'Headline only. Article text has not been verified.'}));
      return;
    }
    if (a.reading==='ocr') p.appendChild(el('p',{class:'art-note',text:'Uncorrected machine transcription. Words may be missing or drawn from adjacent columns. Check names and quotations against the image.'}));
    if (['checked','passage'].includes(a.reading)) p.appendChild(el('p',{class:'art-note',text:'AI-assisted transcription from the clipping. Editorial brackets mark uncertain or illegible text, cut edges and page divisions. Line breaks have been normalized.'}));
    if (isLead(a)) {
      p.appendChild(el('p', { class: 'art-note', text: LEAD_NOTE[a.chk] || LEAD_NOTE.summary }));
      if (a.sum) { p.appendChild(el('p', { class: 'art-sum', text: a.sum })); }
      return;
    }
    if (a.chk === 'excerpt' && a.text && !a.withheld) {
      p.appendChild(el('p', { class: 'art-note', text: 'This excerpt may paraphrase the article. Check it against the image.' }));
    }
    if (excerpt(a) && !a.chk && !a.withheld) {
      p.appendChild(el('p',{class:'art-note',text:'Only a passage is available here. Brackets indicate editorial additions or omissions.'}));
    }
    if (restored(a)) p.appendChild(el('p',{class:'art-note',text:'Transcribed from the scan with AI assistance. Line breaks normalized. Brackets mark uncertain readings.'}));
    if(a.id==='A0067' && window.GTD) {
      const more=el('button',{type:'button',class:'link-btn',text:'Read the other passages and telegrams'});
      more.onclick=()=>{
        if (viewer.open) viewer.close();
        if(!document.getElementById('record')?.open || location.hash!=='#r-'+a.eid) GTD.openRecord(a.eid);
        GTD.goToSource?.(document.querySelector('#rec-body [data-passage="A0067"]'));
      };
      p.append(more);
    }
    if (a.withheld) {
      p.appendChild(el('p', { class: 'art-note', text: a.notes ? cleanNote(a.notes) : 'Citation only.' }));
    } else if (/^\[Note in original sheet/.test(a.text)) {
      p.appendChild(el('p', { class: 'art-note', text: 'Researcher\u2019s note: ' + a.text.replace(/^\[[^\]]*\]\s*/, '') }));
    } else if (a.text && !/^\[illegible\](?:\s*Phrase passage.*)?$/i.test(a.text)) {
      const report = el('p', { class: 'art-text', text: a.text });
      if (a.id === 'A0335') {
        const targets = [], parts = [];
        let start = 0;
        for (const [i,heading] of marableSections) {
          const pos = a.text.indexOf(heading,start);
          if (pos < 0) break;
          targets[i] = el('strong',{text:heading,tabindex:-1});
          parts.push(a.text.slice(start,pos),targets[i]);
          start = pos + heading.length;
        }
        if (targets.length === marableSections.length + 1) {
          report.replaceChildren(...parts,a.text.slice(start));
          marableJumps(p, targets);
        }
      }
      if (a.id === 'A0576') {
        const bill = a.text.match(/^The Bird-Caudill-Hagood .+$/m);
        if (bill) {
          const target = el('mark', {text:bill[0], tabindex:-1});
          report.replaceChildren(a.text.slice(0,bill.index), target, a.text.slice(bill.index + bill[0].length));
          const jump = el('button', {type:'button', class:'link-btn', text:'Go to the bill on unclaimed bodies'});
          jump.onclick = () => { target.focus(); target.scrollIntoView({block:'center'}); };
          p.appendChild(jump);
        }
      }
      p.appendChild(report);
      if (a.notes && /^Claude/.test(a.by)) { p.appendChild(el('p', { class: 'art-note', text: cleanNote(a.notes) })); }
    } else if (a.notes) {
      p.appendChild(el('p', { class: 'art-note', text: cleanNote(a.notes) }));
    } else {
      p.appendChild(el('p', { class: 'art-note', text: 'No transcription yet.' }));
    }
  }
  const earlierClips = {
    "A0130": "clips/1904-03-25-williams-vc-rkr-p2.png",
    "H0119": "clips/1904-02-20-h0119-152187562.jpg",
    "H0137": "clips/1908-03-28-h0137-61185685.jpg",
    "A0069": "clips/1897-11-12-hankins-sn85038614-p6.png"
  };
  function clipInto(p, a) {
    const images = [a.clip, ...(a.clip_more || '').split(' ').filter(Boolean)];
    const targets = [];
    if (a.id==='A0335') marableJumps(p,targets);
    const labels = {
      A0864:['Page 20 · Opening','Page 8 · Continuation','Page 8 · Conclusion'],
      A0868:['Page 18 · Opening','Page 7 · Continuation'],
      A0871:['Page 11 · Opening','Page 11 · Next column'],
      H0119:['Headline','Column 1 · The jail interview','Column 2 · Work and travel','Column 3 · Williams’s account','Column 4 · The trial'],
      A0412:['Headline','Arrival at the jail','Religious services','Shrouding Dancey','Breakfast and prayer','The priests’ blessing','Austin speaks to the editor','The death warrants','Dancey asks for breakfast','The march to the gallows','Final prayers','Removal in Bliley’s wagon','Conclusion','Portrait of Peter Dancey, photographed March 8, 1905'],
      A0335:['Photographs and declaration', ...marableSections.map(([n,,label])=>'Column '+n+' · '+label)],
      A0572:['Page 1 · Heading','Page 1 · Proposal','Page 1 · Departments','Page 6 · Education','Labor and public health','Highways and registration','State police and welfare'],
      H0265:['Page 1 · Execution','Page 1 · Shipment to Richmond','Page 1 · Under guard','Page 1 · Trial','Page 3 · Conclusion'],
      A0573:['Complete report · printed page 17','Detail · Other Bills'],
      A0574:['Complete report','Detail · Bird bill'],
      A0576:['Heading','First column','Second column','Third column · Bird-Caudill-Hagood bill'],H0092:['Page 1','Page 5'],H0257:['Page 1 · Headline and photograph','Page 1 · Report','Page 3 · Photograph','Page 3 · Continuation','Page 3 · Conclusion and related reports']};
    images.forEach((src,i)=>{
      if (!/^clips\/[a-z0-9._-]+$/i.test(src)) throw new Error('Invalid local clipping '+a.id);
      const label = labels[a.id]?.[i] || (images.length>1 ? 'Clipping '+(i+1)+' of '+images.length : 'Clipping');
      if (images.length>1) p.appendChild(el('p',{class:'art-meta',text:label}));
      const view = window.chronicleView?.(src) || src;
      targets[i] = p.appendChild(el('a', {class:'clip',href:view,target:'_blank',rel:'noopener',title:'Open the clipping full size'}, [
        el('img',{src:view,loading:'lazy',alt:label+' from '+a.paper+', '+fmtDate(a.date)+'. Open the image for full size.'})
      ]));
      if (view !== src) {
        p.appendChild(el('a',{href:src,target:'_blank',rel:'noopener',class:'link-btn',text:'View uncropped capture'}));
      }
    });
    const original = GTD_DATA.press_review?.[a.id] || earlierClips[a.id];
    if (original && original !== a.clip) {
      const earlier = window.chronicleView?.(original) || original;
      p.appendChild(el('a', {href:earlier, target:'_blank', rel:'noopener', class:'link-btn', text:'View the earlier page capture'}));
      if (earlier !== original) p.appendChild(el('a',{href:original,target:'_blank',rel:'noopener',class:'link-btn',text:'Uncropped earlier capture'}));
    }
  }
  /* One newspaper article: the clipping in one tab and the transcription in the other. */
  /* Editorial = opinion (the paper's own, or a reader's letter). Reporting = an account of something that happened. */
  function kindLabel(a) {
    if (a.genre === 'Editorial') { return /letter/i.test(a.topic + ' ' + (a.head || '')) ? 'Letter to the editor' : 'Editorial'; }
    if (a.type === 'Editorial / law and policy') { return 'Report on the law or the Board'; }
    if (a.type === 'Editorial or comment on this case') { return 'Comment on this case'; }
    return a.type;
  }
  function articleCard(a, opts) {
    opts = opts || {};
    var card = el('article', { class: 'art', 'data-aid': a.id });
    var topic = a.topic && a.topic.indexOf(': ') > 0 ? a.topic.slice(a.topic.indexOf(': ') + 2) : '';
    card.appendChild(el('p', { class: 'art-head', text: a.paper }));
    const original = GTD_DATA.press_review?.[a.id];
    const reviewed = original || /^clips\/(?:recovered|source|audit)-/.test(a.clip) || a.id==='A0391';
    if (reviewed) {
      topic = '';
      card.appendChild(el('p',{class:'art-note',text:a.topic}));
    }
    if (a.id==='A0581') card.appendChild(el('button',{type:'button',class:'link-btn','data-newspaper':'A0264',text:'View the clipping and transcript'}));
    if (a.reading_note) card.appendChild(el('p',{class:'art-note',text:a.reading_note}));
    if (a.id==='A0127') {
      card.appendChild(el('p',{class:'art-note',text:'The left edge of this March 23 column is missing. The Rockingham Register printed a report under the same headline on March 25.'}));
      card.appendChild(el('button',{type:'button',class:'link-btn','data-newspaper':'A0130',text:'Read the complete Rockingham Register article'}));
    }
    if (a.id==='A0117') card.appendChild(el('button',{type:'button',class:'link-btn','data-newspaper':'A0118',text:'Read the December 23 report'}));
    if (a.chk === 'index' && !a.clip && !a.text) {
      const page = a.page ? (a.page.includes(',') ? ', pages ' : ', page ') + a.page : '';
      card.appendChild(el('p', {class:'art-meta', text:fmtDate(a.date) + page}));
      if (a.sum) card.appendChild(el('p', {class:'art-note', text:a.sum}));
      if (a.index_note) card.appendChild(el('p', {class:'art-note', text:a.index_note}));
      return card;
    }
    var m = el('p', { class: 'art-meta', text: fmtDate(a.date) + (a.page ? (a.page.includes(',') ? ', pages ' : ', page ') + a.page : '') + ' \u00b7 ' + kindLabel(a) });
    if (a.id==='A0102'||a.id==='A0103') card.appendChild(el('p',{class:'art-note',text:'The Norfolk daily of December 21 credits a telegram from Bristol. The twice-weekly edition of December 24 repeats the account without that credit. Both describe a planned shipment.'}));
    if (a.id==="A0249" || a.id==="A0556") card.appendChild(el("p",{class:"art-note",text:"The report names both Otis Cypress and George Pingley. The reference to Board custody concerns Pingley."}));
    if (a.id==='A0784') card.appendChild(el('p',{class:'art-note',text:'Context only. This report names Younger and George Pannell and Frank Waller. It does not name Sam Pannell.'}));
    if (a.reading==='ocr') m.appendChild(el('span',{class:'badge',text:'Uncorrected OCR'}));
    else if (isLead(a)) { m.appendChild(el('span', { class: 'badge', text: 'Research lead' })); }
    else if (unchecked(a)) { m.appendChild(el('span', { class: 'badge', text: 'AI transcription, unchecked' })); }
    card.appendChild(m);
    if (reviewed && a.locator) card.appendChild(el('p',{class:'art-meta',text:a.locator.split(' | ').join(' · ')}));
    if (a.index_note) card.appendChild(el('p', {class:'art-note',text:a.index_note}));
    if (/Kevin Hegg/.test(a.by) && a.chk!=='kevin') {
      var sourceCredit = /Newspapers\.com clipping/.test(a.by) ? 'Clipping saved by Kevin Hegg.' :
        /Uneven Justice|chapter citation/.test(a.by) ? 'Cited by Kevin Hegg in “Uneven Justice.”' :
        /original sheet/.test(a.by) ? 'Cited in Kevin Hegg’s Anatomical Board register.' :
        /earlier newspaper index/.test(a.by) ? 'Listed in Kevin Hegg’s newspaper index.' :
        'Source supplied by Kevin Hegg.';
      card.appendChild(el('p',{class:'art-note',text:sourceCredit}));
    }
    if (topic && !/^\[/.test(topic)) { card.appendChild(el('p', { class: 'art-note', text: 'Headline: ' + topic })); }
    var noteOnly = /^\[Note in original sheet/.test(a.text);
    var label = a.id==='H0073' ? 'Headline only' : a.reading==='passage' || /\((?:turn to|continued on) page [^)]*\)\s*$/i.test(a.text) ? 'Partial transcript' : a.reading==='ocr' ? 'OCR transcript' : a.reading==='checked' ? (reviewed ? 'Full transcript' : 'Transcript') : isLead(a) ? 'Research lead' : a.withheld ? (a.notes ? 'Summary' : 'Citation') :
      noteOnly || !a.text || /^\[illegible\](?:\s*Phrase passage.*)?$/i.test(a.text) ? 'Source note' :
      restored(a) || ['A0772','A0773'].includes(a.id) ? 'Full transcript' : excerpt(a) ? 'Excerpt' : 'Transcript';
    var textView = { label: label, build: function (p) { transcriptionInto(p, a); } };
    if (a.clip) {
      var imageView = { label: isLead(a) ? (original && original !== a.clip ? 'Headline fragment' : 'Page capture') : window.chronicleView?.(a.clip) ? 'Clipping' : 'Original image', build: function (p) { clipInto(p, a); } };
      card.appendChild(tabset([imageView, textView], 'Newspaper source ' + a.id));
      if (a.reading === 'checked' && a.notes && a.id !== 'A0784' && !/^Claude/.test(a.by)) {
        card.appendChild(el('details', {class:'art-note'}, [
          el('summary', {text:'Research note'}), el('p',{text:cleanNote(a.notes)})
        ]));
      }
    } else {
      var solo = el('div', { class: 'tabpanel solo' });
      if (a.text && excerpt(a)) solo.appendChild(el('b',{class:'art-meta',text:'Excerpt'}));
      transcriptionInto(solo, a);
      card.appendChild(solo);
    }
    var links = el('div', { class: 'art-links' });
    if (['A0273','A0473','A0274','A0478'].includes(a.id)) {
      links.appendChild(el('a', {href:'clips/loc-'+a.date+'-p'+a.page+'.pdf',
        target:'_blank',rel:'noopener',class:'link-btn',text:'Library of Congress · full page (PDF)'}));
    }
    const loc = /Library of Congress (sn[0-9]+\/[0-9-]+\/ed-[0-9]+\/\?sp=[0-9]+)/.exec(a.locator || '');
    if (loc) {
      links.appendChild(el('a',{href:'https://www.loc.gov/resource/'+loc[1],
        target:'_blank',rel:'noopener',class:'link-btn',text:'Library of Congress · full page'}));
    }
    var vc = /Virginia Chronicle ([a-zA-Z]+\d{8}\.\d+\.\d+)/.exec(a.locator || '');
    if (vc) {
      var pages = [vc[1]], start = { A0572:1, A0585:1, A0580:4 }[a.id];
      for (const part of a.locator.split(' | ')) {
        if (/^[a-zA-Z]+\d{8}\.\d+\.\d+$/.test(part) && !pages.includes(part)) pages.push(part);
      }
      if (start) pages.unshift(vc[1].replace(/\.\d+$/, '.'+start));
      pages.forEach(function (page) {
        links.appendChild(el('a',{href:'https://www.virginiachronicle.com/?a=d&d='+page,
          target:'_blank',rel:'noopener',class:'link-btn',text:'Virginia Chronicle · image '+page.split('.').pop()}));
      });
    }
    if ((a.extract || ['A0796','A0799','A0814'].includes(a.id)) && !a.withheld && !isLead(a) && a.notes && !/^Claude/.test(a.by)) card.appendChild(el('p',{class:'art-note',text:cleanNote(a.notes)}));
    if (opts.record && a.eid && byId[a.eid]) { links.appendChild(el('button', { type: 'button', class: 'link-btn', 'data-record': a.eid, text: 'Case file for ' + byId[a.eid].name })); }
    const related = {
      A0130:'A0127 A0128 H0119', H0119:'A0130', H0137:'H0138',
      A0437:'A0436', A0436:'A0437', A0414:'A0693', A0693:'A0414', A0413:'A0694', A0694:'A0413', A0357:'A0069 A0070', A0069:'A0357', A0070:'A0357', A0416:'A0143', A0143:'A0416', A0425:'A0146', A0146:'A0425',
      A0341:'A0056 A0061 A0616', A0056:'A0341', A0061:'A0341', A0324:'A0031', A0031:'A0324', A0399:'A0276', A0276:'A0399', A0440:'A0844', A0844:'A0440',
      A0412:'A0138 A0137', A0138:'A0412', A0137:'A0412',
      A0365:'A0366 A0691', A0366:'A0365 A0691', A0691:'A0365 A0366', A0377:'A0093 H0075', A0093:'A0377', A0364:'A0690', A0690:'A0364',
      A0477:'A0274', A0411:'A0134', A0403:'A0761', A0409:'A0692', A0465:'A0748', A0501:'A0749',
      A0855:'A0853', A0853:'A0855', A0113:'A0114', A0114:'A0113', A0856:'A0857', A0857:'A0856',
      A0335:'H0236', H0236:'A0335', H0243:'H0244', H0244:'H0243',
      H0233:'H0231 H0229 H0232', H0231:'H0233 H0229 H0232', H0229:'H0233 H0231 H0232', H0232:'H0233 H0231 H0229',
      H0249:'H0090 H0091 A0390', H0090:'H0249', H0091:'H0249', A0390:'H0249',
      H0279:'H0281 H0280', H0280:'H0281 H0279', H0281:'H0279 H0280',
      H0289:'H0292 H0290 H0291', H0290:'H0292 H0289 H0291', H0291:'H0292 H0289 H0290', H0292:'H0289 H0290 H0291',
      A0785:'A0786', A0786:'A0785', A0573:'A0574 A0576', A0574:'A0573 A0576',
      A0578:'A0580', A0580:'A0578', A0556:'A0249 A0250 A0242 A0248', A0565:'A0657 A0658', A0588:'A0589', A0589:'A0588', A0590:'A0588 A0589',
      A0593:'A0594 A0595', A0594:'A0593 A0595', A0595:'A0593 A0594',
      A0576:'A0573 A0574', A0598:'A0599', A0599:'A0598', A0602:'A0603', A0603:'A0602'
    };
    for (const id of (related[a.id] || '').split(' ').filter(Boolean)) {
      const item = works.get(id);
      links.appendChild(el('button', {type:'button',class:'link-btn','data-newspaper':id,
        text:'Compare ' + item.paper.replace(/ \(.*/, '') + ', ' + fmtDate(item.date)}));
    }
    if (links.childNodes.length) { card.appendChild(links); }
    return card;
  }

  const viewer = el('dialog', {class:'press-reader','aria-label':'Newspaper source'});
  const close = el('button', {type:'button',text:'Close',autofocus:true});
  const body = el('div', {class:'press-scroll',tabindex:0});
  viewer.append(el('header',{},[el('span',{text:'Newspaper sources'}),close]),body);
  document.body.append(viewer);
  let origin;
  close.onclick = () => viewer.close();
  viewer.addEventListener('close', () => {
    if(viewer.open)return;
    body.replaceChildren();
    if(origin?.isConnected && (document.activeElement===document.body || viewer.contains(document.activeElement)))origin.focus({preventScroll:true});
    origin=null;
    if (location.hash.startsWith('#news-')) history.replaceState(null,'',location.pathname + location.search);
  });
  function show(ids) {
    const items = ids.split(' ').map(id => works.get(id)).filter(Boolean);
    if (!items.length) return;
    body.replaceChildren(...items.map(a => articleCard(a, {record: !!window.GTD && !document.getElementById('record')?.open})));
    if (!viewer.open) {
      origin=document.activeElement;
      viewer.showModal();
    }
    body.scrollTop = 0;
  }
  document.addEventListener('click', ev => {
    const control = ev.target.closest('[data-newspaper]');
    if (!control) return;
    if (control.tagName === 'A') {   /* a link in a sentence: open it here, unless the reader asked for a new tab */
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
      ev.preventDefault();
    }
    show(control.dataset.newspaper);
  });
  function passage(image, reading, title) {
    return tabset([
      { label:'Original image', build:p=>p.append(image) },
      { label:'Transcript', build:p=>p.append(reading) }
    ], title);
  }
  return {articleCard,tabset,kindLabel,show,passage,isLead};
})();
