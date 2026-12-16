from smoke import *
t.emulate_media(reduced_motion='reduce')
c.set_offline(True)
t.add_init_script('''let orig=performance.now.bind(performance);window.addTime=0;performance.now=()=>orig()+window.addTime;''')
reload()
def advance(ms):
 t.evaluate('v=>window.addTime+=v',ms)
 t.wait_for_timeout(60)
def done():
 t.wait_for_selector('text=Opnieuw spelen')
 print('DONE',txt().replace('\n',' ')[:105])
 assert not errors
 click('Opnieuw spelen')
 assert el('h1').count()==1
 reload()
game(0);sel('letter','A');el('#hard').check();click('Starten')
fill('word','anna');click('Goed');assert 'Triple' in txt()
fill('word','arena');click('Goed');assert 'Double' in txt()
advance(11000);assert 'Jilla' in txt();click('Eindstand');done()
game(1);fill('number',3);el('#white').check();click('Starten');assert 'meerderheid' in el('output').inner_text();el('#white').uncheck();click('Starten')
for i in range(3):click('Bekijk geheim');click('Verbergen')
for i in range(3):click('Volgende')
for i in [2,3,1]:click('Stemmen');click('Speler '+str(i))
click('Herstemming')
for i in [2,1,1]:click('Stemmen');click('Speler '+str(i))
click('Verder');done()
game(2);fill('number',1);click('Starten')
for _ in range(10):
 click('Gelijk');t.wait_for_timeout(120)
 if 'Opnieuw spelen' in txt():break
done()
start(3);fill('w0',-1);click('Naar rad');assert 'gewichten' in el('output').inner_text()
for i in range(9):fill('w'+str(i),0)
fill('wheelname','Tien');click('Rad opslaan');t.wait_for_timeout(100)
click('Naar rad');click('Draai');advance(4000);assert el('#winner').inner_text()=='10';click('Klaar');done()
start(4)
for i in range(3):
 click('Start klok');advance(1100);assert '•••' in txt();click('Stop')
 if i<2:click('Volgende')
done()
start(5);click('Goed · volgende');assert '9 s' in txt();click('Fout');click('Categorie wisselen');advance(11000);done()
for r,n in [(0,1),(.9999,99)]:
 game(6);t.evaluate('v=>Math.random=()=>v',r);click('Starten');fill('guess',50);click('Raad');fill('guess',n);click('Raad');click('Klaar');done()
game(7);fill('number',3);click('Starten');click('Overslaan')
for s in ['Geen match','Match']:
 click('Start bedenktijd');advance(12000)
 for i in range(3):advance(1100)
 click(s)
done()
start(8);click('Overslaan');click('Wie lachte?');el('#l1').check();el('#l2').check();click('Verwerken');done()
for m in ['Classic','Survival','Speedrun','Endless','Daily Challenge']:
 start(9,m)
 if m=='Speedrun':advance(61000)
 elif m=='Survival':
  for _ in range(3):advance(11000);el('section button').first.click()
 elif m=='Endless':click('Afronden')
 else:
  for _ in range(10):
   if el('#reply').count():fill('reply','nee');click('Controleer')
   else:el('section button').first.click()
   el('section button').first.click()
 done()
for m in ['Classic','Random Target','Sound Reaction','Fake Out']:
 start(10,m)
 for i in range(5):
  advance(4500);el('#hit' if m=='Random Target' else '#react').click()
  if i<4:click('Volgende')
 done()
for m in ['Obstacle','Speed']:
 start(11,m);q=el('canvas').bounding_box();t.mouse.move(q['x']+90,q['y']+100);t.mouse.down();t.mouse.move(q['x']+90,q['y']+200,steps=6);t.mouse.up()
 for i in range(10):advance(300)
 done()
game(12);t.evaluate('Math.random=()=>0');click('Starten')
for k in range(3):
 assert el('.pad button').first.is_disabled()
 for m in [550,620,330]:advance(m)
 el('.pad button').nth(1).click()
 if k<2:click('Reeks herhalen')
done()
for m in ['Classic','Speed','Survival','Time Attack']:
 game(13);sel('mode',m);t.evaluate('Math.random=()=>.03');click('Starten')
 if m=='Time Attack':advance(62000)
 elif m=='Survival':
  for _ in range(3):advance(4000)
 else:
  for i in range(4):
   t.wait_for_timeout(100)
   if not el('canvas').count():break
   el('canvas').click()
 done()
start(15);advance(62000);done()
for m in ['Classic','Speed','Time Attack','Precision','Moving Targets','Survival']:
 game(16);sel('mode',m)
 # Beweeg elk doel één vaste tijdstap, onafhankelijk van de snelheid van de browser.
 t.evaluate('Math.random=()=>0.5;performance.now=()=>window.addTime')
 click('Starten')
 if m=='Time Attack':advance(32000)
 elif m=='Survival':
  for _ in range(3):advance(4000)
 else:
  for _ in range(20):
   advance(40)
   el('canvas').click()
  t.wait_for_selector('text=20 treffers')
 done()
print('PASS')
