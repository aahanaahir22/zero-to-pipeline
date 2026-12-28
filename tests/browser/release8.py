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
   f.locator('[name=minutes]').fill('12')
   f.locator('[name=kind]').select_option('owner-self-test')
   for field in ['research','qualification','negotiation','capacity']:f.locator('[name='+field+']').select_option('completed')
   for field,value in [('ease','Easy'),('intent','Maybe')]:f.locator('[name='+field+']').select_option(label=value)
   f.locator('[name=consent]').check()
   with page.expect_download() as d:f.get_by_role('button').click()
   feedback=json.loads(Path(d.value.path()).read_text());assert feedback['consentToShare'] is True and feedback['reference']=='synthetic-test' and feedback['kind']=='owner-self-test'
   page.goto(base+'validation.html')
   assert '8.80%' in page.locator('#a-rate').inner_text()
   assert '12.80%' in page.locator('#b-rate').inner_text()
   page.select_option('#cutoff','2026-12-08')
   assert page.locator('#a-rate').inner_text()=='Not mature'
   page.select_option('#cutoff','2026-12-15')
   with page.expect_download() as replay:page.click('#download-practice')
   assert len(Path(replay.value.path()).read_text().splitlines())==251
   page.locator('#pilot-files').set_input_files({'name':'fixture.json','mimeType':'application/json','buffer':json.dumps(feedback).encode()})
   page.wait_for_function("document.querySelector('#pilot-status').textContent.includes('1 owner self-test')")
   assert page.locator('#pilot-n').inner_text()=='0'
   assert page.locator('#export-pilot').is_disabled()
   for key,value in [('baseline-start','2026-11-01'),('baseline-end','2026-11-07'),('baseline-value','7'),('baseline-source','fixture-only'),('followup-start','2026-11-08'),('followup-end','2026-11-14'),('followup-value','14'),('followup-source','fixture-only')]:page.locator('#'+key).fill(value)
   page.locator('#impact-form').get_by_role('button',name='Calculate documented comparison').click()
   assert page.locator('#relative').inner_text()=='100%'
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width,'validation')
   for path,selector,message in [('rooms.html','#status','Private rooms are not enabled'),('crm.html','#status','Owner login required'),('copilot.html','#model-status','On-device model')]:
    page.goto(base+path)
    page.wait_for_function('(x)=>document.querySelector(x[0]).textContent.includes(x[1])',arg=[selector,message])
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(name,width,path)
    page.keyboard.press('Tab');assert page.evaluate('document.activeElement !== document.body')
    assert page.locator('h1').count()==1
    assert page.locator('input:not([type=hidden]),textarea,select').evaluate_all('(els)=>els.every(e=>e.labels?.length || e.getAttribute("aria-label"))'),(name,path)
   page.unroute('**/api/crm')
   def crm_fixture(route):
    if route.request.method=='GET':
     route.fulfill(status=200,json={'configured':True})
    else:
     b=route.request.post_data_json
     assert b['verify'] is True
     route.fulfill(status=200,json={'recordCount':1,'next':None if b.get('cursor') or b['type']!='companies' else '123','syncedAt':'2026-12-28T00:00:00Z'})
   page.route('**/api/crm',crm_fixture)
   page.goto(base+'crm.html')
   page.click('#verify')
   page.wait_for_function("document.querySelector('#verify-status').textContent.includes('3 / 3 read scopes verified')")
   with page.expect_download() as receipt:page.click('#export-receipt')
   receipt_data=json.loads(Path(receipt.value.path()).read_text())
   assert receipt_data['verified']==3 and receipt_data['checks'][0]['pages']==2 and all('next' not in x and 'cursor' not in x for x in receipt_data['checks'])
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
