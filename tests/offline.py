import os, threading, json
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/'%server.server_port
remote=dict(version=1,data={})
def handle(route):
 msg=json.loads(route.request.post_data)
 reply={}
 if remote['version']!=msg['version']:reply.update(data=remote['data'])
 elif 'data' in msg:remote.update(version=remote['version']+1,data=msg['data'])
 route.fulfill(json=dict(reply,version=remote['version']),headers={'Access-Control-Allow-Origin':'*'})
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 errors=[]
 def device():
  p=b.new_page(viewport=dict(width=390,height=844))
  p.set_default_timeout(8000)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.context.route('**/plan',handle)
  p.add_init_script('localStorage.tischzeitFamily="a".repeat(64)')
  p.goto(url)
  p.wait_for_function('revision>0 && navigator.serviceWorker.controller!==null')
  return p
 a=device()
 c=device()
 def click(p,k):p.locator('[data-a="'+k+'"]:visible').first.click()
 def add(p,x):
  click(p,'tab:2');click(p,'extra')
  p.fill('[name=item]',x)
  p.click('#extraform button')
 print(a.evaluate('allRecipes().reduce((s,r)=>{let k=category(r);s[k]=(s[k]||0)+1;return s},{})'))
 click(a,'generate')
 assert a.evaluate('proposal?.length')==7
 click(a,'apply')
 a.wait_for_function('!dirty && !busy')
 a.context.set_offline(True)
 a.reload()
 add(a,'Birnen')
 a.reload()
 assert a.evaluate('entries().length')==1
 add(c,'Äpfel')
 c.wait_for_function('!dirty && !busy')
 a.context.set_offline(False)
 a.wait_for_function('!dirty && entries().length===2')
 c.evaluate('reconcile()')
 c.wait_for_function('entries().length===2')
 click(c,'multi');click(c,'day:2')
 assert c.evaluate('chosenDays.length')==2
 click(c,'tab:1');click(c,'addrecipe')
 for name,v in [('title','Testreis'),('ingredients','200 g Reis'),('steps','Reis kochen')]:c.fill('#recipeform [name='+name+']',v)
 c.click('#recipeform button[type=submit]')
 c.wait_for_function('Object.keys(pref("custom")).length===1')
 c.evaluate('cook(currentRecipe)')
 assert c.evaluate('document.documentElement.scrollWidth<=innerWidth')
 assert not errors,errors
 print('Offline OK')
 b.close()
server.shutdown()
