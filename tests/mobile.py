"""Visuele grenzen, spelinstellingen en uitlijning van het gewogen rad."""
from smoke import c, click, el, errors, fill, game, menu, reload, sel, t, txt
from math import tau, isclose

c.set_offline(True)
t.emulate_media(reduced_motion="reduce")
reload()
for w,h in [(320,640),(844,390),(390,844)]:
    t.set_viewport_size({"width":w,"height":h})
    menu(0)
    assert t.evaluate("""()=>{
        const nav=document.querySelector('nav').getBoundingClientRect();
        const add=document.querySelector('footer .primary').getBoundingClientRect();
        return add.bottom<=nav.top && nav.bottom<=innerHeight && add.top>=0;
    }""")
    for game_id in range(17):
        game(game_id)
        assert t.evaluate("""()=>document.documentElement.scrollWidth<=innerWidth &&
           [...document.querySelectorAll('input,select')].every(e=>parseFloat(getComputedStyle(e).fontSize)>=16)
        """),(w,game_id)
        el('button[aria-label="Terug"]').click()
print("PASS 51 instelschermen, vaste navigatie en invoerlettergrootte")
game(3)
fill("high",3)
click("Rad instellen")
for i,v in enumerate(["1","0","3"]): fill(f"w{i}",v)
click("Naar rad")
for pos,label,angle in [(0.01,"1",0.125),(0.249,"1",0.125),(0.25,"3",0.625),(0.99,"3",0.625)]:
    t.evaluate("v=>Math.random=()=>v",pos)
    click("Draai")
    t.wait_for_selector("#spin:enabled")
    assert el("#winner").inner_text()==label
    rotation=el("canvas").evaluate("e=>parseFloat(e.style.transform.slice(7))")
    assert isclose((-rotation/tau)%1,angle,abs_tol=0.0001)
click("Klaar")
t.wait_for_selector("text=Opnieuw spelen")
assert "4 rondes" in txt()
assert not errors
print("PASS gewichten 1/0/3, grenswaarde, pijl en vier rondes")
