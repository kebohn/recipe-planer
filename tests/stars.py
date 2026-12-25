from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROME"))
 p=b.new_page(viewport=dict(width=320,height=820))
 p.set_default_timeout(4000)
 p.goto(Path("index.html").resolve().as_uri())
 p.locator('[data-a="show:0"]').click()
 for n in [5,4,3,2,1,5]:
  p.locator('.star-picker button').nth(n-1).click()
  assert p.locator('.star-picker svg[fill="currentColor"]').count()==n
  assert p.evaluate('rate(currentRecipe)')==6-n
  assert p.evaluate('modal.scrollWidth<=modal.clientWidth')
 p.screenshot(path='/tmp/stars.png')
 p.reload()
 assert p.locator('article').first.locator('.star-summary svg[fill="currentColor"]').count()==5
 p.locator('[data-a="show:0"]').click()
 p.locator('[data-a="rate:0"]').click()
 assert p.evaluate('rate(currentRecipe)')==0
 assert p.locator('.star-summary').count()==0
 print("Stars OK")
 b.close()
