from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,threading

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"))
    page=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    page.set_default_timeout(8000)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    for path,mode,selector in [('tag.html','daily','.daily-view'),('monat.html','monthly','.month-grid'),('','weekly','.layout')]:
        page.goto(url+path)
        assert page.locator(selector).is_visible()
        assert page.locator('.cal-mode [aria-pressed=true]').get_attribute('data-a')==mode
        for width in [320,390,768,1024,1440]:
            page.set_viewport_size(dict(width=width,height=844))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(path,width)
            assert page.evaluate('Array.from(document.querySelectorAll(".cal-mode button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)')
    page.wait_for_function('navigator.serviceWorker.controller!==null')
    page.context.set_offline(True)
    for mode,path in [('daily','tag.html'),('monthly','monat.html')]:
        page.locator('[data-a="'+mode+'"]').tap()
        assert page.url==url+path
        page.reload()
        assert page.locator('.cal-mode [aria-pressed=true]').get_attribute('data-a')==mode
    assert not errors,errors
    print("Calendar routes OK")
    browser.close()
server.shutdown()
