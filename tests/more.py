from smoke import *
t.emulate_media(reduced_motion='reduce')
c.set_offline(True)
t.add_init_script('''let orig=performance.now.bind(performance);window.addTime=0;performance.now=()=>orig()+window.addTime;''')
reload()
menu(3)
snap('solo')
def advance(ms):
 t.evaluate('v=>window.addTime+=v',ms)
 t.wait_for_timeout(50)
def done():
 t.wait_for_selector('text=Opnieuw spelen')
 print(txt()[:86].replace('\n',' '))
 click('Opnieuw spelen');reload()
for mode in ['Survival','Speed','Chaos','Wave']:
 game(14);sel('mode',mode);t.evaluate('Math.random=()=>.51')
 click('Starten')
 if mode in ['Chaos','Wave']:
  q=el('canvas').bounding_box();t.touchscreen.tap(q['x']+q['width']*(.34 if mode=='Chaos' else .2),q['y']+q['height']*.51)
 if mode=='Wave':
  advance(20100);assert 'Baas' in txt()
 for i in range(160):
  if not el('canvas').count():break
  advance(60)
 done()
game(1);fill('number',20);fill('spies',8);el('#white').check();click('Starten')
roles=[]
for i in range(20):
 click('Bekijk geheim');roles.append(el('.big').inner_text());click('Verbergen');assert all(q not in txt() for q in set(roles) if len(q)>4)
assert sorted(roles.count(q) for q in set(roles))==[1,8,11]
print('20 roles OK')
reload();game(2);fill('number',2);click('Starten')
for i in range(2):
 for _ in range(12):
  click('Gelijk');t.wait_for_timeout(60)
  if 'Opnieuw spelen' in txt() or 'volgende speler' in txt():break
done()
menu(3);el('.link').nth(1).click();assert el('#number').input_value()=='1';click('Starten');assert el('.card').count()
reload()
game(9);sel('mode','Daily Challenge');click('Starten')
q=el('section h2').inner_text()
c2=b.new_context(timezone_id='Europe/Amsterdam');t2=c2.new_page();t2.goto(url);t2.wait_for_selector('nav')
t2.locator('main .link').last.click();t2.get_by_text('Starten',exact=True).click()
assert t2.locator('section h2').inner_text()==q
print('daily OK')
assert not errors
