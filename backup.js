import { d, save, toast, day } from "./core.js";
export async function hash(s) {
  let a = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(a), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}
function encode(b) {
  return new Promise((ok, no) => {
    let r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = no;
    r.readAsDataURL(b);
  });
}
async function decode(s) {
  if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(s)) throw Error();
  let b = new Blob(
      [Uint8Array.from(atob(s.split(",")[1]), (c) => c.charCodeAt(0))],
      { type: "image/jpeg" },
    ),
    i = new Image();
  i.src = s;
  await i.decode();
  return b;
}
export async function backup() {
  try {
    let x = structuredClone(d);
    if (typeof x.avatar !== "string") x.avatar = await encode(x.avatar);
    for (let p of x.photos) {
      p.blob = await encode(p.blob);
      p.thumb = await encode(p.thumb);
    }
    let data = JSON.stringify(x),
      checksum = await hash(data),
      a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ data, checksum })], {
        type: "application/json",
      }),
    );
    a.download = "Sessions-" + day() + ".json";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch {
    alert("Export mislukt. Controleer het beschikbare geheugen.");
  }
}
export function validate(x) {
  let str = (s) => typeof s === "string",
    list = (a) => Array.isArray(a) && a.every(str),
    num = (n) => Number.isSafeInteger(n) && n >= 0,
    date = (s) =>
      /^\d{4}-\d\d-\d\d$/.test(s) && day(new Date(s + "T12:00")) === s,
    stamp = (e) => date(e.date) && num(e.at) && /^\d\d:\d\d:\d\d$/.test(e.time),
    obj = (v) => v && v.constructor === Object;
  return (
    obj(x) &&
    Object.keys(x).sort().join() === Object.keys(d).sort().join() &&
    num(x.rev) &&
    x.version === 1 &&
    str(x.name) &&
    str(x.avatar) &&
    str(x.pin) &&
    (!x.pin || /^[a-f0-9]{64}$/.test(x.pin)) &&
    list(x.friends) &&
    x.groups.every(
      (g) =>
        str(g.name) &&
        list(g.who) &&
        new Set(g.who).size === g.who.length &&
        g.who.length >= 2 &&
        g.who.length <= 20 &&
        g.who.every((f) => x.friends.includes(f)),
    ) &&
    x.fav.every((i) => num(i) && i < 17) &&
    obj(x.days) &&
    Object.entries(x.days).every(
      ([k, v]) => date(k) && list(v.who) && str(v.note),
    ) &&
    x.photos.every((p) => stamp(p) && str(p.id)) &&
    new Set(x.photos.map((p) => p.id)).size === x.photos.length &&
    x.entries.every(
      (e) =>
        stamp(e) &&
        str(e.id) &&
        num(e.type) &&
        e.type < 3 &&
        ["Wiet", "Assie", "Mix"].includes(e.content) &&
        num(e.n) &&
        e.n > 0 &&
        e.g.length === 2 &&
        e.g.every((g) => g === null || (Number.isFinite(g) && g > 0)) &&
        (!e.photo ||
          x.photos.some((p) => p.id === e.photo && p.date === e.date)),
    ) &&
    x.logs.every(
      (e) =>
        stamp(e) &&
        num(e.id) &&
        e.id < 17 &&
        num(e.rounds) &&
        num(e.seconds) &&
        str(e.mode) &&
        str(e.result),
    ) &&
    obj(x.records) &&
    Object.values(x.records).every(Number.isFinite) &&
    Object.keys(d.custom).every((k) => list(x.custom[k])) &&
    x.custom.words.every(
      (w) => w.split("/").length === 2 && w.split("/").every((z) => z.trim()),
    ) &&
    x.wheels.every(
      (w) =>
        str(w.name) &&
        list(w.labels) &&
        w.labels.length > 0 &&
        w.labels.length <= 100 &&
        w.labels.length === w.weights.length &&
        w.weights.every((v) => Number.isFinite(v) && v >= 0) &&
        w.weights.some(Boolean),
    ) &&
    ["Makkelijk", "Normaal", "Moeilijk"].includes(x.settings.level) &&
    Object.keys(d.settings).every(
      (k) => typeof d.settings[k] === typeof x.settings[k],
    ) &&
    [5, 10, 15, 20, 30, 45, 60].includes(x.settings.seconds) &&
    [x.settings.volume, x.settings.jazz].every((v) => num(v) && v <= 100)
  );
}
export async function restore(f) {
  try {
    let { data, checksum } = JSON.parse(await f.text());
    if ((await hash(data)) !== checksum) throw Error();
    let x = JSON.parse(data);
    if (!validate(x)) throw Error();
    if (x.avatar.startsWith("data:")) x.avatar = await decode(x.avatar);
    for (let p of x.photos) {
      p.blob = await decode(p.blob);
      p.thumb = await decode(p.thumb);
    }
    if (
      confirm(
        "Alles vervangen door deze back-up met " +
          x.entries.length +
          " registraties en " +
          x.photos.length +
          " foto’s? Ook de pincode wordt overgenomen.",
      )
    )
      return await save((y) => Object.assign(y, x));
  } catch {
    toast("Ongeldige back-up. Er is niets gewijzigd.");
  }
}
