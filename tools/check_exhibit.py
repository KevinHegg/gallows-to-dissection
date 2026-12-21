"""Check the static exhibit with Python Playwright and Chromium.
Use CHROMIUM_PATH for a system browser. Run from any directory.
"""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT / 'index.html').as_uri()
READER = (ROOT / 'casefiles.html').as_uri()
FILES = ['parker', 'green', 'hart', 'pannell', 'jackson', 'marable']


def check(browser, width):
    page = browser.new_page(viewport={'width': width, 'height': 880}, reduced_motion='reduce')
    page.set_default_timeout(5000)
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.goto(HOME)
    assert not errors, errors
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    assert page.evaluate(r"""() => {
      const ids = new Set(GTD.ALL.map(e=>e.id));
      return ids.size === GTD.ALL.length &&
        GTD.E.every(e=>e.year>=1880 && e.year<=1948) &&
        GTD.E.length + GTD.S.early + GTD.S.n_after === GTD.ALL.length &&
        GTD.A.every(a=>a.date<'1929' || (!a.text && !a.clip)) &&
        GTD_CERTS.every(c=>ids.has(c.eid)) && GTD_APPEALS.every(a=>ids.has(a.eid)) &&
        !/(drive|docs)\.google\.com/.test(JSON.stringify([GTD_DATA,GTD_CERTS,GTD_APPEALS])) &&
        [...document.querySelectorAll('[data-record]')].every(b=>ids.has(b.dataset.record)) &&
        [...document.querySelectorAll('[data-stat]')].every(b=>b.dataset.stat in GTD.S) &&
        [...document.querySelectorAll('a[href^="#"]')].every(a=>!a.hash ||
          (a.hash.startsWith('#r-') ? ids.has(a.hash.slice(3)) : document.getElementById(a.hash.slice(1))));
    }""")
    assert page.locator('#years i').count() == page.evaluate('GTD.ALL.length')
    page.select_option('#years+select', '1865')
    assert '1865' in page.inner_text('#annual')
    page.select_option('#years+select', '1932')
    assert 'Pannell' in page.inner_text('#annual')
    page.fill('#q', 'Samuel Pannell')
    assert page.locator('.res').count() == 1
    page.locator(".res").scroll_into_view_if_needed()
    page.wait_for_function("document.fonts.status === 'loaded'")
    page.click('.res')
    page.locator('#record a[href="casefiles.html#pannell"]').wait_for(state="visible")
    page.keyboard.press('Escape')
    page.click('[data-certs="all"]')
    assert page.locator('#certs .cert').count() == page.evaluate('GTD_CERTS.length')
    assert page.locator('#certs .cert-line').count() == page.evaluate('GTD.S.n_images')
    page.click('#map-play')
    page.wait_for_function("document.querySelector('#map-year').textContent==='1880'")
    page.click('#map-play')
    page.click('#map-all')
    assert page.evaluate("""() => {
      const slider=document.getElementById('map-range');
      return [1880,1895,1908,1912,1932,1948,1900,1948].every(y=>{
        slider.value=y; slider.dispatchEvent(new Event('input'));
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
    assert page.locator('.dispatches button').count() == 3
    page.click('#wire .btn')
    assert page.locator('.dispatches button').count() == 43
    assert page.evaluate("""() => [...document.querySelectorAll('.dispatches button')].every(b=>{
      b.click();return document.querySelector('.wire-detail a[href^="https://"]') &&
        b.getAttribute('aria-pressed')==='true' && !document.querySelector('#wire path[d*="NaN"]');
    })""")
    page.select_option('#wire select:first-child','hopkins')
    assert page.locator('.wire-detail a').count() == 2
    page.select_option('#wire select:first-child','pannell')
    assert page.locator('.dispatches button').count() == 2
    for file in FILES:
        page.goto(READER+'#'+file)
        page.wait_for_function("name=>document.querySelector('#bar-title').textContent.toLowerCase().includes(name)",arg=file)
        assert page.evaluate("document.documentElement.scrollWidth") <= width
    assert not errors, errors
    page.close()
    print(width, 'passed')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
        for width in (390, 1280, 320, 768):
            check(browser, width)
        browser.close()
