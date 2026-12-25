from playwright.sync_api import sync_playwright
from pathlib import Path
import os

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME"))
    page = browser.new_page(has_touch=True)
    page.goto(Path("index.html").resolve().as_uri())
    page.evaluate("document.fonts.ready")
    for width in [320,375,390,430,640,768,1024,1440]:
        page.set_viewport_size(dict(width=width,height=820))
        page.emulate_media(color_scheme="dark" if width in (375,430,1024) else "light")
        page.reload()
        page.locator('[data-a="next"]').tap()
        for tab in range(3):
            page.locator(f'[data-a="tab:{tab}"]').tap()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"),(width,tab)
            assert page.evaluate('Array.from(document.querySelectorAll(".tools")).every(t=>t.offsetHeight<=64)'),(width,tab)
            assert page.evaluate('Array.from(document.querySelectorAll("nav button, .tools button, .top-actions button:not([hidden])")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),(width,tab)
    browser.close()
    print("Responsive OK")
