"""Inspect the actual registration POST without creating a GitHub App."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json, os, threading
from urllib.parse import parse_qs,urlsplit
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/anmelden.html'%server.server_port
home='https://kebohn.github.io/recipe-planer/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROME"))
    page=browser.new_page(viewport={"width":390,"height":844},service_workers="block")
    page.set_default_timeout(10000)
    page.on("dialog",lambda dialog:dialog.accept())
    page.route("**/plan",lambda route:route.fulfill(json={"client":None,"linked":False},headers={"Access-Control-Allow-Origin":"*"}))
    page.route("https://github.com/**",lambda route:route.fulfill(status=200,body="Test"))
    page.goto(url)
    with page.expect_request("https://github.com/settings/apps/new?*") as sent:
        page.locator('dialog [data-a="github"]').click()
    req=sent.value
    assert req.method=="POST"
    assert len(parse_qs(urlsplit(req.url).query)["state"][0])==64
    form=parse_qs(req.post_data)
    assert list(form)==["manifest"]
    manifest=json.loads(form["manifest"][0])
    assert manifest["url"]==manifest["redirect_url"]==home
    assert manifest["callback_urls"]==[home]
    assert manifest["hook_attributes"]["url"].startswith("https://")
    assert manifest["hook_attributes"]["active"] is False
    assert not manifest["public"] and not manifest["default_permissions"]
    assert not manifest["default_events"]
    print("GitHub manifest POST OK")
    browser.close()
server.shutdown()
