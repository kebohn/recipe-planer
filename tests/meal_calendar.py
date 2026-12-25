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
    tap("monthly")
    for width in [320,390,768,1024,1440]:
        page.set_viewport_size(dict(width=width,height=820))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        assert page.locator('.month-meal:not(.outside)').count()==31
    page.set_viewport_size(dict(width=390,height=840))
    tap("next")
    assert "Januar 2027" in page.locator(".dates").inner_text()
    first=page.locator('.month-meal:not(.outside)').first
    label=first.locator(".dish-name").text_content()
    first.tap()
    assert label==page.locator(".recipehead h2").inner_text()
    assert "1. Januar" in page.locator(".detail-date").inner_text()
    tap("list:4")
    assert label in page.locator(".summary").inner_text()
    tap("tab:0")
    first.tap()
    page.locator('dialog [data-a="swap:4"]').tap()
    new_id=page.evaluate("plan.includes(99)?98:99")
    tap("choose:"+str(new_id))
    assert first.locator('.dish-name').text_content()==page.evaluate('recipes[plan[4]].title')
    page.locator('#jump-date').fill('2028-02-29')
    assert page.locator('.month-meal:not(.outside)').count()==29
    tap("weekly")
    assert page.evaluate('date(1).getUTCDate()')==29
    tap("now")
    assert page.evaluate("week===monday")
    assert not errors,errors
    print("Calendar OK")
    browser.close()
