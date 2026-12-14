from smoke import *
t.emulate_media(reduced_motion='reduce')
c.set_offline(True)
reload()
print("offline")
for width,height in [(320,640),(844,390),(390,844)]:
 t.set_viewport_size(dict(width=width,height=height))
 for j in range(5):
  menu(j)
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),(j,width)
print("layout")
modes=t.evaluate('import("./content.js").then(m=>m.modes)')
for i,ms in enumerate(modes):
 for mode in ms or [None]:
  start(i,mode)
  t.wait_for_timeout(90)
  assert not errors
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth'),i
  print(i,mode,txt()[:42].replace('\n',' '))
  if i==3:click('Naar rad');click('Draai');t.wait_for_timeout(500);click('Klaar')
  if i==9:
   el('section button').first.click()
   if mode!='Speedrun':click('Volgende')
   click('Afronden')
  if i==10:el('#react').click();click('Opnieuw')
  if i in (13,14,15,16):el('canvas').click()
  if i==11:
   q=el('canvas').bounding_box();t.mouse.move(q['x']+90,q['y']+100);t.mouse.down();t.mouse.move(q['x']+90,q['y']+200,steps=6);t.mouse.up()
  t.wait_for_timeout(90)
  assert not errors
  reload()
print('PASS')
