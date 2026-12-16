"""Controleer instellingen, haptiek, geluidssignalen, teamrecords en skins."""
from smoke import c, click, el, errors, fill, game, menu, reload, sel, t, txt

t.emulate_media(reduced_motion="reduce")
c.set_offline(True)
t.add_init_script("""window.ms=0; performance.now=()=>window.ms;
window.tones=[];window.buzzes=[];
Object.defineProperty(navigator,'vibrate',{value:n=>window.buzzes.push(n)});
const start=OscillatorNode.prototype.start;
OscillatorNode.prototype.start=function(...args){
  window.tones.push(this.type);return start.apply(this,args)
}""")
reload()
menu(4)
click("Geluid en trillingen")
def setting(key, value):
    element=el('#'+key)
    if type(value) is bool: element.set_checked(value)
    else: element.fill(str(value))
    t.wait_for_function("([k,v])=>window.core.d.settings[k]===v",arg=[key,value])
t.evaluate("import('./core.js').then(m=>{window.core=m})")
setting("volume", 35)
setting("jazz", 30)
setting("music", True)
t.wait_for_function("() => tones.includes('triangle') && tones.includes('sine')")
setting("music", False)
setting("buzz", False)
setting("sfx", False)
t.evaluate("tones=[];buzzes=[];core.buzz();core.tone()")
t.wait_for_timeout(650)
assert t.evaluate("!tones.length && !buzzes.length")
click("Spelinstellingen")
sel("level","Moeilijk")
t.wait_for_function("() => core.d.settings.level==='Moeilijk'")
sel("seconds","5")
t.wait_for_function("() => core.d.settings.seconds===5")
click("Feedback geven")
fill("feedback","Lokale test")
t.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async v=>{window.copied=v}}})")
click("Tekst kopiëren")
assert t.evaluate("window.copied==='Lokale test'")
reload()
game(10)
sel("mode","Sound Reaction")
click("Starten")
assert 'volume' in el('output').inner_text()
reload()
game(8)
assert el('#level').input_value()=='Moeilijk' and el('#seconds').input_value()=='5'
print('PASS audio-aanroepen, stilte, instellingen en lokale feedback')
t.evaluate("""async()=>{const {save}=await import('./core.js');await save(x=>{
 x.friends=['Sam','Alex']; x.groups=[{name:'Duo',who:x.friends.slice()}];
 x.settings.buzz=true;
})}""")
reload()
game(7)
sel("source","Groep · Duo")
click("Starten")
click("Start bedenktijd")
for delta in [5100,1100,1100,1100]:
    t.evaluate("d=>window.ms+=d",delta)
    t.wait_for_timeout(150)
click("Match")
t.wait_for_selector("text=Opnieuw spelen")
assert t.evaluate("buzzes.length>0")
reload()
assert t.evaluate("""import('./core.js').then(({d})=>d.records.Telepathy===1 &&
    d.records['Telepathy · Alex + Sam']===1 && !d.entries.length)""")
print('PASS teamrecord, persoonlijk record, trilaanroep')
game(16)
t.evaluate('Math.random=()=>0.1')
el('#multi').check()
click("Starten")
# Het vaste eerste gouden doel ligt op (78,78).
q=el("canvas").bounding_box()
t.touchscreen.tap(q["x"]+q["width"]*.195,q["y"]+q["height"]*.195)
t.wait_for_function("() => document.querySelector('#hint').textContent.includes('Vergrote')")
reload()
game(16)
t.evaluate('Math.random=()=>0.1')
click('Starten')
for i in range(20):
    t.touchscreen.tap(q["x"]+q["width"]*.195,q["y"]+q["height"]*.195)
t.wait_for_selector("text=Opnieuw spelen")
assert 'Oceaan' in txt() and 'Zon' in txt()
reload()
game(16)
sel('skin','Zon')
assert el('#skin option').count()==3
reload()
game(11)
assert el('#skin option').count()==1
assert not errors
print('PASS meerdere doelen, goud, twee blijvende skins per spel')
