from playwright.sync_api import sync_playwright
from zipfile import ZipFile
from pathlib import Path
import json
base='http://127.0.0.1:8765/'
with sync_playwright() as p:
 for name in ['chromium','firefox','webkit']:
  browser=getattr(p,name).launch()
  for width in [390,1280]:
   page=browser.new_page(accept_downloads=True,viewport={'width':width,'height':900},reduced_motion='reduce')
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('**/api/rooms',lambda route:route.fulfill(status=503,json={'error':'Private rooms are not enabled'}))
   page.route('**/api/crm',lambda route:route.fulfill(status=401,json={'error':'Owner login required'}))
   page.goto(base+'campaign02.html')
   page.wait_for_selector('.account-item')
   with page.expect_download(timeout=30000) as d:page.click('#export-commercial')
   with ZipFile(d.value.path()) as z:assert len([n for n in z.namelist() if n.startswith('xl/worksheets/sheet') and n.endswith('.xml')])==18
   page.goto(base+'pilot.html')
   f=page.locator('#pilot')
   for field,value in [('reference','synthetic-test'),('device',name+' emulation'),('worked','Fixture'),('failure','Fixture')]:f.locator('[name='+field+']').fill(value)
   for field,value in [('completed','All four'),('ease','Easy'),('intent','Maybe')]:f.locator('[name='+field+']').select_option(label=value)
   f.locator('[name=consent]').check()
   with page.expect_download() as d:f.get_by_role('button').click()
   feedback=json.loads(Path(d.value.path()).read_text());assert feedback['consentToShare'] is True and feedback['reference']=='synthetic-test'
   for path,selector,message in [('rooms.html','#status','Private rooms are not enabled'),('crm.html','#status','Owner login required'),('copilot.html','#model-status','On-device model')]:
    page.goto(base+path)
    page.wait_for_function('(x)=>document.querySelector(x[0]).textContent.includes(x[1])',arg=[selector,message])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width,path)
    page.keyboard.press('Tab');assert page.evaluate('document.activeElement !== document.body')
    assert page.locator('h1').count()==1
    assert page.locator('input:not([type=hidden]),textarea,select').evaluate_all('(els)=>els.every(e=>e.labels?.length || e.getAttribute("aria-label"))'),(name,path)
   page.goto(base+'evidence.html')
   assert page.locator('[data-observation]').count()==9
   assert page.locator('[data-stage]').count()==5
   assert '₹45,000' in page.locator('.ev-quote-total').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width,'evidence')
   page.locator('[data-filter="commercial"]').click()
   assert page.locator('#ev-count').inner_text()=='1 record'
   assert page.locator('[data-observation]:visible').count()==9
   page.locator('[data-filter="all"]').click()
   assert page.locator('#ev-count').inner_text()=='5 records'
   page.goto(base+'index.html')
   assert '₹45,000' in page.locator('.visual-outcome').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width,'homepage')
   page.locator('[data-act="4"]').click()
   assert '₹45,000' in page.locator('#guide-body').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width,'guide')
   assert not errors,errors
   page.close()
   print(name,width,'workbook download, pilot consent export, guarded routes, local-model status, keyboard and labels passed')
  browser.close()
