from playwright.sync_api import sync_playwright
from pathlib import Path
import os

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"))
    url=Path("index.html").resolve().as_uri()
    for agent, instruction in [("Android","Chrome"),("iPhone","Safari"),("Desktop","Edge")]:
        p=browser.new_page(viewport=dict(width=320,height=800),user_agent=agent,has_touch=True)
        p.set_default_timeout(4000)
        p.goto(url)
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        p.locator('#installBar [data-a="install"]').tap()
        assert instruction in p.locator("#installHelp").inner_text()
        p.locator('dialog .close').tap()
        p.locator('[data-a="menu"]').tap()
        p.locator('[data-a="hideInstall"]').tap()
        p.reload()
        assert p.locator("#installBar").is_hidden()
        p.locator('[data-a="menu"]').tap()
        p.locator('[data-a="settings"]').tap()
        p.evaluate("""() => {
            window.prompts=0;
            const event=new Event('beforeinstallprompt',{cancelable:true});
            event.prompt=async()=>window.prompts++;
            event.userChoice=Promise.resolve({outcome:"accepted"});
            window.dispatchEvent(event);
        }""")
        p.locator('#installSettings button').tap()
        assert p.evaluate("window.prompts")==1
        p.evaluate("window.dispatchEvent(new Event('appinstalled'))")
        assert "installiert" in p.locator("#installSettings").inner_text()
        p.close()
    p=browser.new_page()
    p.add_init_script('Object.defineProperty(navigator,"standalone",{value:true})')
    p.goto(url)
    assert p.locator("#installBar").is_hidden()
    browser.close()
    print("Install UI OK")
