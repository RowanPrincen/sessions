"""Een v1-export met foto's en spelgegevens, plus ongeldige varianten met geldige SHA-256."""
import hashlib
import json

from smoke import c, click, errors, fill, menu, reload, t

t.emulate_media(reduced_motion="reduce")
c.set_offline(True)
reload()

# Gebruik een synthetische kopie van versie 1. De kalendernaam kan later
# uit het adresboek zijn verdwenen. Ook een oud eenpersoonsrad blijft geldig.
fixture = t.evaluate("""async () => {
    const {d, stamp} = await import("./core.js");
    const {hash} = await import("./backup.js");
    const {modes} = await import("./content.js");
    const canvas = document.createElement("canvas");
    function jpeg(width) {
        canvas.width = width;
        canvas.height = 140;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#c5e68a";
        ctx.fillRect(0,0,width,140);
        return canvas.toDataURL("image/jpeg", .84);
    }
    const now = stamp(), thumb = jpeg(280), blob = jpeg(1920);
    return {
        ...d, rev: 99, name: "Zoë", avatar: thumb, pin: await hash("4422"),
        friends: ["Bram", "Isa"], groups: [{name:"Duo", who:["Isa","Bram"]}],
        days: {"2024-02-29": {who:["Vroeger"], note:"<b>dagboek</b>"}},
        photos: [{...now, id:"foto", blob, thumb}],
        entries: [
            {...now, id:"a", type:0, n:2, content:"Mix", g:[.2,null], photo:"foto"},
            {...now, id:"b", type:0, n:1, content:"Assie", g:[null,.1], photo:null}
        ],
        fav: [2, 7],
        wheels: [
            {name:"Duo", labels:["Isa","Bram"], weights:[1,0]},
            {name:"Oud rad", labels:["Bram"], weights:[1]}
        ],
        records: {"Perfect Timing":0, "Snake · Speed":8, "Telepathy · Bram + Isa":2},
        logs: modes.flatMap((list, id) => (list.length ? list : [""]).map(
            mode => ({...now, id, mode, rounds:2, seconds:31, result:""})
        )),
        custom: {cats:["Vervoer"], bonus:["Wissel"], words:["ring / ketting"],
                 tele:["Wat ruik je?"], laugh:["Speel een vogel."]}
    };
}""")
assert len(fixture["logs"]) == 36

# SHA-256 alleen is onvoldoende. Controleer ook de semantiek vóór bevestiging.
bad_cases = t.evaluate("""async original => {
    const core = await import("./core.js");
    const {hash, restore, validate} = await import("./backup.js");
    const file = async x => {
        const data = JSON.stringify(x);
        return new Blob([JSON.stringify({data, checksum: await hash(data)})]);
    };
    const changes = [
        x => x.version++, x => x.settings.sfx = 1, x => x.settings.volume = -1,
        x => x.settings.extra = true, x => x.settings.seconds = 61,
        x => x.avatar = "https://example.invalid", x => x.pin = "1234",
        x => x.friends.push("BRAM"), x => x.groups[0].who[0] = "Onbekend",
        x => x.fav.push(7), x => x.fav[0] = 17,
        x => x.days["2023-02-29"] = {who:[],note:""},
        x => x.photos.push(x.photos[0]), x => x.photos[0].id = "",
        x => x.photos[0].date = "2024-04-31", x => x.photos[0].time = "24:00:00",
        x => x.photos[0].blob = "data:image/jpeg;base64,ZWVuIGZvdG8=",
        x => x.photos[0].thumb = x.photos[0].blob,
        x => x.entries[0].photo = "mist", x => x.entries[0].date = "2001-03-05",
        x => x.entries[0].id = "b", x => x.entries[0].n = Number.MAX_SAFE_INTEGER,
        x => x.entries[0].n = .5, x => x.entries[0].n = 0,
        x => x.entries[0].g = [1e308, null], x => x.entries[1].g = [.1,.1],
        x => x.entries[0].g[0] = 0, x => x.entries[0].g = null,
        x => x.entries[0].blob = "onjuiste vorm",
        x => x.custom.words = ["woord / WOORD"], x => x.custom = null,
        x => x.logs[0].mode = "Fout", x => x.logs[0].rounds = -2,
        x => x.logs[0].time = "10:60:09", x => x.logs[0] = null,
        x => x.records["Perfect Timing"] = -1,
        x => x.wheels[0].weights = [1e308,1e308], x => x.wheels[0].weights = [0,0],
        x => x.wheels[0].weights = [1,-1], x => x.wheels[0].labels = {}
    ];
    if (!validate(original) || validate(null)) throw Error("Basisvorm");
    const before = JSON.stringify(core.d), old = window.confirm;
    let prompts = 0;
    window.confirm = () => { prompts++; return false; };
    try {
        for (const change of changes) {
            const x = structuredClone(original);
            change(x);
            await restore(await file(x));
            if (prompts || JSON.stringify(core.d) !== before) throw Error(String(change));
        }
        await restore(new Blob(["{"]));
        await restore(new Blob([JSON.stringify({data:JSON.stringify(original), checksum:"0".repeat(64)})]));
        if (prompts) throw Error("Kapotte envelop");
        await restore(await file(original));
        if (prompts !== 1 || JSON.stringify(core.d) !== before) throw Error("Annuleren");

        let release;
        const delayed = restore({text: () => new Promise(ok => release = ok)});
        await core.save(x => x.name = "Recente wijziging");
        release(await (await file(original)).text());
        await delayed;
        if (prompts !== 1 || core.d.name !== "Recente wijziging") throw Error("Verouderde import");
        return changes.length + 2;
    } finally { window.confirm = old; }
}""", fixture)
print(f"{bad_cases} ongeldige bestanden, annuleren en verouderde import geweigerd")

# Gekoppelde JPEG, profielfoto, miniatuur en alle velden bytegetrouw terug.
t.on("dialog", lambda dialog: dialog.accept())
assert t.evaluate("""async x => {
    const {hash, restore} = await import("./backup.js");
    const data = JSON.stringify(x);
    return restore(new Blob([JSON.stringify({data, checksum: await hash(data)})]));
}""", fixture)
t.reload()
fill("unlock", 4422)
click("Ontgrendelen")
t.wait_for_selector("nav")
menu(4)
click("Privacy en back-up")
with t.expect_download() as download:
    click("Back-up exporteren")
outer = json.loads(download.value.path().read_text(encoding="utf-8"))
assert hashlib.sha256(outer["data"].encode()).hexdigest() == outer["checksum"]
restored = json.loads(outer["data"])
assert restored["rev"] == 2  # Lokale revisie, onafhankelijk van de geïmporteerde waarde.
fixture["rev"] = restored["rev"]
assert restored == fixture
assert not errors
print("PASS v1, PIN, 36 varianten, opgeslagen rad, JPEG, offline herstart en export")
