from smoke import *
from pathlib import Path
from datetime import datetime
t.emulate_media(reduced_motion='reduce')
t.clock.install(time=datetime.fromisoformat('2026-12-14T23:59:20+01:00'))
reload()
click('Toevoegen');fill('amount',4);click('Opslaan');t.wait_for_selector('.summary')
assert el('[data-count]').first.inner_text()=='4'
t.clock.fast_forward(49000)
assert el('[data-count]').first.inner_text()=='0'
click('All Time');assert el('[data-count]').first.inner_text()=='4'
menu(1);el(".grid button").nth(13).click();assert '4 × Jonko' in txt() and 'Corrigeren' not in txt()
print("midnight OK")
s=Path('sessions/sw.js')
orig=s.read_text()
try:
 s.write_text(orig.replace('";\nconst files', '-test";\nconst files', 1))
 t.evaluate('''async()=>{let r=await navigator.serviceWorker.ready;await r.update();await new Promise((ok,no)=>{if(r.waiting)return ok();if(!r.installing)return no(Error("missing update"));r.installing.onstatechange=e=>{if(e.target.state==="installed")ok()}})}''')
 t.close()
 import time
 time.sleep(.8)
 t=c.new_page();t.goto(url);t.wait_for_selector('nav')
 keys=t.evaluate('caches.keys()');print(keys);assert len(keys)==1 and keys[0].endswith('-test')
 assert t.evaluate('import("./core.js").then(({d})=>d.entries[0].n)')==4
 c.set_offline(True)
 t.close();t=c.new_page();t.goto(url);t.wait_for_selector('nav')
 assert t.evaluate('import("./core.js").then(({d})=>d.entries[0].n)')==4
 print('PASS update + offline')
finally:s.write_text(orig)
