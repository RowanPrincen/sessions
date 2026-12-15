import { d, save, toast, day, names, avatars } from "./core.js";
import { modes } from "./content.js";

export async function hash(s) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(digest), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
}

const jpeg = "data:image/jpeg;base64,";

function encode(blob) {
  return new Promise((ok, no) => {
    const reader = new FileReader();
    reader.onload = () => ok(reader.result);
    reader.onerror = reader.onabort = no;
    reader.readAsDataURL(blob);
  });
}

// De app schrijft JPEG via Canvas. Controleer vóór decoderen de afmetingen
// in het frame, zodat een klein bestand geen enorme bitmap kan aanvragen.
function checkFrame(bytes, limit) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.getUint16(0) !== 0xffd8 || view.getUint16(bytes.length - 2) !== 0xffd9)
    throw Error();
  let i = 2;
  while (bytes[i] === 0xff) {
    while (bytes[i] === 0xff) i++;
    const marker = bytes[i++];
    const size = view.getUint16(i);
    if (size < 2 || marker === 0xda) break;
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      if (view.getUint16(i + 3) > limit || view.getUint16(i + 5) > limit)
        throw Error();
      return;
    }
    i += size;
  }
  throw Error();
}

async function decode(value, limit) {
  const data = value.slice(jpeg.length);
  let bytes;
  if (Uint8Array.fromBase64) {
    bytes = Uint8Array.fromBase64(data);
  } else {
    const binary = atob(data);
    bytes = new Uint8Array(binary.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = binary.charCodeAt(i);
  }
  checkFrame(bytes, limit);
  const blob = new Blob([bytes], { type: "image/jpeg" });
  if (typeof createImageBitmap === "function") {
    const image = await createImageBitmap(blob);
    try {
      if (!image.width || !image.height || Math.max(image.width, image.height) > limit)
        throw Error();
    } finally {
      image.close();
    }
  } else {
    const image = new Image();
    image.src = value;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight ||
        Math.max(image.naturalWidth, image.naturalHeight) > limit) throw Error();
  }
  return blob;
}

const object = (v) =>
    v !== null && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype,
  fields = (v, keys) =>
    object(v) && Object.keys(v).length === keys.length &&
    keys.every((k) => Object.hasOwn(v, k)),
  str = (v) => typeof v === "string",
  label = (v) => str(v) && v.trim().length > 0,
  unique = (a) => new Set(a).size === a.length,
  list = (a) => Array.isArray(a) && a.every(label) && unique(a),
  num = (v) => Number.isSafeInteger(v) && v >= 0,
  image = (s) => str(s) && s.startsWith(jpeg) && s.length > jpeg.length,
  date = (s) => {
    if (!str(s) || !/^\d{4}-\d\d-\d\d$/.test(s)) return false;
    // Controleer de oorspronkelijke kalenderdag onafhankelijk van de huidige tijdzone.
    const dt = new Date(s + "T12:00Z");
    return Number.isFinite(dt.getTime()) && dt.toISOString().slice(0, 10) === s;
  },
  stamped = (v, keys) =>
    fields(v, ["date", "at", "time", ...keys]) &&
    date(v.date) && num(v.at) && v.at <= 8640000000000000 &&
    str(v.time) && /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(v.time);

function validDiary(x) {
  if (
    !object(x.days) ||
    !Object.entries(x.days).every(([k, v]) =>
      date(k) && fields(v, ["who", "note"]) && list(v.who) && str(v.note)
    )
  ) return false;
  // Historische namen mogen inmiddels uit de vriendenlijst zijn verwijderd.
  const photos = new Map(), ids = new Set();
  for (const p of x.photos) {
    if (
      !stamped(p, ["id", "blob", "thumb"]) || !label(p.id) || photos.has(p.id) ||
      !image(p.blob) || !image(p.thumb)
    ) return false;
    photos.set(p.id, p.date);
  }
  const counts = [0, 0, 0], grams = [0, 0];
  for (const e of x.entries) {
    if (
      !stamped(e, ["id", "type", "content", "n", "g", "photo"]) ||
      !label(e.id) || ids.has(e.id) ||
      !num(e.type) || e.type >= counts.length ||
      !num(e.n) || e.n < 1 ||
      !["Wiet", "Assie", "Mix"].includes(e.content) ||
      !Array.isArray(e.g) || e.g.length !== 2 ||
      (e.content === "Wiet" && e.g[1] !== null) ||
      (e.content === "Assie" && e.g[0] !== null) ||
      (e.photo !== null && photos.get(e.photo) !== e.date)
    ) return false;
    ids.add(e.id);
    counts[e.type] += e.n;
    if (!num(counts[e.type])) return false;
    for (const [i, weight] of e.g.entries()) {
      if (weight === null) continue;
      if (!Number.isFinite(weight) || weight <= 0) return false;
      grams[i] += weight * e.n;
      if (!Number.isFinite(grams[i])) return false;
    }
  }
  return true;
}

function validGames(x) {
  const custom = ["cats", "bonus", "words", "tele", "laugh"];
  let seconds = 0;
  for (const log of x.logs) {
    if (
      !stamped(log, ["id", "rounds", "seconds", "mode", "result"]) ||
      !num(log.id) || log.id >= names.length ||
      !num(log.rounds) || !num(log.seconds) || !str(log.result) ||
      !(modes[log.id].length ? modes[log.id].includes(log.mode) : log.mode === "")
    ) return false;
    seconds += log.seconds;
    if (!num(seconds)) return false;
  }
  return (
    unique(x.fav) && x.fav.every((i) => num(i) && i < names.length) &&
    object(x.records) &&
    Object.entries(x.records).every(([key, score]) =>
      names.some((n) => key === n || key.startsWith(n + " · ")) &&
      Number.isFinite(score) && score >= 0
    ) &&
    fields(x.custom, custom) &&
    custom.every((k) => list(x.custom[k])) &&
    x.custom.words.every((w) => {
      const pair = w.toLowerCase().split("/").map((s) => s.trim());
      return pair.length === 2 && list(pair);
    }) &&
    x.wheels.every((w) =>
      fields(w, ["name", "labels", "weights"]) &&
      label(w.name) && list(w.labels) && w.labels.length <= 100 &&
      Array.isArray(w.weights) && w.weights.length === w.labels.length &&
      w.weights.every((v) => Number.isFinite(v) && v >= 0) &&
      w.weights.some(Boolean) &&
      Number.isFinite(w.weights.reduce((a, b) => a + b, 0))
    ) &&
    unique(x.wheels.map((w) => w.name))
  );
}

function validProfile(x) {
  const s = x.settings, friends = new Set(x.friends);
  return (
    str(x.name) && (image(x.avatar) || avatars.includes(x.avatar)) &&
    str(x.pin) && (!x.pin || /^[a-f0-9]{64}$/.test(x.pin)) &&
    list(x.friends) && unique(x.friends.map((v) => v.toLowerCase())) &&
    x.groups.every((g) =>
      fields(g, ["name", "who"]) && label(g.name) && list(g.who) &&
      g.who.length >= 2 && g.who.length <= 20 &&
      g.who.every((f) => friends.has(f))
    ) &&
    unique(x.groups.map((g) => g.name)) &&
    fields(s, ["sfx", "music", "buzz", "quick", "level", "seconds", "volume", "jazz"]) &&
    ["sfx", "music", "buzz", "quick"].every((k) => typeof s[k] === "boolean") &&
    ["Makkelijk", "Normaal", "Moeilijk"].includes(s.level) &&
    [5, 10, 15, 20, 30, 45, 60].includes(s.seconds) &&
    [s.volume, s.jazz].every((v) => num(v) && v <= 100)
  );
}

export function validate(x) {
  const arrays = ["friends", "groups", "fav", "entries", "photos", "logs", "wheels"];
  return (
    fields(x, [...arrays, "version", "rev", "name", "avatar", "pin", "days", "records", "settings", "custom"]) &&
    x.version === 1 && num(x.rev) && arrays.every((k) => Array.isArray(x[k])) &&
    validProfile(x) && validDiary(x) && validGames(x)
  );
}

// save() vervangt de toestand. Alleen voor de om te zetten afbeeldingen
// zijn eigen objecten nodig. Verwerk ze één voor één op kleine toestellen.
async function serialize(snapshot) {
  const x = { ...snapshot, photos: [] };
  if (!str(x.avatar)) x.avatar = await encode(x.avatar);
  for (const p of snapshot.photos) {
    x.photos.push({ ...p, blob: await encode(p.blob), thumb: await encode(p.thumb) });
  }
  if (!validate(x)) throw Error();
  return JSON.stringify(x);
}

async function deserialize(file) {
  const { data, checksum } = JSON.parse(await file.text());
  if (!str(data) || (await hash(data)) !== checksum) throw Error();
  const x = JSON.parse(data);
  if (!validate(x)) throw Error();
  return x;
}

let busy = false;

export async function backup() {
  if (busy) return toast("Wacht even tot de back-up klaar is.");
  busy = true;
  try {
    toast("Back-up maken…");
    const data = await serialize(d), checksum = await hash(data);
    if (document.hidden || document.querySelector("dialog[open], #unlock"))
      return toast("Export gestopt. Probeer opnieuw na het ontgrendelen.");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ data, checksum })], { type: "application/json" }),
    );
    a.download = "Sessions-" + day() + ".json";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast("Controleer of de back-up in je downloads staat.");
  } catch {
    alert("Export mislukt. Controleer het beschikbare geheugen en je gegevens.");
  } finally {
    busy = false;
  }
}

export async function restore(file) {
  if (!file) return false;
  if (busy) return toast("Wacht even tot de back-up klaar is.");
  busy = true;
  const revision = d.rev, input = document.querySelector("#restore");
  try {
    toast("Back-up controleren…");
    const x = await deserialize(file);
    if (image(x.avatar)) x.avatar = await decode(x.avatar, 280);
    for (const p of x.photos) {
      p.blob = await decode(p.blob, 1920);
      p.thumb = await decode(p.thumb, 280);
    }
    // De bestandskiezer kan het schermslot activeren. Vraag pas daarna
    // om bevestiging. Negeer een verouderde import na verdere wijzigingen.
    const lock = document.querySelector("dialog[open]");
    if (lock) await new Promise((ok) => lock.addEventListener("close", ok, { once: true }));
    if (document.hidden || (input && !input.isConnected) || d.rev !== revision)
      return toast("Import gestopt. Open je profiel en kies het bestand opnieuw.");
    if (!confirm(
      "Alle huidige gegevens vervangen? De back-up bevat " +
      x.entries.length + " registraties, " + x.photos.length +
      " foto’s en " + x.logs.length + " spellen. " +
      (x.pin ? "Je hebt daarna de pincode uit de back-up nodig." : "Daarna staat de pincode uit.")
    )) return toast("Import geannuleerd. Er is niets gewijzigd.");
    return await save((y) => Object.assign(y, x));
  } catch {
    toast("Ongeldige back-up. Er is niets gewijzigd.");
    return false;
  } finally {
    busy = false;
  }
}
