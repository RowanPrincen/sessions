from smoke import *
t.emulate_media(reduced_motion='reduce')
c.set_offline(True)
reload()
t.on("dialog",lambda x:x.accept())
def state(expr):
 return t.evaluate('import("./core.js").then(({d})=>'+expr+')')
assert state('d.entries.length')==0
click('Toevoegen')
assert not el('#g1').is_visible()
fill('amount',0);click('Opslaan');assert state('d.entries.length')==0
fill('amount',2);sel('content','Mix');fill('g0','0,3')
el('#gal').set_input_files('sessions/192.png');el('#preview img').wait_for()
click('Opslaan');t.wait_for_selector('.summary')
for kind in ["L'oe","Bong"]:
 click('Toevoegen');sel('type',kind);click('Opslaan');t.wait_for_selector('.summary')
reload()
assert state('d.entries.map(e=>e.n)')==[2,1,1]
menu(1)
assert '0,6 g bekend' in txt() and 'onbekend' in txt()
click('+ Foto')
el('#gal').set_input_files('sessions/192.png');el('#preview img').wait_for();click('Opslaan')
t.wait_for_selector('.grid')
assert state('d.photos.length')==2
click('Statistieken')
for k in ['Week','Maand','Jaar','All Time']:
 sel('period',k);assert '0,6 g bekend' in txt()
menu(4);fill('user','Alex');click('Naam opslaan')
click('Vrienden en vaste groepen')
for k in ['Jan','Piet']:
 fill('friend',k);click('Vriend toevoegen');t.wait_for_timeout(80)
el('#fr0').check();el('#fr1').check();fill('group','Test');click('Selectie als groep opslaan');t.wait_for_timeout(100)
menu(1);click('Vrienden en notitie');fill('note','mooie dag');el('#who0').check();click('Dag opslaan');t.wait_for_timeout(100)
menu(2);el('button[aria-label^="Favoriet"]').first.click();t.wait_for_timeout(70)
game(7);click('Eigen content · Startvraag');fill('tele','Wie is het?');click('Toevoegen');t.wait_for_timeout(100)
reload();start(9);click('Afronden');click('Terug');t.wait_for_selector('nav')
menu(4);click('Privacy en back-up')
with t.expect_download() as di:click('Back-up exporteren')
f=di.value.path()
print('export',f)
fill('user','Gewijzigd');click('Naam opslaan');t.wait_for_timeout(150)
el('#restore').set_input_files(dict(name='corrupt.json',mimeType='application/json',buffer=b'{"version":1}'))
t.wait_for_timeout(200)
assert state('d.name')=='Gewijzigd'
el('#restore').set_input_files(f);t.wait_for_timeout(550);t.wait_for_selector('nav')
print(txt()[:130],state('[d.name,d.entries.length,d.logs.length,d.photos.length,d.groups.length,d.custom.tele.length,d.fav.length,Object.values(d.days)]'))
assert state('[d.name,d.entries.length,d.logs.length,d.photos.length,d.groups.length,d.custom.tele.length,d.fav.length]')==['Alex',3,1,2,1,1,1]
menu(1);el('.photos button').first.click();assert el('main img').evaluate('async e=>{await e.decode();return e.naturalWidth}')>0
click('Foto verwijderen');t.wait_for_timeout(100);assert state('d.photos.length')==1
menu(4);click('Privacy en back-up');fill('pin',1234);click('Pincode instellen');fill('unlock',2345);click('Ontgrendelen');assert el('#unlock').count()
fill('unlock',1234);click('Ontgrendelen');t.wait_for_selector('nav');t.reload();fill('unlock',1234);click('Ontgrendelen');t.wait_for_selector('nav')
assert not errors
print('PASS')
