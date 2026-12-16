from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 for w,h in [(1200,740),(390,844)]:
  t=b.new_page(viewport=dict(width=w,height=h))
  t.set_default_timeout(4800)
  errs=[]
  t.on('pageerror',lambda e:errs.append(str(e)))
  t.goto(sys.argv[1] if len(sys.argv)>1 else Path('index.html').resolve().as_uri())
  t.evaluate('document.fonts.ready')
  click=t.click
  if errs: print(errs)
  assert len(set(t.evaluate("Array.from({length:16},()=>{document.querySelector('#cat').click();return document.querySelector('#talk').innerText})")))==16
  click('#browse')
  t.wait_for_timeout(350)
  assert t.locator('.tile').count()==8
  t.fill('#quantity','750')
  click('.tile[data-id="4"]')
  t.wait_for_timeout(850)
  assert t.locator('#focused').evaluate('e=>e.style.opacity')=='1'
  t.wait_for_function("queue.length===0")
  assert t.inner_text('#weight')=='۷۵۰ گرم'
  click('.order')
  click('#sample')
  t.select_option('[name=zone]','1')
  assert '۳۱۷٬۵۰۰' in t.inner_text('#totals')
  click('.primary')
  assert 'ثبت شد' in t.inner_text('#title')
  click('#close')
  click('#manage')
  assert 'سفارش جدید' in t.inner_text('#bill')
  click('.primary')
  click('.tabs button:first-child')
  t.fill('fieldset:first-child input[type=number]','777000')
  click('.primary')
  click('#close')
  t.reload()
  assert '۷۷۷' in t.inner_text('.product:first-child')
  print(w,errs)
  assert not errs
