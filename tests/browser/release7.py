from playwright.sync_api import sync_playwright
from pathlib import Path
from zipfile import ZipFile
import json,time,urllib.request
for attempt in range(30):
 try:
  urllib.request.urlopen("http://127.0.0.1:8765/campaign02.html",timeout=1).close();break
 except OSError:
  time.sleep(0.5)
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 page=b.new_page(accept_downloads=True,viewport={'width':1365,'height':900})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:8765/campaign02.html');page.wait_for_selector('.account-item')
 assert '250 / 250' in page.locator('#count').inner_text()
 page.select_option('#market','SG');assert '75 / 250' in page.locator('#count').inner_text()
 page.select_option('#segment','food sector (verify)');assert '50 / 250' in page.locator('#count').inner_text()
 with page.expect_download() as d:page.click('#export-research')
 assert len(Path(d.value.path()).read_text().splitlines())==51
 page.click('#save-segment');page.click('#clear-segment');assert '250 / 250' in page.locator('#count').inner_text()
 page.click('#load-segment');assert '50 / 250' in page.locator('#count').inner_text()
 assert page.get_by_role('button',name='Copy assigned draft').is_disabled()
 page.locator('#account-detail select').select_option('Cleared for draft')
 page.locator('#account-detail form input').first.fill('Synthetic test screening reference')
 page.get_by_role('button',name='Save screening').click()
 assert page.get_by_role('button',name='Copy assigned draft').is_enabled()
 with page.expect_download() as d:page.click('#export-workbook')
 with ZipFile(d.value.path()) as z: assert 'xl/workbook.xml' in z.namelist()
 page.goto('http://127.0.0.1:8765/pipeline-lab.html')
 page.wait_for_selector('#evidence-list .evidence-row');assert 'HOLD' in page.locator('#decision').inner_text()
 page.click('button:has-text("Create revision")');assert 'P1' in page.locator('#versions').inner_text()
 page.click('#approve');assert 'Resolve evidence' in page.locator('#status').inner_text()
 for row in page.locator('.evidence-row').all():
  row.locator('select').select_option('verified')
  row.locator('input').first.fill('Synthetic practice reference')
  row.locator('button').click()
 assert 'PROCEED' in page.locator('#decision').inner_text()
 page.click('#approve');assert 'APPROVED' in page.locator('#versions').inner_text()
 page.locator('#proof').fill('Synthetic practice evidence');page.locator('#advance-form button').click()
 assert 'Discovery' in page.locator('#stages .current').inner_text()
 page.locator('#choices button').nth(1).click();assert 'Strong response' in page.locator('#feedback').inner_text()
 with page.expect_download() as d:page.click('#export')
 report=json.loads(Path(d.value.path()).read_text());assert report['state']['approval']=='P1'
 for width in [390,768,1365]:
  page.set_viewport_size({'width':width,'height':900})
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'overflow {width}'
 assert not errors,errors
 b.close()
 print('Chromium desktop + responsive 390/768/1365; filters, CSV, Excel, evidence gate, approval, lifecycle, negotiation, JSON downloads passed; no uncaught page errors')
