from smoke import *
t.emulate_media(reduced_motion='reduce')
c.set_offline(True)
t.add_init_script('''let orig=performance.now.bind(performance);window.addTime=0;performance.now=()=>orig()+window.addTime;''')
reload()
def advance(ms):
 t.evaluate('v=>window.addTime+=v',ms)
 t.wait_for_timeout(65)
def state(expr):
 return t.evaluate('import("./core.js").then(({d})=>'+expr+')')
def done():
 t.wait_for_selector('text=Opnieuw spelen')
 print(txt()[:105].replace('\n',' '))
 click('Terug')
def tap(x,y):
 q=el('canvas').bounding_box();t.touchscreen.tap(q['x']+q['width']*x/400,q['y']+q['height']*y/400)
click('Toevoegen');fill('amount',2);sel('content','Mix');fill('g0','0.5');fill('g1','0.2');click('Opslaan');t.wait_for_selector('.summary');menu(1);assert '1 g bekend' in txt() and '0,4 g bekend' in txt()
click('Corrigeren');fill('amount',3);click('Opslaan');t.wait_for_selector('.grid');assert '1,5 g bekend' in txt()
t.on('dialog',lambda a:a.accept())
click('Corrigeren');click('Registratie verwijderen');t.wait_for_selector('.grid');assert state('d.entries.length')==0
print('edit delete OK')
menu(0)
click('Toevoegen');t.evaluate('''window.origTx=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=()=>{throw new DOMException('Simulated','QuotaExceededError')};true''')
click('Opslaan');assert state('d.entries.length')==0
t.evaluate('IDBDatabase.prototype.transaction=window.origTx;true')
click('Opslaan');t.wait_for_selector('.summary');assert state('d.entries.length')==1
print('quota mock + retry OK')
game(1);el('#white').check();click('Starten')
who=[]
for i in range(5):
 click('Bekijk geheim');who.append(el('.big').inner_text());click('Verbergen')
for i in range(5):click('Volgende')
white=who.index('Mr. White · geen woord')
for i in range(5):click('Stemmen');click('Speler '+str(1+(white if white!=i else (white+1)%5)))
fill('answer',max(who,key=who.count));click('Raden');done()
# Zet de klok stil zodat het tweede blok aan de tegenoverliggende rand blijft.
t.evaluate('performance.now=()=>window.addTime')
start(15)
tap(100,250)
t.wait_for_function("document.querySelector('#hud').textContent.startsWith('1 pt')")
tap(100,250)
t.wait_for_selector('text=1 punt · 1 blok')
done()
reload()
game(13);t.evaluate('Math.random=()=>.5');click('Starten')
for i in range(5):tap(200,200);t.wait_for_timeout(90)
assert 'Schild' in txt()
for i in range(4):tap(66,66);t.wait_for_timeout(100)
done()
reload()
game(9);sel('format','Open');sel('topic','Aardrijkskunde');click('Starten')
q=el('section h2').inner_text()
a=t.evaluate('q=>import("./bank.js").then(m=>m.bank.find(v=>v.q===q).a)',q)
fill('reply',a.upper());click('Controleer');assert 'Goed!' in txt();click('Afronden');done()
assert state('d.entries.length')==1
print('PASS')
