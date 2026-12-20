"""Optional headless browser regression: python tests/flight-browser.py (Playwright + Chromium)."""
import http.server, threading, functools, pathlib, json, os
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
    for width,height in [(1440,900),(390,844)]:
        page=browser.new_page(viewport={'width':width,'height':height},accept_downloads=True)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/flight.html')
        page.wait_for_selector('#metrics .metric')
        assert page.locator('body').evaluate('(e)=>e.scrollWidth<=innerWidth'), 'horizontal overflow'
        original=page.locator('#metrics').inner_text()
        page.locator('#branch').click();page.get_by_role('radio',name='London · UK').check()
        assert page.locator('#metrics').inner_text()!=original
        assert 'Δ contribution' in page.locator('#compare').inner_text()
        page.locator('#restore-branch').click();assert page.locator('#metrics').inner_text()==original
        page.locator('#rewind').click();assert page.locator('#metrics').inner_text()!=original
        page.locator('#rewind').click();assert page.locator('#metrics').inner_text()==original
        page.locator('#next').click();page.get_by_role('radio',name='Lead with lower price').check()
        page.locator('#next').click();page.get_by_role('radio',name='Assignment imbalance').check()
        assert 'Investigate assignment imbalance' in page.locator('#step-content').inner_text()
        page.locator('#next').click();page.get_by_role('radio',name='100% after delivery').check()
        page.locator('#next').click();page.get_by_label('Available delivery hours').fill('0');page.get_by_label('Available delivery hours').press('Tab')
        assert '0 deals' in page.locator('#metrics').inner_text()
        with page.expect_download() as dl:page.locator('#download').click()
        data=json.loads(pathlib.Path(dl.value.path()).read_text());assert data['kind']=='illustrative' and data['state']['capacityHours']==0
        page.locator('#file').set_input_files(dl.value.path())
        assert 'reproduced successfully' in page.locator('#status').inner_text()
        page.locator('#reset').click();assert page.locator('#metrics').inner_text()==original
        page.locator('#challenge').click();assert page.get_by_label('Maximum eligible accounts').input_value()=='100';assert '$5,000.00' in page.locator('#metrics').inner_text();assert page.locator('#rubric .rubric-row').count()==9;assert page.locator('#alternatives .strategy').count()==3;page.get_by_role('radio',name='Singapore').check();page.locator('#decision-log [data-restore]').last.click();assert page.get_by_role('radio',name='Dubai · UAE').is_checked();page.locator('#reset').click()
        assert not errors,errors
        page.screenshot(path=f'/tmp/ztp-flight-{width}.png',full_page=True)
        page.close()
    browser.close()
server.shutdown()
print('PASS desktop and mobile: decisions, branch, undo, SRM, zero capacity, JSON export/import, recruiter challenge, rubric, trail replay, reset, no JS errors or horizontal overflow')
