from playwright.sync_api import sync_playwright
from pathlib import Path
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    page = browser.new_page(viewport={"width":390,"height":840},has_touch=True)
    page.clock.set_fixed_time('2026-12-25T10:00:00Z')
    page.set_default_timeout(5000)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(Path("index.html").resolve().as_uri())
    def tap(key):
        page.locator('[data-a="'+key+'"]:visible').first.tap()
    tap('daily')
    for width in [320,375,390,768,1024,1360]:
        page.set_viewport_size(dict(width=width,height=840))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        assert page.locator('.daily-view li').count()==3
        if os.getenv("CAPTURE"): page.screenshot(path='/tmp/day%d.png'%width)
    page.set_viewport_size(dict(width=390,height=840))
    tap("jump:6")
    tap("next")
    assert page.locator("#jump-date").input_value()=="2026-12-28"
    tap("prev")
    assert page.locator("#jump-date").input_value()=="2026-12-27"
    tap("swap:6")
    tap("choose:99")
    title=page.locator('.daily-summary h2').inner_text()
    assert title==page.evaluate("recipes[99].title")
    tap("list:6")
    assert title in page.locator(".summary").inner_text()
    tap("tab:0")
    tap("weekly")
    tap("monthly")
    tap("daily")
    assert page.locator("#jump-date").input_value()=="2026-12-27"
    tap("cook:99")
    assert page.locator("dialog .cook").is_visible()
    tap("close")
    tap("now")
    assert page.locator("#jump-date").input_value()=="2026-12-25"
    page.locator("#jump-date").fill('2027-01-01')
    assert "1. Januar" in page.locator(".daily-date").inner_text()
    assert not errors,errors
    print("Day OK")
    browser.close()
