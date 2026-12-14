import http.server, threading, tempfile, shutil
from pathlib import Path
# Isoleer de testserver en simuleer een GitHub Pages-projectpad.
root=Path(__file__).resolve().parents[1]
temp=tempfile.TemporaryDirectory()
import os
os.chdir(temp.name)
Path('sessions').mkdir()
for source in root.iterdir():
 if source.is_file() and source.suffix in ('.js','.css','.webmanifest','.png','.html'):
  shutil.copyfile(source,Path('sessions')/source.name)

class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
import os,json
p=sync_playwright().start()
b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
c=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,timezone_id='Europe/Amsterdam')
t=c.new_page()
t.set_default_timeout(6000)
errors=[]
def err(e):
 print("ERROR",e)
 errors.append(e)
t.on('pageerror',err)
t.on('console',lambda m:print(m.text) if m.type=='error' else None)
url='http://127.0.0.1:'+str(server.server_port)+'/sessions/'
t.goto(url)
t.wait_for_selector('nav')
t.evaluate('navigator.serviceWorker.ready.then(()=>true)')
def click(s):t.get_by_text(s,exact=True).last.click()
def el(s):return t.locator(s)
def fill(k,s):el('#'+k).fill(str(s))
def sel(k,v):el('#'+k).select_option(label=v)
def txt():return el('main').inner_text()
def snap(s):t.wait_for_timeout(650);t.screenshot(path=s+'.png')
def reload():
 t.reload();t.wait_for_selector('nav')
def menu(i):
 t.evaluate('i=>document.querySelectorAll("nav button")[i].click()',i)
def game(i):
 menu(2 if i<9 else 3)
 el('.link').nth(i if i<9 else 0 if i==9 else i-8).click()
def start(i,mode=None):
 game(i)
 if mode:sel('mode',mode)
 click('Starten' if i!=3 else 'Rad instellen')
if __name__=='__main__':
 snap('home')
 print(txt())
 click("Toevoegen");snap('add')
 print(txt())
