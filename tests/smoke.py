from playwright.sync_api import sync_playwright
from pathlib import Path
import os
options = {"executable_path":os.environ["CHROME"]} if "CHROME" in os.environ else {}
with sync_playwright() as pw:
 b=pw.chromium.launch(**options)
 p=b.new_page(viewport={'width':1360,'height':940})
 p.on('pageerror',lambda e: print(e))
 p.clock.set_fixed_time('2026-12-25T10:00:00Z')
 p.goto(Path('index.html').resolve().as_uri())
 p.set_default_timeout(5000)
 def click(a):p.locator('[data-a="'+a+'"]').filter(visible=True).first.click()
 def check():assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert 'Dezember 2026' in p.locator('.dates').inner_text()
 for w in [1024,850,768,390,320]:
  p.set_viewport_size(dict(width=w,height=844))
  check()
  click('show:0');click('list:0');check();click('tab:0')
 seen=[]
 for i in range(5):
  seen+=p.evaluate('plan.slice()')
  click('next')
 assert len(set(seen))==35 and p.evaluate('plan')==seen[:7]
 click('now');click('swap:0');click('choose:1')
 p.reload()
 assert p.evaluate('plan.slice(0,2)')==[1,0]
 click('swap:0');click('choose:0')
 click('tab:2');click('day:0')
 def carrot():return p.locator('label').filter(has_text='Rüebli')
 carrot().click();click('day:-1')
 assert '550 g' in carrot().inner_text()
 click('day:1');assert not carrot().locator('input').is_checked()
 click('tab:1');check()
 p.fill('input[type=search]','falafel')
 click('detail:38');click('assign:38');click('put:2')
 assert p.evaluate('plan[2]')==38
 click("today");p.wait_for_function("document.activeElement.closest('.today')")
 click("tab:2");click("day:-1");click("remaining")
 count=p.locator("label").count()
 p.locator("label").first.click()
 assert p.locator("label").count()==count-1
 click("remaining");assert p.locator("input:checked").count()>0
 click("family");check();click("close")
 click("tab:1")
 for idx,term,ingredient in [(40,"Süßkartoffel-Linsensalat","Halloumi"),(41,"Kürbissuppe","Kürbiskerne"),(42,"Spinat Quiche","Kuchenteig")]:
  p.fill("input[type=search]",term)
  click("detail:"+str(idx));check()
  assert ingredient in p.locator("dialog").inner_text()
  click("assign:"+str(idx));click("put:"+str(idx-40))
  click("show:"+str(idx-40));click("list:"+str(idx-40))
  assert ingredient in p.locator("aside").inner_text()
  click("tab:1")
 p.reload()
 assert p.evaluate("plan.slice(0,3)")==[40,41,42]
 print("OK")
