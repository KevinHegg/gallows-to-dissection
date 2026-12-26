"""Check the static exhibit with Python Playwright and Chromium.
Use CHROMIUM_PATH for a system browser. Run from any directory. Pass widths to limit the run, e.g. 390 1280.
Fixed totals are snapshots of the data. When a rebuild changes one, check the new number, then update it here.
"""
from pathlib import Path
import os
import re
import sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT / 'index.html').as_uri()
READER = (ROOT / 'casefiles.html').as_uri()
NETWORK = (ROOT / 'press-network.html').as_uri()
METHODS = (ROOT / 'ai.html').as_uri()
FILES = ['parker', 'green', 'hart', 'pannell', 'jackson', 'marable']


def open_folds(page):
    """Phones and tablets fold the exhibits. Open them all, and the extra search filters, as a reader would."""
    closed = page.locator('.phone-fold:not([open]) > summary')
    while closed.count():
        closed.first.click()
    more = page.locator('.filter-toggle[aria-expanded=false]')
    if more.count():
        more.click()


def check(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 880}, reduced_motion='reduce')
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.goto(HOME)
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    assert page.locator('.phone-fold').count()==(8 if width<=960 else 0)
    # Nine people, shown as a list on phones, and never the old count.
    assert page.locator('#files .files-grid a:visible').count()==9
    assert 'six illustrated' not in page.content().lower()
    # A newspaper link in a sentence opens the clipping without changing the address.
    link = page.locator('#pardon a.inline-btn[data-newspaper="A0951"]').first
    link.click()
    page.locator('.press-reader[open] .art').first.wait_for()
    assert '#news' not in page.url
    page.click('.press-reader header button')
    page.locator('.press-reader').wait_for(state='hidden')
    # "Review the 100 cases" and "Find a person" must not leave each other's filter on.
    page.click('#pardon .review-intro a[href="#pardon-review"]')
    page.wait_for_function("document.activeElement.id==='f-pardon'")
    assert page.inner_text('#result-count').startswith('100 case files in the pardon review')
    page.locator('#pager button').last.click()
    second = page.locator('.res-name').first.inner_text()
    page.locator('.res').nth(1).click()
    page.locator('#record[open]').wait_for()
    page.go_back()
    page.locator('#record').wait_for(state='hidden')
    assert page.locator('.res-name').first.inner_text()==second
    page.click('.entry-actions a[href="#find-person"]')
    page.wait_for_function("document.activeElement.id==='q'")
    page.keyboard.type('Morris Hopkins')
    assert page.locator('.res').count()==1
    page.check('#f-pardon')
    page.click('#results .empty button')
    assert page.locator('.res').count()==1 and not page.is_checked('#f-pardon')
    page.click('#f-reset')
    open_folds(page)
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    assert page.evaluate(r"""() => {
      const ids = new Set(GTD.ALL.map(e=>e.id));
      return ids.size === GTD.ALL.length &&
        GTD.E.every(e=>e.year>=1880 && e.year<=1948) &&
        GTD.E.length + GTD.S.early + GTD.S.n_after === GTD.ALL.length &&
        GTD.ALL.every(e=>e.year<=1962) &&
        GTD.A.every(a=>a.date.slice(0,4)<='1962' && !a.withheld) &&
        Object.keys(GTD_DATA.press_review).length===38 &&
        GTD.A.filter(a=>GTD_DATA.press_review[a.id] && a.text && a.clip).length===38 &&
        GTD.A.filter(a=>GTD_DATA.press_review[a.id] && GTDPress.isLead(a) && !a.text).length===0 &&
        GTD.A.filter(a=>a.date>='1930' && !a.text && a.clip).every(a=>GTDPress.isLead(a)) &&
        GTD_CERTS.every(c=>ids.has(c.eid)) && GTD_APPEALS.every(a=>ids.has(a.eid)) &&
        !/https?:[/][/](?:[\w-]+[.])*(?:newspapers[.]com|newspaperarchive[.]com|commonwealthtimes[.]org|styleweekly[.]com|blackvirginia[.]richmond[.]edu)[/]/i.test(document.body.innerHTML+JSON.stringify(GTD_DATA)) &&
        !/(drive|docs)\.google\.com/.test(JSON.stringify([GTD_DATA,GTD_CERTS,GTD_APPEALS])) &&
        [...document.querySelectorAll('[data-record]')].every(b=>ids.has(b.dataset.record)) &&
        [...document.querySelectorAll('[data-stat]')].every(b=>b.dataset.stat in GTD.S) &&
        [...document.querySelectorAll('a[href^="#"]')].every(a=>!a.hash ||
          (a.hash.startsWith('#r-') ? ids.has(a.hash.slice(3)) : a.hash.startsWith('#news-') ? GTD_DATA.articles.some(x=>x.id===a.hash.slice(6)) : document.getElementById(a.hash.slice(1))));
    }""")
    assert page.locator('#ev-bars b').all_text_contents()==page.evaluate("[GTD_EVIDENCE.clips.length,GTD_CERTS.length,GTD_EVIDENCE.catalog.length,GTD_EVIDENCE.courts.length,12,1,4,2].map(String)")
    assert page.locator('#ev-text').count()==0
    assert page.locator('#disposition-list button').count()==75
    page.click('#disposition-review summary')
    page.click('#disposition-list [data-newspaper="A0831"]')
    report=page.locator('.press-reader[open]')
    assert report.locator('a.clip img').count()==3
    report.get_by_role('tab',name='Full transcript',exact=True).click()
    assert '12:38' in report.inner_text()
    page.keyboard.press('Escape')
    page.click('#disposition-review summary')
    page.click('#source-scans summary')
    assert page.locator('#scan-list button').count()==31
    for aid, pdf in [('A0273','loc-1911-07-18-p3.pdf'), ('A0274','loc-1911-07-20-p12.pdf')]:
        page.click(f'#scan-list [data-newspaper="{aid}"]')
        assert page.locator('.press-reader[open] a[href$=".pdf"]').get_attribute('href') == 'clips/'+pdf
        assert (ROOT / 'clips' / pdf).is_file()
        page.keyboard.press('Escape')
    page.click('#scan-list [data-newspaper="A0798"]')
    clark = page.locator('.press-reader[open]')
    clark.get_by_role('tab', name='Full transcript').click()
    assert 'his body left for Richmond' in clark.locator('.art-text').text_content()
    page.keyboard.press('Escape')
    page.click('#source-scans summary')
    page.click('#ev-press')
    page.fill('#ev-query','A0556')
    page.click('#ev-list [data-newspaper="A0556"]')
    assert page.locator('.press-reader[open] img').count()==3
    assert page.locator('.press-reader[open] a[href*="virginiachronicle"]').count()==1
    page.keyboard.press('Escape')
    page.click('#ev-close')
    page.click('#evidence-audit summary')
    page.click('#ev-filters button:has-text("Disputed custody or burial")')
    page.fill('#ev-query','Snodgrass')
    page.click('#ev-list [data-record]')
    assert 'July 16' in page.locator('#record .ev-caution').first.inner_text()
    page.keyboard.press('Escape')
    page.click('#ev-close')
    page.click('#evidence-audit summary')
    assert page.locator('#recovery-list button').count()==41
    page.click('#press-recoveries summary')
    page.click('#recovery-list [data-newspaper="H0265"]')
    reading=page.locator('.press-reader[open]')
    assert reading.locator('a.clip img').count()==5
    reading.get_by_role('tab',name='Full transcript',exact=True).click()
    assert 'shipped to Richmond to the State anatomical board' in reading.locator('.art-text').inner_text()
    page.keyboard.press('Escape')
    page.click('#press-recoveries summary')
    assert page.locator('#review-list button').count()==38
    page.click('#newspaper-review summary')
    for aid,tab,words in [('A0545','Full transcript','purchased from the University'),
                          ('A0556','Full transcript','Surry county merchant'),
                          ('A0565','Full transcript','[Burr P. Harrison]'),
                          ('A0573','Full transcript','Dr. Peter Marshall'),
                          ('A0574','Full transcript','registration fee.'),
                          ('A0576','Full transcript','The House passed'),
                          ('A0543','Full transcript','Sam Hayes')]:
        page.click(f'#review-list [data-newspaper="{aid}"]')
        reader=page.locator('.press-reader[open]')
        reader.locator('a.clip img').first.evaluate('img=>img.decode()')
        reader.get_by_role('tab',name=tab,exact=True).click()
        assert words in reader.locator('.tabpanel:not([hidden])').inner_text()
        if aid=='A0576':
            assert reader.locator('a.clip img').count()==4
            reader.get_by_role('button',name='Go to the bill on unclaimed bodies').click()
            assert 'anatomical board' in reader.locator('mark:focus').inner_text()
        page.keyboard.press('Escape')
    page.click('#newspaper-review summary')
    early = page.locator('#chart-era .hb').first
    assert early.locator('.hb-val').all_text_contents() == [
        '15% linked to a medical school · 2 of 13', '0% linked to a medical school · 0 of 2']
    assert all('a medical school' in a for a in early.locator('.hb-track').evaluate_all("els=>els.map(el=>el.getAttribute('aria-label'))"))
    assert page.evaluate("""() => {
      const early = GTD.ALL.filter(e=>e.status==='Yes' && e.date<'1884-01-28');
      return early.length===2 && early.every(e=>e.dest==='mcv' && e.outcome==='Sent to a medical school');
    }""")
    for suffix in ('01','02'):
        page.evaluate("id=>GTD.openRecord(id)",'anat-18830928-51143-'+suffix)
        assert page.inner_text('#record .rec-status .stamp').lower()=='medical school'
        assert 'Medical College of Virginia' in page.inner_text('#record .rec-status')
        page.keyboard.press('Escape')
    # Every index row belongs to exactly one citation. Shared items count once per record.
    assert page.evaluate("""() => {
      const works = GTD.A.filter(a=>a.hegg_ids), index = works.flatMap(a=>a.hegg_ids.split(' '));
      const clips = new Set(works.flatMap(a=>[...a.locator.matchAll(/Newspapers[.]com clipping ([0-9]+)/g)].map(m=>m[1])));
      return index.length===341 && new Set(index).size===341 && clips.size===207 &&
        works.every(a=>a.by.includes('Kevin Hegg') && a.url && [a.eid,...a.related_eids.split(' ').filter(Boolean)]
          .every(id=>GTD.artsBy[id]?.filter(x=>x.id===a.id).length===1)) &&
        GTD.ALL.every(e=>e.n===(GTD.artsBy[e.id]||[]).length) &&
        GTD.S.n_articles+GTD.S.n_index+GTD.S.n_leads===GTD.A.length &&
        GTD.A.filter(a=>a.chk==='index').every(a=>!a.text&&!a.clip);
    }""")
    assert page.evaluate('''() => GTD.S.n_ocr===0 &&
        GTD.A.filter(a=>a.reading==='private').length===0 &&
        GTD.A.filter(a=>a.reading==='passage').length===43 &&
        GTD.A.filter(a=>a.reading==='checked').length===426 &&
        GTD.A.some(a=>a.id==='H0257' && a.clip_more.split(' ').length===4 &&
          a.text.includes('FRANK S. WOODSON.') && a.text.includes('Williams Denies His Guilt.'))''')
    page.select_option('#f-source','hegg')
    assert '75 case files match' in page.inner_text('#result-count')
    page.select_option('#f-source','')
    page.evaluate("GTD.openRecord('anat-19020923-51127-01')")
    page.click('#record .source-jumps button:has-text("Newspapers")')
    assert page.locator('#record [data-aid=H0092] a.clip img').count()==2
    page.locator('#record [data-aid=H0092] [role=tab]').last.click()
    assert 'Page 5' in page.inner_text('#record [data-aid=H0092] .art-text')
    assert page.evaluate('''() => GTD.A.filter(a=>a.reading).every(a=>{
      const card=GTD.articleCard(a);
      return a.text && a.clip &&
        [...card.querySelectorAll('a.clip img')].map(i=>i.getAttribute('src')).join(' ') === [a.clip,a.clip_more].filter(Boolean).join(' ');
    })''')
    assert 'page 5' in page.inner_text('#record [data-aid=H0092]')
    page.keyboard.press('Escape')
    page.evaluate("GTDPress.show('A0038')")
    editorial = page.locator('.press-reader[open] [data-aid=A0038]')
    assert 'unchecked' not in editorial.inner_text()
    editorial.get_by_role('tab', name='Full transcript').click()
    text = editorial.locator('.art-text').text_content()
    assert text.startswith('The Lynchburg Advance in recalling') and text.endswith('such cruelty.')
    assert len(text.split('\n\n')) == 4 and 'in favor of humanity.' in text
    page.keyboard.press('Escape')
    page.evaluate("GTDPress.show('A0335')")
    marable = page.locator('.press-reader[open] [data-aid=A0335]')
    assert marable.locator('a.clip img').count() == 10
    marable.get_by_role('tab', name='Full transcript').click()
    marable.get_by_role('tabpanel').get_by_text('Find a section').click()
    marable.get_by_role('button', name='6 · McGuire’s order').click()
    assert page.evaluate('document.activeElement.textContent') == 'THE ORDER TO DELIVER.'
    assert marable.locator('.art-text').text_content().endswith('Editor Mitchell and Mr. Selden.')
    page.keyboard.press('Escape')
    page.evaluate("GTDPress.show('A0068')")
    page.locator('.press-reader[open] [role=tab]').last.click()
    assert 'ROBBED OF HER ALL' in page.inner_text('.press-reader .art-text')
    page.keyboard.press('Escape')
    assert page.locator('[data-stat^="ai_"]:not(#ai *)').count()==0
    assert page.evaluate("""() => ['A0784','A0785','A0612','A0613'].every(id=>{
      const a=GTD.A.find(a=>a.id===id);
      return a.by.includes('Kevin Hegg') && a.by.includes('ChatGPT');
    })""")
    assert page.locator('.chapters small').all_text_contents() == ['Part 1', 'Part 2', 'Part 3']
    assert page.locator('#pattern #life-svg path[data-area]').count() == 133
    assert page.locator('.nav a[href="#map"]').get_attribute('data-group') == 'Body'
    assert page.locator('.nav a[href="#executions-by-year"]').get_attribute('data-group') == 'Life'
    assert page.locator('#years i').count() == page.evaluate('GTD.ALL.length')
    slider = page.get_by_role('slider', name='Execution year', exact=True)
    previous_year = page.get_by_role('button', name='Previous year', exact=True)
    next_year = page.get_by_role('button', name='Next year', exact=True)
    for control in (previous_year, next_year):
        bounds = control.bounding_box()
        assert bounds['width'] >= 44 and bounds['height'] >= 44
    assert slider.input_value() == '1962'
    assert page.inner_text('#life-total') == '484 executions'
    assert '482 mapped' in page.inner_text('#life-summary')
    page.select_option('#life-offense','rape-related')
    assert page.locator('#years i').count()==112
    assert page.locator('#years i[data-race="Black"]').count()==109
    assert page.locator('#years button[value="1951"] i').evaluate_all("nodes=>nodes.map(n=>n.dataset.race)")==['White']+['Black']*7
    page.select_option('#life-race','White')
    assert page.inner_text('#life-total')=='3 executions'
    page.select_option('#life-offense','attempt')
    assert page.inner_text('#life-total')=='0 executions'
    page.select_option('#life-race','Black')
    assert page.inner_text('#life-total')=='29 executions'
    page.click('#life-reset')
    assert page.locator('#years i').count()==484
    page.click('#life-single')
    slider.fill('1951')
    assert page.locator('#life-svg path[data-area="51690"]').get_attribute('data-count') == '7'
    page.click('#life-list [data-locality="51690"]')
    assert page.locator('#life-list [data-record]').count() == 7
    page.click('#life-full')
    page.select_option('#life-place','51165')
    assert 'Pink Barbour' in page.inner_text('#life-list')
    page.click('#life-full')
    slider.press('Home')
    assert previous_year.is_disabled() and next_year.is_enabled()
    assert page.inner_text('#annual').startswith('1865') and 'Marcellus' in page.inner_text('#annual')
    slider.press('End')
    assert next_year.is_disabled() and previous_year.is_enabled()
    assert page.inner_text('#year-label') == '1962'
    assert page.locator('#years [aria-pressed=true]').get_attribute('value') == '1962'
    slider.fill('1901')
    next_year.click()
    assert slider.input_value() == '1902' and page.locator('#annual button').count() == 11
    previous_year.click()
    assert slider.input_value() == '1901' and page.inner_text('#annual').startswith('1901')
    slider.press('ArrowRight')
    assert page.inner_text('#year-label') == '1902'
    assert page.locator('#annual button').count() == 11
    assert page.evaluate("""() => {
      const bar = document.querySelector('#years [aria-pressed=true]').getBoundingClientRect();
      const label = document.querySelector('#year-label').getBoundingClientRect();
      return label.bottom < bar.top && Math.abs(label.x+label.width/2-bar.x-bar.width/2)<1;
    }""")
    page.click('#years button[value="1932"]')
    assert slider.input_value() == '1932'
    assert 'Pannell' in page.inner_text('#annual')
    page.fill('#q', 'Samuel Pannell')
    assert page.locator('.res').count() == 1
    page.locator(".res").scroll_into_view_if_needed()
    page.wait_for_function("document.fonts.status === 'loaded'")
    page.click('.res')
    assert page.locator('#record .source-jumps button:has-text("The story")').count()==1
    page.click('#record .source-jumps button:has-text("Newspapers")')
    assert 'does not name Sam Pannell' in page.inner_text('#record [data-aid=A0784]')
    for aid in ('A0784','A0792','A0793','A0794','A0787'):
        card = page.locator('#record [data-aid='+aid+']')
        card.scroll_into_view_if_needed()
        card.get_by_role('tab', name='Original image').click()
        assert card.locator('img').evaluate("async img=>{await img.decode();return img.naturalWidth>0}")
        card.get_by_role('tab', name='Transcript').click()
        assert card.locator('.art-text').text_content() == page.evaluate('id=>GTD.A.find(a=>a.id===id).text',aid)
        assert card.locator('.art-text').is_visible()
        assert not card.locator('img').is_visible()
    page.keyboard.press('Escape')
    page.click('#court-bars button:first-child')
    assert page.input_value('#f-source')=='state' and page.input_value('#f-race')=='Black'
    assert '44 case files match' in page.inner_text('#result-count')
    page.click('#f-reset')
    page.fill('#q','Lizzie Miller')
    assert page.locator('.res').count()==1
    page.click('.res')
    assert 'Lillian Pannell Moore' in page.inner_text('#rec-kin')
    # Survivors who may be living: relationship shown, opaque reference ID shown, contact given.
    assert page.locator('#rec-kin .redacted').count()==4
    assert 'The News & Advance' not in page.inner_text('#rec-kin') and '1997' not in page.inner_text('#rec-kin')
    assert all(re.fullmatch(r'KIN-\d{4,}', t) for t in page.locator('#rec-kin .redacted').all_text_contents())
    assert page.locator('#rec-kin a[href="mailto:kevinhegg@gmail.com"]').count()==1
    assert 'original letter has not been located' in page.inner_text('#rec-filing')
    page.click('#rec-kin button')
    assert page.locator('#rec-death').evaluate('n=>n===document.activeElement')
    page.keyboard.press('Escape')
    page.click('#source-matrix tbody tr:nth-child(5) td:last-child button')
    assert page.input_value('#f-source')=='kin'
    assert page.input_value('#q')==''
    assert '310 case files match' in page.inner_text('#result-count')
    page.click('#source-matrix tbody tr:nth-child(2) td:first-of-type button')
    assert page.input_value('#f-era')=='1865-1907'
    assert '25 case files match' in page.inner_text('#result-count')
    page.click('#f-reset')
    page.click('.files-grid [data-record="anat-18950419-51069-01"]')
    assert page.locator('#rec-kin .kin-person').count()==0
    assert page.locator('#rec-kin details').count()==1
    page.keyboard.press('Escape')
    # Relatives who were both executed link to each other's file.
    page.evaluate("GTD.openRecord('anat-19130328-51197-02')")
    page.click('#rec-kin .kin-person button:has-text("Floyd Allen")')
    assert page.locator('#rec-kin .kin-person button').inner_text()=='Claude A. Allen'
    page.keyboard.press('Escape')
    assert page.evaluate("GTD_KIN.flatMap(k=>k.members).filter(m=>m.name.includes('#')).every(m=>m.name==='#')")
    assert page.evaluate("GTD_KIN.flatMap(k=>k.members).filter(m=>m.name==='#').length")==28
    assert page.evaluate("new Set(GTD_KIN.flatMap(k=>k.members).filter(m=>m.name==='#').map(m=>m.ref)).size")==28
    assert page.evaluate("GTD.A.find(a=>a.id==='A0779').text.match(/\\[KIN-\\d{4,}\\]/g).length")==4
    page.click('summary:has-text("Browse certificates and death registers")')
    page.click('[data-certs="all"]')
    assert page.locator('#certs .cert').count() == page.evaluate('GTD_CERTS.length')
    assert page.locator('#certs .cert-line').count() == page.evaluate('GTD_CERTS.filter(c=>c.detail).length')
    assert page.evaluate('GTD_CERTS.every(c=>c.images>0 && c.images===c.sizes.length)')
    assert page.evaluate("GTD_CERTS.filter(c=>c.images===2).length") == 2
    assert page.locator('a[href*="ancestry"]').count() == 0
    page.click('[data-certs="key"]')
    prev_map, next_map = page.locator('#map-prev'), page.locator('#map-next')
    year = page.locator('#map-range')
    assert next_map.is_disabled() and year.input_value() == '1948'
    for button in (prev_map, next_map):
        bounds = button.bounding_box()
        assert bounds['height']>=44 and bounds['width']>=44
        assert bounds['y'] == year.bounding_box()['y']
    prev_map.click()
    assert year.input_value() == '1947' and page.inner_text('#map-year') == '1947'
    next_map.click()
    assert next_map.is_disabled() and year.input_value() == '1948'
    page.click('#map-play')
    page.wait_for_function("document.querySelector('#map-year').textContent==='1880'")
    assert prev_map.is_disabled()
    next_map.click()
    assert page.get_attribute('#map-play','aria-pressed') == 'false'
    assert year.input_value() == '1881'
    year.fill('1883')
    next_map.click()
    assert page.inner_text('#map-caption').startswith('Through 1884')
    assert page.locator('#map [data-transfer-label]').first.inner_text().lower() == 'board or school'
    prev_map.click()
    assert page.locator('#map [data-transfer-label]').first.inner_text().lower() == 'medical school'
    page.click('#map-all')
    assert next_map.is_disabled() and year.input_value() == '1948'
    assert page.evaluate("""() => {
      const slider=document.getElementById('map-range');
      return [1880,1883,1884,1895,1908,1912,1932,1948,1900,1948].every(y=>{
        slider.value=y; slider.dispatchEvent(new Event('input'));
        if (![...document.querySelectorAll('#map [data-transfer-label]')].every(n=>n.textContent===(y<1884?'Medical school':'Board or school'))) return false;
        const shown=GTD.E.filter(e=>e.year<=y);
        const sent=shown.filter(e=>GTD.cat(e)==='sent');
        const bars=Array.from(document.querySelectorAll('.hub-row b'),b=>+b.textContent);
        return bars.reduce((a,b)=>a+b,0)===sent.length &&
          bars[0]===sent.filter(e=>e.dest==='uva').length &&
          bars[1]===sent.filter(e=>['mcv','ucm'].includes(e.dest)).length &&
          document.querySelectorAll('.m-dot:not(.is-hidden)').length===shown.filter(e=>e.fips).length &&
          document.querySelectorAll('.m-line:not(.is-hidden)').length===sent.filter(e=>e.fips&&['mcv','ucm','uva'].includes(e.dest)).length &&
          document.querySelectorAll('.strips .seen').length===sent.length;
      });
    }""")
    # Test all records by stable execution ID. Each full page must appear inline with a local image and download.
    assert page.evaluate(r"""() => {
      const dlg=document.querySelector('#record'),body=document.querySelector('#rec-body');
      // A large scan may be shown as a lighter copy in reading/. Archive links go only to free, public archives.
      const shown=a=>[a.clip,'reading/'+a.clip.split('/').pop().replace(/\.\w+$/,'.webp')];
      const archives=/^https:\/\/www\.(loc\.gov|virginiachronicle\.com)\//;
      for(const e of GTD.ALL){
        GTD.openRecord(e.id);
        if(body.querySelectorAll('.art[data-aid]').length!==(GTD.artsBy[e.id]||[]).length ||
           body.querySelectorAll('.cert').length!==GTD_CERTS.filter(c=>c.eid===e.id).length ||
           body.querySelector('.cert[data-person]')?.dataset.person && body.querySelector('.cert').dataset.person!==e.id ||
           body.querySelector('a[href*="ancestry"]') ||
           body.querySelector('.death-scan')?.getAttribute('href')!==(e.dc || undefined) ||
           /original register listed this person|added this person during|Notes from the original research sheet/.test(body.textContent))return false;
        for(const c of GTD_CERTS.filter(c=>c.eid===e.id)){
          const imgs=body.querySelectorAll('.death-scan img');
          if(imgs.length!==c.images || body.querySelectorAll('.scan-caption a[download]').length!==c.images)return false;
          for(let i=0;i<c.images;i++){
            const path='img/certs/'+c.file+(i?'-p2':'')+'.jpg';
            if(imgs[i].getAttribute('src')!==path || imgs[i].parentNode.getAttribute('href')!==path)return false;
          }
        }
        for (const a of (GTD.artsBy[e.id]||[])){
          const card=body.querySelector('[data-aid="'+a.id+'"]');
          if(!card || (a.clip && !shown(a).includes(card.querySelector('img')?.getAttribute('src'))))return false;
          if([...card.querySelectorAll('a[href^="http"]')].some(l=>!archives.test(l.href)) || card.querySelectorAll('[role=tab]').length!==(a.clip?2:0))return false;
        }
        if(body.querySelectorAll('a[href*="courtlistener.com"]').length <
            GTD_APPEALS.filter(a=>a.eid===e.id).length)return false;
        if(e.notes.includes('arvasarchive.org/catalog/') && !body.querySelector('a[href*="arvasarchive.org/catalog/"]'))return false;
        if(body.textContent.includes('[object Object]') || body.innerHTML.includes('google.com/'))return false;
        for(const d of body.querySelectorAll('details'))d.open=true;
        if(innerWidth===320 && body.scrollWidth>body.clientWidth+1)return false;
      }
      dlg.close();return true;
    }""")
    assert page.evaluate("""()=>Array.from(new Set(Array.from(document.querySelectorAll('.nav a'),a=>a.dataset.group))).slice(0,4).join()""")=='Life,Body,Dignity,Law'
    if width<500:
        page.click('#here')
        assert page.locator('.menu-groups button').all_text_contents()[:4]==['Life','Body','Dignity','Law']
        page.keyboard.press('Escape')
    def person(d):
        page.evaluate("d=>GTD.openRecord(GTD.ALL.find(e=>e.id.includes(d)).id)",d)
    person('19070607')
    assert 'Death certificate' not in page.inner_text('#rec-body')
    page.keyboard.press('Escape')
    person('19371231')
    page.click('#record .source-jumps button')
    assert '1937-12-31-winzor.jpg' in page.get_attribute('#record .cert .clip','href')
    page.click('#record .cert [role=tab]:nth-child(2)')
    assert page.locator('#record .cert-line').is_visible()
    page.keyboard.press('Escape')
    person('19030116')
    page.click('#record .source-jumps button:has-text("Death register")')
    assert page.locator('#record .death-scan').count()==2
    assert page.locator('#record .death-scan img').last.get_attribute('src').endswith('treadwell-p2.jpg')
    page.keyboard.press('Escape')
    person('18950424')
    page.click('#record .source-jumps button:has-text("Newspapers")')
    card=page.locator('#record [data-aid=A0034]')
    assert card.locator('.clip').count()==1
    card.locator('[role=tab]').nth(1).click()
    assert 'Morris Hopkins' in card.inner_text()
    card.locator('[role=tab]').nth(1).press('ArrowLeft')
    assert card.locator('.clip').is_visible()
    page.click('#record .to-story')
    page.wait_for_url('**/press-network.html*')
    page.locator('#wire-story').wait_for()
    page.wait_for_function("document.querySelector('#wire-story')?.value==='hopkins'")
    assert page.locator('.dispatches button').count()==8
    page.locator('.dispatches button').filter(has_text='Credited reprint').click()
    assert page.locator('.wire-detail a[href^="http"]').count()==0
    assert page.locator('.wire-proof').count()==2
    page.locator('.wire-proof summary').nth(1).click()
    page.locator('.wire-proof [data-aid=A0034]').wait_for()
    page.select_option('#wire-story','harris')
    assert page.locator('.dispatches button').count()==3
    page.locator('.dispatches button').last.click()
    page.locator('.wire-proof summary').first.click()
    page.locator('.wire-proof [role=tab]').filter(has_text='Full transcript').click()
    assert 'fourteen minutes' in page.inner_text('.wire-proof .art-text')
    assert 'By Telegraph to' not in page.inner_text('.wire-proof .art-text')
    page.select_option('#wire-story','hart')
    assert page.locator('.dispatches button').count()==6
    page.select_option('#wire-story','walker')
    page.click('.wire-rail > button:last-of-type')
    assert page.locator('.wire-rail input').input_value()=='1'
    page.click('#wire .btn')
    assert page.locator('.dispatches button').count()==68
    assert page.evaluate("""() => [...document.querySelectorAll('.dispatches button')].every(b=>{
      b.click();return document.querySelector('.wire-detail .wire-proof summary') &&
        !document.querySelector('.wire-detail a[href^="http"]') &&
        b.getAttribute('aria-pressed')==='true' && !document.querySelector('#wire path[d*="NaN"]');
    })""")
    page.select_option('#wire-topic','board')
    assert page.locator('.dispatches button').count()==23
    page.select_option('#wire-kind','ap')
    assert 'Walker' in page.inner_text('.dispatches')
    page.select_option('#wire-era','early')
    assert not page.locator('.wire-layout').is_visible()
    page.click('.wire-stats button')
    assert page.locator('.dispatches button').count()==68
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    assert page.evaluate(r"""() => {
      // A large scan may be shown as a lighter copy in reading/. Archive links go only to free, public archives.
      const shown=a=>[a.clip,'reading/'+a.clip.split('/').pop().replace(/\.\w+$/,'.webp')];
      const archives=/^https:\/\/www\.(loc\.gov|virginiachronicle\.com)\//;
      return GTD.A.every(a=>{
      const card = GTD.articleCard(a), tabs=card.querySelectorAll('[role=tab]');
      if (a.url!=='index.html#news-'+a.id || tabs.length!==(a.clip?2:0)) return false;
      if(a.clip){
        tabs[1].click();
        if(!card.querySelector('.tabpanel:not([hidden])')?.textContent.trim()) return false;
        tabs[0].click();
        if(!shown(a).includes(card.querySelector('.tabpanel:not([hidden]) img')?.getAttribute('src'))) return false;
      }
      return [...card.querySelectorAll('a[href^="http"]')].every(l=>archives.test(l.href));
    });}""")
    page.goto(HOME+'#news-A0128')
    page.locator('.press-reader[open] [role=tab]').last.click()
    assert 'Laura Williams' in page.inner_text('.press-reader .art-text')
    page.keyboard.press('Escape')
    page.locator('[data-newspaper="A0036 A0037"]').first.click()
    assert page.locator('.press-reader[open] .art').count()==2
    page.click('.press-reader header button')
    # Old essay links open the matching case file.
    for file in FILES:
        page.goto('about:blank')
        page.goto(READER+'#'+file)
        page.wait_for_function("name=>document.querySelector('#record[open] #rec-name')?.textContent.toLowerCase().includes(name)",arg=file)
        assert page.evaluate("document.documentElement.scrollWidth") <= width
    page.goto('about:blank')
    page.goto(READER+'#parker/2')
    page.locator('#record[open]').wait_for()
    assert page.evaluate("""() => [...document.querySelectorAll('[data-newspaper]')].every(el=>
      el.dataset.newspaper.split(' ').every(id=>GTD_DATA.articles.some(a=>a.id===id)))""")
    page.locator('#record [data-newspaper=A0031]:visible').first.click()
    page.locator('.press-reader[open] [role=tab]').last.click()
    assert page.locator('.press-reader .tabpanel:not([hidden])').inner_text().strip()
    page.keyboard.press('Escape')
    page.locator('.press-reader').wait_for(state='hidden')
    assert page.locator('#record[open]').count()==1
    check_sources(page, width)
    check_methods(page, width)
    check_network(page, width)
    check_next_steps(page, width)
    assert not errors, errors
    page.close()
    print(width, 'passed')


def check_sources(page, width):
    page.goto((ROOT / 'sources.html').as_uri()+'#two-hangings')
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    # The register captions must agree with the newspaper reports held on this site.
    text = page.inner_text('.library-hangings')
    assert 'Smith and Anna Croxton' in text and 'Anthony and Amanda Jinkins' in text
    assert 'November 4' not in text and 'died in jail' in text
    for aid in ('A0768', 'A0770'):
        assert page.locator(f'.library-hangings a[href="index.html#news-{aid}"]').count()==1
    assert page.evaluate("""async () => { const imgs=[...document.querySelectorAll('.register-strip img')];
      for(const i of imgs){i.loading='eager';await i.decode();} return imgs.length===2; }""")


def check_next_steps(page, width):
    page.goto((ROOT / 'next-steps.html').as_uri())
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    total = page.evaluate("GTD_NEXT.steps.filter(s=>s.kind==='Record').length")
    assert total and page.locator('.next-card').count()==total
    assert page.locator('.next-boxes tbody tr').count()==236
    assert page.locator('.next-place h2').first.inner_text()=='Library of Virginia'
    asked = page.evaluate("GTD_NEXT.steps.filter(s=>s.status==='Asked').length")
    page.click('[data-show="Asked"]')
    assert page.locator('.next-card:not([hidden])').count()==asked
    page.click('[data-show=""]')
    text = page.content()
    assert '@' not in page.inner_text('main') and 'google.com' not in text and 'undefined' not in page.inner_text('main')
    assert 'form submission' not in open(ROOT / 'data' / 'next-steps.js', encoding='utf-8').read()


def check_methods(page, width):
    page.goto(METHODS)
    assert page.locator('#ai #ev-rates tr').count()==2
    assert '341 newspaper entries' in page.locator('#ai').text_content()
    assert '207 distinct Newspapers.com clippings' in page.locator('#ai').text_content()
    assert 'Newspaper' not in page.inner_text('#ai table.ba')
    page.click('#ai details:first-of-type summary')
    assert page.evaluate("document.documentElement.scrollWidth") <= width


def check_network(page, width):
    page.goto(NETWORK)
    # Distinguish entries, town counts and distinct case-locality/town pairs.
    assert page.inner_text('#pn-totals').split()==['602','entries','41','towns','·','276','paths']
    assert page.locator('#pn-case option').count()==300
    assert page.locator('#pn-map g[role=button]').count()==41
    assert page.locator('#pn-map path[d*="NaN"]').count()==0
    assert sum(map(int,page.locator('#pn-ranking b').all_text_contents()))==602
    assert page.evaluate('document.querySelector("#pn-player").scrollWidth<=document.querySelector("#pn-player").clientWidth+1')
    page.click('#pn-play')
    page.wait_for_function("document.querySelector('#pn-date').textContent.startsWith('1866')")
    page.click('#pn-pace .faster')
    assert page.locator('.playback-speed b').all_text_contents()==['2×']*2
    page.wait_for_function("parseInt(document.querySelector('#pn-totals').innerText)>1")
    page.click('#pn-play')
    assert 'Resume' in page.inner_text('#pn-play')
    page.locator('#pn-time').press('End')
    assert '1961' in page.inner_text('#pn-date')
    if width<500:
        page.click('#pn-zoom')
        assert page.evaluate("document.querySelector('#pn-scroll').scrollWidth>innerWidth")
        page.click('#pn-zoom')
    page.click('#pn-size')
    assert page.locator('#pn-big[open] #pn-map').is_visible()
    page.keyboard.press('Escape')
    page.locator('#pn-holder #pn-map').wait_for()
    page.locator('#pn-map g[aria-label^="Richmond,"]').press('Enter')
    assert '311 entries' in page.inner_text('#pn-totals')
    page.click('#pn-clear')
    for section,n in [('law',42),('cases',560),('board',275),('before',79)]:
        page.select_option('#pn-subject',section)
        assert page.inner_text('#pn-totals').startswith(str(n)+' entries')
        if section=='law':
            assert '0 paths' in page.inner_text('#pn-totals')
            assert not page.locator('#pn-map path[stroke]').count()
    page.click('#pn-clear')
    page.select_option('#pn-case','anat-19440526-51840-01')
    assert '4 entries' in page.inner_text('#pn-totals')
    assert page.locator('#pn-items details').count()==4
    page.locator('#pn-items summary').first.click()
    page.locator('#pn-items .art').first.wait_for()
    page.locator('#pn-items button').filter(has_text="See this report").first.click()
    assert page.locator('#pn-evidence').is_visible()
    page.click('#pn-open')
    page.click('#pn-clear')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        for width in [int(w) for w in sys.argv[1:]] or (390, 1280, 320, 768):
            check(browser, width)
        browser.close()
