import os, threading
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
    legacy=True
    def log_message(self,*args): pass
    def do_GET(self):
        if self.legacy and self.path in ['/sw.js','/app.js']:
            data= (b"""self.addEventListener('install', e=>e.waitUntil(caches.open('tischzeit-v5').then(c=>c.add('/app.js'))));
            self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
            self.addEventListener('fetch',e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request))))""" if self.path=='/sw.js' else b"window.legacy=true;")
            self.send_response(200)
            self.send_header('Content-type','text/javascript')
            self.end_headers()
            self.wfile.write(data)
        else: super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME'))
    ctx=browser.new_context(viewport=dict(width=390,height=844))
    old=ctx.new_page()
    old.goto(url+'favicon.svg')
    old.evaluate("navigator.serviceWorker.register('/sw.js')")
    old.wait_for_function('navigator.serviceWorker.controller!==null')
    old.evaluate("localStorage.tischzeit=JSON.stringify({meta:{ratings:{1:1}}})")
    Handler.legacy=False
    page=ctx.new_page()
    page.set_default_timeout(12000)
    page.on('pageerror',lambda e: print(e))
    page.goto(url+'kalender.html',wait_until='commit')
    page.locator('.month-grid').wait_for()
    assert page.evaluate('rate(1)')==1
    ctx.set_offline(True)
    page.goto(url+'kalender.html',wait_until='commit')
    page.locator('.month-grid').wait_for()
    page.evaluate('localStorage.tischzeitFamily="a".repeat(64)')
    page.reload()
    page.locator('#pendingPlan').wait_for()
    ctx.route('**/plan',lambda route:route.fulfill(json={'version':1,'data':{}},headers={'Access-Control-Allow-Origin':'*'}))
    ctx.set_offline(False)
    page.locator('.month-grid').wait_for()
    print('Calendar update OK')
    browser.close()
server.shutdown()
