"""Public recruiter UX regression; use CHROMIUM_PATH and optionally AXE_PATH."""
import http.server, threading, functools, pathlib, os, json, time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for w,h in [(320,800),(360,800),(390,844),(768,1024),(1024,768),(1440,900),(1920,1080)]:
        page=browser.new_page(viewport={'width':w,'height':h},reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url+'/')
        page.wait_for_selector('#decision-output .result-row')
        assert page.locator('body').evaluate('(e)=>e.scrollWidth<=innerWidth'),f'overflow at {w}'
        assert page.locator('#route-orb').evaluate('(c)=>c.width>0')
        assert page.locator('#motion-toggle').get_attribute('aria-pressed')=='true'
        # Role change and link copy/navigation are independent of public practice records.
        page.locator('[data-role="technical"]').click()
        assert 'Engineering' in page.locator('#cap-list').inner_text() and 'role=technical' in page.url
        page.locator('[data-cap="security"]').click()
        assert 'private records' in page.locator('#cap-detail').inner_text()
        page.locator('[data-role="marketing"]').click()
        page.locator('[data-cap="experiment"]').click()
        assert page.locator('#cap-detail a').first.get_attribute('href')=='experiment.html'
        page.locator('#guide-next').click();assert 'Interest' in page.locator('#guide-body').inner_text()
        page.locator('[data-act="4"]').click();assert '₹45,000' in page.locator('#guide-body').inner_text() and 'NOT COLLECTED' in page.locator('#guide-body').inner_text()
        assert page.locator('#engine-mode').inner_text()=='DELIVERY'
        base=page.locator('#decision-output').inner_text()
        page.locator('input[name=offer][value=discount]').check()
        assert page.locator('#decision-output').inner_text()!=base
        page.locator('input[name=offer][value=walk]').check()
        assert '-$0.00' not in page.locator('#decision-output').inner_text()
        assert not errors,errors
        if w in (390,1440):
            page.goto(url+'/')
            page.wait_for_selector('#decision-output .result-row')
            page.screenshot(path=f'/tmp/ztp5-{w}.png',full_page=True)
            axe=os.getenv('AXE_PATH')
            if axe:
                page.add_script_tag(path=axe)
                a=page.evaluate('async()=>{let r=await axe.run({runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}});return {violations:r.violations.map(x=>({id:x.id,targets:x.nodes.map(n=>n.target)})),passes:r.passes.length}}')
                print(f'axe {w}: {json.dumps(a)}')
            timing=page.evaluate('()=>{const t=performance.getEntriesByType("navigation")[0];return {domContentLoaded:Math.round(t.domContentLoadedEventEnd),loadEventEnd:Math.round(t.loadEventEnd)}}')
            print(f'local timing {w}: {timing}')
        page.goto(url+'/?role=growth#capabilities')
        assert page.locator('[data-role="growth"]').get_attribute('aria-pressed')=='true'
        page.goto(url+'/flight.html?challenge=1#lab')
        page.wait_for_selector('#metrics .metric')
        assert page.get_by_label('Maximum eligible accounts').input_value()=='100'
        assert '$5,000.00' in page.locator('#metrics').inner_text()
        assert 'REVISE' in page.locator('#recommendation').inner_text() or 'HOLD' in page.locator('#recommendation').inner_text()
        assert page.locator('body').evaluate('(e)=>e.scrollWidth<=innerWidth'),f'flight overflow at {w}'
        assert '-$0.00' not in page.locator('body').inner_text()
        page.locator('.xray summary').click();assert 'Expected contribution' in page.locator('#xray-values').inner_text()
        if w==1440:page.screenshot(path='/tmp/ztp5-flight.png',full_page=True)
        page.goto(url+'/#case');page.wait_for_url('**/workbench.html#case')
        assert not errors,errors
        page.close()
    page=browser.new_page(viewport={'width':1440,'height':900})
    page.goto(url+'/');page.wait_for_selector('.route-stage.is-ready')
    assert page.locator('#motion-toggle').get_attribute('aria-pressed')=='false'
    page.locator('#motion-toggle').click();assert page.locator('body').evaluate('(e)=>e.classList.contains("motion-paused")')
    page.locator('#motion-toggle').click();assert not page.locator('body').evaluate('(e)=>e.classList.contains("motion-paused")')
    page.goto(url+'/experiment.html')
    assert 'Inconclusive' in page.locator('#result .decision').inner_text()
    for mode,decision in [('candidate','Candidate: adopt B'),('imbalance','Investigate tracking / protocol')]:
        page.locator('#practice-scenario').select_option(mode);page.locator('#example').click()
        assert decision in page.locator('#result .decision').inner_text()
        assert page.locator('.ci-track').count()==1
    page.close()
    if os.getenv("GENERATE_ASSETS") == "1":
        page=browser.new_page(viewport={'width':1200,'height':630},reduced_motion='reduce')
        page.goto(url+'/');page.wait_for_selector('.cityscape');page.evaluate('document.fonts.ready')
        page.screenshot(path=str(root/'dist/assets/recruiter-preview.jpg'),type='jpeg',quality=88)
        # Generate a simple original typographic favicon from the actual, rendered mark.
        page.locator('.site-header .mark').screenshot(path=str(root/'dist/assets/mark.png'))
        page.goto(url+'/brief.html');page.evaluate('document.fonts.ready')
        page.pdf(path=str(root/'dist/reports/Zero_to_Pipeline_Executive_Brief.pdf'),format='A4',print_background=True,prefer_css_page_size=True)
    browser.close()
server.shutdown()
print('PASS 7 viewports: recruiter modes, guide, offer simulation, role deep links, challenge, legacy route and no page errors or overflow')
