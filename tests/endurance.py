"""Speel de hele lokale vragenbank via DOM-klikken en controleer de klok."""
from smoke import c, click, el, errors, fill, game, menu, reload, sel, start, t, txt

t.emulate_media(reduced_motion="reduce")
c.set_offline(True)
reload()
t.set_default_timeout(30000)
for tab in (2, 3):
    menu(tab)
    assert el("main .game-row").count() == 9
assert t.evaluate("""async () => {
    const {daily, deal} = await import('./quiz.js');
    const {bank} = await import('./bank.js');
    for(let n=1;n<=365;n++){
        const day = new Date(Date.UTC(2026,0,n)).toISOString().slice(0,10);
        const today = daily(day);
        if(new Set(today.map(q=>q.fact)).size !== 10 ||
           JSON.stringify(today) !== JSON.stringify(daily(day))) return false;
    }
    const pile = deal(bank);
    return new Set(pile.slice(0,603).map(q=>q.fact)).size === 603;
}""")
game(9)
sel("mode", "Endless")
sel("format", "Meerkeuze")
t.evaluate("""async () => {
    const {save} = await import('./core.js');
    await save(x=>{x.settings.sfx=false; x.settings.buzz=false});
}""")
click("Starten")
result = t.evaluate("""async () => {
    const {bank} = await import('./bank.js');
    const answers = new Map(bank.map(q=>[q.q,q.a]));
    const seen = new Set();
    function press(label){
        const button = [...document.querySelectorAll('section button')].find(b=>b.textContent===label);
        if (!button) throw Error('Ontbreekt: '+label);
        button.click();
    }
    for (let i=0;i<bank.length;i++) {
        const q=document.querySelector('section h2').textContent;
        if(seen.has(q)) throw Error(q);
        seen.add(q);
        press(answers.get(q));
        if(!document.querySelector('section p').textContent.startsWith('Goed!')) throw Error(q);
        press('Volgende');
        if(i%40===0) await new Promise(resolve=>setTimeout(resolve,0));
    }
    press('Nieuwe cyclus');
    return [seen.size, answers.has(document.querySelector('section h2').textContent)];
}""")
assert result == [1144, True], result
click("Afronden")
t.wait_for_selector("text=Opnieuw spelen")
assert "56900 punten" in txt() and "1144 goed van 1144" in txt(), txt()
print("PASS 365 dagen, 18 vermeldingen, 1144 vragen, score, nieuwe cyclus")
reload()
assert t.evaluate("""import('./core.js').then(({d})=>
    d.entries.length===0 && d.logs.length===1 && d.records['Trivia · Endless']===56900)""")
t.evaluate("window.ms=0;performance.now=()=>window.ms")
start(9, "Speedrun")
def visibility(hidden):
    t.evaluate("""v=>{
      Object.defineProperty(document,'hidden',{value:v,configurable:true});
      document.dispatchEvent(new Event('visibilitychange'));
    }""", hidden)
visibility(True)
t.evaluate("window.ms+=3600000")
visibility(False)
t.wait_for_timeout(160)
assert el("#clock").inner_text() == "60 s"
t.evaluate("window.ms+=60001;document.querySelector('section button').click()")
t.wait_for_selector("text=Opnieuw spelen")
assert "0 goed van 0" in txt(), txt()
print("PASS pauze van een gesimuleerd uur, te laat antwoord geweigerd")
reload()
click("Toevoegen")
for invalid in ("-1", "1.5", "1e2", "9007199254740992", "0", ""):
    fill("amount",invalid)
    click("Opslaan")
    assert el("#amount").count() and t.evaluate("import('./core.js').then(({d})=>!d.entries.length)")
assert not errors
print("PASS extreme en ongeldige aantallen")
