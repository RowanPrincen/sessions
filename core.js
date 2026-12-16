export const $ = (s) => document.querySelector(s),
  main = $("main"),
  foot = $("footer"),
  esc = (s) =>
    String(s ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  val = (id) => $("#" + id)?.value?.trim() || "",
  num = (id) => Number(val(id)),
  checked = (id) => $("#" + id)?.checked || false;
export const names = [
  "Bim Bam Baap",
  "Undercover",
  "Higher or Lower",
  "Mystery Wheel",
  "Perfect Timing",
  "Categorieëngevecht",
  "Guess the Number",
  "Telepathy",
  "Don't Laugh",
  "Trivia",
  "Reaction Test",
  "Snake",
  "Memory Sequence",
  "Don't Tap Red",
  "Dodge",
  "Stack Tower",
  "Aim Trainer",
];
export const avatars = ["🌿", "🌙", "🌊", "🌻", "🦊", "🐼", "🎧", "🪐"];
export const types = ["Jonko", "L'oe", "Bong"],
  day = (d = new Date()) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-"),
  stamp = (now = new Date()) => ({
    date: day(now),
    at: now.getTime(),
    time: now.toTimeString().slice(0, 8),
  }),
  pick = (a) => a[Math.floor(Math.random() * a.length)],
  range = (n) => Array.from({ length: n }, (_, i) => i),
  shuffle = (a) => {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
export let d = {
  version: 1,
  rev: 0,
  name: "",
  avatar: "🌿",
  pin: "",
  friends: [],
  groups: [],
  fav: [],
  days: {},
  entries: [],
  photos: [],
  logs: [],
  records: {},
  custom: { cats: [], bonus: [], words: [], tele: [], laugh: [] },
  wheels: [],
  settings: {
    sfx: true,
    music: false,
    buzz: true,
    volume: 55,
    jazz: 25,
    quick: true,
    seconds: 10,
    level: "Normaal",
  },
};
let db,
  busy = false;
export async function init() {
  db = await new Promise((ok, no) => {
    let r = indexedDB.open(
      "sessions:" + location.pathname.replace(/index.html$/, ""),
      1,
    );
    r.onupgradeneeded = () => r.result.createObjectStore("local");
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  db.onversionchange = () => {
    db.close();
    alert("Een nieuwe opslagversie is beschikbaar. Herlaad voordat je verdergaat.");
  };
  let saved = await new Promise((ok, no) => {
    let q = db.transaction("local").objectStore("local").get("data");
    q.onsuccess = () => ok(q.result);
    q.onerror = () => no(q.error);
  });
  if (saved) {
    if (saved.version !== 1) throw Error("Onbekende gegevensversie");
    saved.avatar = asImage(saved.avatar);
    for (const p of saved.photos) {
      p.blob = asImage(p.blob);
      p.thumb = asImage(p.thumb);
    }
    d = {
      ...d, ...saved,
      settings: { ...d.settings, ...saved.settings },
      custom: { ...d.custom, ...saved.custom },
    };
  }
}
// Sommige tijdelijke WebKit-databases weigeren Blob in IndexedDB.
// Alleen daar gebruiken we JPEG-bytes. Back-ups blijven identiek.
let storeBytes = false;
function asImage(value) {
  if (!(value instanceof ArrayBuffer)) return value;
  storeBytes = true;
  return new Blob([value], { type: "image/jpeg" });
}
async function asBytes(next) {
  const x = { ...next, photos: [] };
  if (x.avatar instanceof Blob) x.avatar = await x.avatar.arrayBuffer();
  for (const p of next.photos) {
    x.photos.push({
      ...p,
      blob: await p.blob.arrayBuffer(),
      thumb: await p.thumb.arrayBuffer(),
    });
  }
  return x;
}

function persist(next) {
  return new Promise((ok, no) => {
    const tx = db.transaction("local", "readwrite"),
      os = tx.objectStore("local"),
      r = os.get("data");
    r.onsuccess = () => {
      if ((r.result?.rev || 0) !== d.rev) {
        no(new Error("De inhoud is gewijzigd in een ander venster."));
        tx.abort();
        return;
      }
      try {
        os.put(next, "data");
      } catch (error) {
        no(error);
        tx.abort();
      }
    };
    tx.oncomplete = ok;
    tx.onabort = () => no(tx.error);
  });
}

export async function save(change) {
  if (busy) {
    toast("Opslag bezig, probeer opnieuw.");
    return false;
  }
  busy = true;
  try {
    const next = structuredClone(d);
    change(next);
    next.rev = d.rev + 1;
    if (!Number.isSafeInteger(next.rev)) throw Error("Ongeldig revisienummer");
    if (storeBytes) {
      await persist(await asBytes(next));
    } else {
      try {
        await persist(next);
      } catch (e) {
        if (!["UnknownError", "DataCloneError"].includes(e?.name) ||
            !(next.photos.length || next.avatar instanceof Blob)) throw e;
        await persist(await asBytes(next));
        storeBytes = true;
      }
    }
    d = next;
    syncMusic();
    return true;
  } catch (e) {
    console.error(e);
    alert(
      e?.name === "QuotaExceededError"
        ? "Opslag vol. Maak ruimte en probeer opnieuw."
        : "Niet opgeslagen. Controleer vrije ruimte of herlaad na wijzigingen in een ander tabblad.",
    );
    return false;
  } finally {
    busy = false;
  }
}
let to;
export function toast(s) {
  clearTimeout(to);
  $("output").textContent = s;
  to = setTimeout(() => ($("output").textContent = ""), 3500);
}
let handlers = [],
  urls = [];
export function url(blob) {
  let u = URL.createObjectURL(blob);
  urls.push(u);
  return u;
}
export function reset() {
  handlers = [];
  clearTimeout(to);
  $("output").textContent = "";
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
}
export function display(html, footer = "", scroll = true) {
  main.innerHTML = html;
  foot.innerHTML = footer;
  if (scroll) {
    window.scrollTo(0, 0);
    main.classList.remove("enter");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void main.offsetWidth;
      main.classList.add("enter");
    }
  }
}
export const act = (f) => handlers.push(f) - 1,
  btn = (t, f, c = "", attrs = "") =>
    `<button class="${c}" data-a="${act(f)}" ${attrs}>${t}</button>`,
  input = (l, id, v = "", type = "text", a = "") =>
    `<label>${l}<input id="${id}" type="${type}" value="${esc(v)}" ${a}></label>`,
  select = (l, id, opts, v) =>
    `<label>${l}<select id="${id}">${opts.map((o) => `<option ${v == o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`,
  check = (l, id, v = false) =>
    `<label class="check"><input type="checkbox" id="${id}" ${v ? "checked" : ""}>${esc(l)}</label>`,
  row = (...items) => '<div class="row">' + items.join("") + "</div>",
  box = (s) => '<div class="panel">' + s + "</div>",
  fold = (t, s) =>
    "<details><summary>" + t + "</summary><div>" + s + "</div></details>";
const paths = [
  "M3 10L12 3 21 10V21H15V14H9V21H3Z",
  "M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 14H9M14 14H15M8 17H9",
  "M16 21C16 14 2 14 2 21M9 12A4 4 0 1 1 9 4A4 4 0 1 1 9 12M16 5Q22 8 16 11M17 15Q22 16 22 21",
  "M2 17L4 8Q5 4 9 6H15Q19 4 20 8L22 17Q21 22 16 16H8Q3 22 2 17M7 9V13M5 11H9M15 12H15.2M18 10H18.2",
  "M3 21C3 13 21 13 21 21M12 12A5 5 0 1 1 12 2A5 5 0 1 1 12 12",
  "M9 5L16 12 9 19",
  "M15 5L8 12 15 19",
  "M12 4V20M4 12H20",
  "M12 2L15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z",
  "M12 22V18M12 18Q8 10 12 1Q16 10 12 18ZM12 18Q5 16 2 7Q10 10 12 18ZM12 18Q19 16 22 7Q14 10 12 18ZM12 18Q5 20 1 16Q7 14 12 18ZM12 18Q19 20 23 16Q17 14 12 18Z",
  "M3 17L17 4 21 8 7 21ZM7 14L10 17",
  "M9 3H15M10 3V12A5 5 0 1 0 14 12V3M15 13L20 9M18 7L22 11M7 21H17",
  "M3 4H21V20H3ZM3 17L9 11 14 16 17 13 21 17M16 8H17",
  "M14 2L4 14H11L10 22 20 9H13Z",
  "M3 21V13M10 21V8M17 21V3",
];
export const icon = (i) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
const leaf =
  '<svg viewBox="0 0 120 130" fill="none" stroke="currentColor" stroke-width="2">' +
  range(7)
    .map(
      (i) =>
        `<path transform="rotate(${(i - 3) * 34} 60 91)" d="M60 91 Q42 63 60 ${5 + Math.abs(i - 3) * 15} Q78 63 60 91Z"/>`,
    )
    .join("") +
  '<path d="M60 91V119"/></svg>';
$("#flora").innerHTML = leaf + leaf;
let ctx, musicTimer, beat = 0;
const voices = new Set();
const chords = [
  [130.81, 196, 247, 294, 329.63],
  [110, 165, 196, 247, 261.63],
  [146.83, 220, 261.63, 329.63, 349],
  [98, 196, 247, 294, 349],
];
export let silent = false;
function cancelTones(musicOnly = false) {
  for (const voice of voices) {
    if (musicOnly && !voice.music) continue;
    voice.disconnect();
    voice.stop();
    voices.delete(voice);
  }
}
function jazzBeat() {
  const chord = chords[Math.floor(beat / 8) % chords.length], i = beat++ % 8;
  if (i % 4 === 0) tone(chord[0] * (i ? 1.5 : 1), 0.7, true);
  if ([0, 3, 6].includes(i))
    chord.slice(1).forEach(n => tone(n, 0.52, true));
  if (i % 2) tone(pick(chord.slice(1)) * 2, 0.23, true);
}
function syncMusic() {
  if (!ctx) return;
  if (document.hidden || $("dialog") || $("#unlock") || silent ||
      !d.settings.music || !d.settings.jazz) {
    clearInterval(musicTimer);
    musicTimer = null;
    cancelTones(true);
  } else if (!musicTimer) {
    musicTimer = setInterval(jazzBeat, 290);
  }
}
export function quiet(v) {
  silent = v;
  if (v) cancelTones();
  syncMusic();
}
export function audio() {
  if (document.hidden || $("dialog") || $("#unlock")) return false;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    syncMusic();
    return true;
  } catch {
    return false;
  }
}
export function tone(
  n = 430,
  len = 0.055,
  music = false,
  force = false,
  delay = 0,
) {
  if (
    !ctx || document.hidden || $("dialog") || $("#unlock") ||
    !(music ? d.settings.jazz : d.settings.volume) ||
    (silent && !force) ||
    (!music && !force && !d.settings.sfx)
  )
    return;
  let osc = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + delay;
  osc.frequency.value = n;
  osc.type = music ? "triangle" : "sine";
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(
    (music ? 0.00047 : 0.0017) * (music ? d.settings.jazz : d.settings.volume),
    t + 0.009,
  );
  g.gain.exponentialRampToValueAtTime(0.00001, t + len);
  osc.connect(g).connect(ctx.destination);
  osc.music = music;
  voices.add(osc);
  osc.onended = () => voices.delete(osc);
  osc.start(t);
  osc.stop(t + len);
}
export function buzz(n = 35) {
  if (!d.settings.buzz || document.hidden || $("dialog")) return;
  try {
    navigator.vibrate?.(n);
  } catch {
    // Sommige browsers blokkeren trilling ondanks een aanwezige API.
  }
}
export function fx(kind) {
  ({
    good: [540, 810],
    bad: [220, 144],
    end: [440, 330, 220],
    record: [523, 659, 784, 1046],
    page: [330, 490],
  })[kind].forEach((n, i) => tone(n, 0.14, false, false, 0.09 * i));
  if (["good", "record"].includes(kind)) buzz();
}
function pauseAudio() {
  cancelTones();
  clearInterval(musicTimer);
  musicTimer = null;
  ctx?.suspend().catch(() => {});
}
function resumeAudio() {
  if (ctx) audio();
}
document.addEventListener("visibilitychange", () => document.hidden ? pauseAudio() : resumeAudio());
window.addEventListener("pagehide", pauseAudio);
window.addEventListener("pageshow", resumeAudio);
document.addEventListener("sessionresume", resumeAudio);
document.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-a]");
  if (!b?.isConnected || $("dialog") || document.hidden) return;
  if (d.settings.sfx || d.settings.music) audio();
  if (b.textContent !== "Starten" || $("#mode")?.value !== "Sound Reaction")
    tone();
  handlers[b.dataset.a]?.(e);
});
