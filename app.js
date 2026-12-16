import { glyph } from "./glyphs.js";
import {
  $,
  main,
  esc as E,
  val,
  num,
  checked,
  names,
  avatars,
  types,
  day,
  stamp,
  range,
  d,
  init,
  save,
  toast,
  url,
  reset,
  display,
  btn as B,
  input as I,
  select as S,
  check,
  row,
  box,
  fold,
  icon as F,
  fx,
  audio,
  quiet,
} from "./core.js";
import { setup, stop } from "./games.js";
import { backup, restore, hash } from "./backup.js";
const tabs = ["Home", "Tracker", "RL Games", "Solo", "Profiel"],
  titles = ["", "Tracker", "RL Games", "Solo Arcade", "Profiel"],
  contents = ["Wiet", "Assie", "Mix"];
let page = 0,
  selected = day(),
  period = 0,
  locked = true,
  last = day(),
  screen = "",
  all = false;
const dateOf = (s) => new Date(s + "T12:00:00"),
  fmt = (s, o = { day: "numeric", month: "long" }) =>
    dateOf(s).toLocaleDateString("nl-NL", o),
  before = (s, n) => {
    let a = dateOf(s);
    a.setDate(a.getDate() - n);
    return day(a);
  },
  duration = (n) => Math.floor(n / 60) + "m " + (n % 60) + "s";
const nav = () =>
  '<nav aria-label="Hoofdnavigatie">' +
  tabs
    .map((t, i) => B(
      F(i) + t, () => go(i), page === i ? "active" : "",
      page === i ? 'aria-current="page"' : "",
    ))
    .join("") +
  "</nav>";
function go(i = page, scroll = true) {
  if (locked) return;
  stop();
  reset();
  page = i;
  screen = "page";
  if (scroll) fx("page");
  let html =
    (i ? '<header class="page-title">' + F(i) + "<h1>" + titles[i] + "</h1></header>" : "") +
    [
      home,
      tracker,
      () => menu(range(9)),
      () => menu([9, 2, 10, 11, 12, 13, 14, 15, 16]),
      profile,
    ][i]();
  display(
    html,
    (!i ? B(F(7) + "Toevoegen", () => entry(), "primary") : "") + nav(),
    scroll,
  );
  if (!i)
    document.querySelectorAll("[data-count]").forEach((el) => {
      let start = performance.now(),
        n = +el.dataset.count;
      if (!n || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      el.textContent = "0";
      function tick(t) {
        if (!el.isConnected) return;
        const p = Math.max(0, Math.min(1, (t - start) / 420));
        const value = String(Math.round(n * (1 - (1 - p) ** 3)));
        if (el.textContent !== value) el.textContent = value;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  if (i === 4) bindProfile();
}
function sub(title, build, back = () => go()) {
  reset();
  screen = "sub";
  display(
    '<div class="line">' +
      B(F(6), back, "icon", 'aria-label="Terug"') +
      "<h1>" +
      title +
      "</h1></div>" +
      build(),
    nav(),
  );
}
const link = (i, t, s, f, j = 0) =>
  B(
    (i >= 20 ? glyph(i - 20) : F(i)) +
      "<span>" +
      E(t) +
      "<small>" +
      E(s) +
      "</small></span>" +
      F(5),
    f,
    "link",
    'style="--i:' + j + '"',
  );
const avatar = () =>
  typeof d.avatar === "string"
    ? E(d.avatar)
    : '<img alt="Profielfoto" src="' + url(d.avatar) + '">';
function count(entries) {
  const totals = types.map(() => 0);
  for (const e of entries) totals[e.type] += e.n;
  return totals;
}
const counts = (a) =>
  '<div class="row counts">' +
  count(a)
    .map(
      (n, i) =>
        "<div><b>" +
        F(9 + i) +
        '<span data-count="' +
        n +
        '">' +
        n +
        "</span></b><small>" +
        types[i] +
        (i === 2 ? " · bowls" : "") +
        "</small></div>",
    )
    .join("") +
  "</div>";
function home() {
  const today = day();
  return (
    '<header class="welcome"><img width="112" height="112" class="logo" src="192.png" srcset="192.png 1x, 512.png 2x" alt="Sessions">' +
    B(avatar(), () => go(4), "avatar", 'aria-label="Profiel"') +
    "<h1>Hey" +
    (d.name ? ", " + E(d.name) : "") +
    " 👋</h1><p>Wat gaan we vandaag doen?</p></header>" +
    '<section class="panel summary"><div class="tabs row">' +
    ["Daily", "All Time"]
      .map((t, i) =>
        B(
          t,
          () => {
            if (all === !!i) return;
            all = !!i;
            go(0, false);
          },
          i === +all ? "on" : "",
          'aria-pressed="' + (i === +all) + '"',
        ),
      )
      .join("") +
    "</div>" +
    counts(all ? d.entries : d.entries.filter((r) => r.date === today)) +
    "</section>" +
    [1, 2, 3]
      .map((i, j) =>
        link(
          i,
          titles[i],
          [
            "Dagboek, foto’s en statistieken",
            "Samen op één telefoon",
            "Speel alleen en verbeter je score",
          ][j],
          () => go(i),
          j,
        ),
      )
      .join("") +
    "<h2>Daily Challenge</h2>" +
    link(
      13,
      "Trivia",
      d.logs.some(
        (l) =>
          l.id === 9 &&
          l.date === today &&
          l.mode === "Daily Challenge" &&
          l.rounds === 10,
      )
        ? "Vandaag gespeeld · opnieuw spelen"
        : "10 vragen voor " + fmt(today),
      () => openGame(9, true),
    ) +
    "<h2>Favoriete games</h2>" +
    favorites() +
    "<h2>Recente foto’s</h2>" +
    photos(d.photos.slice(-10).reverse())
  );
}
function favorites() {
  return d.fav.length
    ? d.fav.map((id) => gameLink(id)).join("")
    : "<p>Tik op de ster bij een spel om het hier te bewaren.</p>";
}
function openGame(id, daily = false) {
  screen = "play";
  setup(id, page === 3 || id >= 9, () => go(), daily);
}
const desc = [
  "Maak een woordketting",
  "Wie heeft het andere woord?",
  "Voorspel de volgende kaart",
  "Draai om een naam of getal",
  "Stop op gevoel",
  "Blijf als laatste over",
  "Vind het geheime getal",
  "Denk hetzelfde",
  "Hou je gezicht in de plooi",
  "Test je kennis",
  "Wacht op het signaal",
  "Swipe en groei",
  "Herhaal het patroon",
  "Groen is goed",
  "Ontwijk de hindernissen",
  "Bouw zo hoog mogelijk",
  "Tik de doelen aan",
];
function gameLink(id) {
  return (
    '<div class="line game-row">' +
    link(20 + id, names[id], desc[id], () => openGame(id), id % 5) +
    B(
      F(8),
      async (event) => {
        const button = event.target.closest("button");
        const saved = await save((x) => {
          x.fav = x.fav.includes(id) ? x.fav.filter(i => i !== id) : [...x.fav, id];
        });
        if (!saved || !button.isConnected) return;
        if (page === 4) refreshProfile();
        else go(page, false);
      },
      "icon favorite " + (d.fav.includes(id) ? "on" : ""),
      'aria-label="Favoriet ' +
        names[id] +
        '" aria-pressed="' +
        d.fav.includes(id) +
        '"',
    ) +
    "</div>"
  );
}
function menu(ids) {
  return (
    "<p>" +
    (page === 2
      ? "Geef je telefoon door of speel samen."
      : "Kies je volgende uitdaging.") +
    "</p>" +
    ids.map(gameLink).join("")
  );
}
function photos(a) {
  return a.length
    ? '<div class="photos">' +
        a
          .map((p) =>
            B(
              '<img loading="lazy" alt="Foto ' +
                E(p.date + " om " + p.time) +
                '" src="' +
                url(p.thumb) +
                '">',
              () => view(p),
            ),
          )
          .join("") +
        "</div>"
    : "<p>Nog geen foto’s.</p>";
}
function view(p) {
  sub(
    fmt(p.date) + " · " + E(p.time),
    () =>
      '<br><img id="photo" alt="Dagboekfoto" src="' +
      url(p.blob) +
      '">' +
      B(
        "Foto verwijderen",
        async () => {
          if (
            confirm("Deze foto definitief verwijderen?") &&
            (await save((x) => {
              x.photos = x.photos.filter((f) => f.id !== p.id);
              x.entries.forEach((e) => {
                if (e.photo === p.id) e.photo = null;
              });
            }))
          )
            go();
        },
        "danger",
      ),
  );
  $("#photo").onerror = () => toast("Foto kon niet worden geopend.");
}
const file = (t, id, camera = false, accept = "image/*") =>
  `<label class="file" style="position:relative;overflow:hidden">${t}<input style="position:absolute;inset:0;opacity:0;margin:0;height:100%;cursor:pointer" type="file" accept="${accept}" id="${id}" ${camera ? 'capture="environment"' : ""}></label>`;
async function compress(file, thumbnailOnly = false) {
  if (!file?.size || file.type === "image/svg+xml") throw Error("Geen foto");
  const img = new Image(), src = URL.createObjectURL(file);
  try {
    img.src = src;
    await img.decode();
    const { naturalWidth: w, naturalHeight: h } = img;
    if (!w || !h) throw Error("Lege foto");
    // Teken alleen de pixels over, zonder GPS- of EXIF-informatie.
    async function size(n) {
      const c = document.createElement("canvas"), s = Math.min(1, n / Math.max(w, h));
      c.width = Math.max(1, Math.round(w * s));
      c.height = Math.max(1, Math.round(h * s));
      try {
        const ctx = c.getContext("2d");
        ctx.fillStyle = "#f0ede5";
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, c.width, c.height);
        return await new Promise((ok, no) => c.toBlob(
          b => b?.size && b.type === "image/jpeg" ? ok(b) : no(Error()),
          "image/jpeg", 0.84,
        ));
      } finally {
        c.width = c.height = 0;
      }
    }
    const thumb = await size(280);
    return thumbnailOnly ? { thumb } : { thumb, blob: await size(1920) };
  } finally {
    img.removeAttribute("src");
    URL.revokeObjectURL(src);
  }
}
function entry(old = null, only = false) {
  const date = day();
  if (old && old.date !== date) return toast("Deze dag is afgesloten.");
  let pic = null,
    loading = false,
    original = d.photos.find((p) => p.id === old?.photo);
  sub(
    only ? "Losse foto" : old ? "Corrigeren" : "Toevoegen",
    () =>
      "<p>" +
      fmt(date) +
      " · " +
      (only ? "Foto voor je dagboek" : "Alleen vastleggen wat al is gebeurd.") +
      "</p>" +
      box(
        (only
          ? ""
          : S("Type", "type", types, types[old?.type]) +
            I(
              "Aantal",
              "amount",
              old?.n ?? 1,
              "text",
              'inputmode="numeric" pattern="[0-9]+"',
            ) +
            S("Inhoud", "content", contents, old?.content) +
            ["Wiet", "Assie"]
              .map((t, i) =>
                I(
                  t + " in gram per eenheid · optioneel",
                  "g" + i,
                  old?.g[i] ?? "",
                  "text",
                  'inputmode="decimal"',
                ),
              )
              .join("")) +
          '<div id="preview" aria-live="polite">' +
          (original ? '<img alt="Huidige foto" src="' + url(original.thumb) + '">' : "") +
          "</div>" +
          B(original ? "Huidige foto behouden" : "Foto weghalen", clearPhoto, "clear", 'id="clearPhoto" hidden') +
          row(file("Camera", "cam", true), file("Galerij", "gal")) +
          B("Opslaan", submit, "primary") +
          (old
            ? B(
                "Registratie verwijderen",
                async () => {
                  if (date !== day()) return toast("Deze dag is afgesloten.");
                  if (
                    confirm(
                      "Registratie verwijderen? De foto blijft in het dagboek.",
                    ) &&
                    (await save(
                      (x) =>
                        (x.entries = x.entries.filter((e) => e.id !== old.id)),
                    ))
                  )
                    go();
                },
                "danger",
              )
            : ""),
      ),
  );
  if (!only) {
    let sync = () =>
      range(2).forEach(
        (i) =>
          ($("#g" + i).parentElement.hidden =
            val("content") !== contents[i] && val("content") !== "Mix"),
      );
    $("#content").onchange = sync;
    sync();
  }
  const preview = $("#preview"),
    initial = preview.innerHTML,
    clear = $("#clearPhoto"),
    pickers = [$("#cam"), $("#gal")];
  function clearPhoto() {
    const current = preview.querySelector("img");
    if (pic && current) URL.revokeObjectURL(current.src);
    preview.innerHTML = initial;
    pic = null;
    clear.hidden = true;
  }
  for (const picker of pickers)
    picker.onchange = async () => {
      const file = picker.files[0];
      picker.value = ""; // Ook hetzelfde bestand opnieuw kunnen kiezen.
      if (!file || loading) return;
      loading = true;
      for (const input of pickers) input.disabled = true;
      clearPhoto();
      preview.textContent = "Even verwerken…";
      try {
        const image = await compress(file);
        if (!preview.isConnected) return;
        pic = image;
        preview.innerHTML = '<img alt="Gekozen foto" src="' + url(pic.thumb) + '">' +
          (original ? "<small>De huidige foto blijft als losse dagfoto bewaard.</small>" : "");
        clear.hidden = false;
      } catch {
        preview.innerHTML = initial + "<p>Foto niet leesbaar. Probeer JPEG of PNG.</p>";
      } finally {
        loading = false;
        for (const input of pickers) input.disabled = false;
      }
    };
  async function submit() {
    const when = stamp();
    if (date !== when.date) return toast("Nieuwe dag. Open dit formulier opnieuw.");
    if (loading) return toast("Foto wordt verwerkt.");
    if (only && !pic) return toast("Kies eerst een foto.");
    const n = num("amount"), type = types.indexOf(val("type")), content = val("content");
    const g = range(2).map((i) => {
      const text = val("g" + i);
      if (!text || (content !== "Mix" && content !== contents[i])) return null;
      if (old?.g[i] != null && text === String(old.g[i])) return old.g[i];
      if (!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(text)) return NaN;
      return Number(text.replace(",", "."));
    });
    if (!only) {
      if (type < 0 || !contents.includes(content) ||
          !/^\d+$/.test(val("amount")) || !Number.isSafeInteger(n) || n < 1)
        return toast("Kies type, inhoud en een positief heel aantal.");
      if (g.some((v) => v !== null && (!(v > 0) || !Number.isFinite(v * n))))
        return toast("Vul per eenheid een positief gewicht in of laat gram leeg.");
      let total = n;
      const grams = g.map((v) => n * (v ?? 0));
      for (const e of d.entries) {
        if (e.id === old?.id) continue;
        if (e.type === type) total += e.n;
        grams[0] += e.n * (e.g[0] ?? 0);
        grams[1] += e.n * (e.g[1] ?? 0);
      }
      if (!Number.isSafeInteger(total) || !grams.every(Number.isFinite))
        return toast("Het totale aantal of gewicht is te groot.");
    }
    const photo = pic ? { ...when, ...pic, id: crypto.randomUUID() } : original;
    if (await save((x) => {
      if (pic) x.photos.push(photo);
      if (!only) {
        const e = { ...(old || when), id: old?.id || crypto.randomUUID(),
          type, content, n, g, photo: photo?.id || null };
        if (old) x.entries[x.entries.findIndex(a => a.id === old.id)] = e;
        else x.entries.push(e);
      }
    })) {
      if (preview.isConnected) {
        selected = day();
        go();
      }
      toast("Opgeslagen.");
    }
  }
}
function choose(s) {
  selected = s;
  go(1, false);
}
// Concepten blijven per kalenderdag beschikbaar tot herladen of Dag opslaan.
const dayDrafts = new Map();
const hasNote = data => data?.note || data?.who?.length;
function readDay(form) {
  return {
    note: form.querySelector("textarea").value,
    who: [...form.querySelectorAll("input:checked")].map(el => el.parentElement.textContent),
  };
}
main.addEventListener("input", (event) => {
  const form = event.target.closest("[data-journal]");
  if (!form) return;
  const key = form.dataset.journal, changed = readDay(form), before = d.days[key];
  const dirty = changed.note !== (before?.note ?? "") ||
    JSON.stringify(changed.who) !== JSON.stringify(before?.who ?? []);
  if (dirty) dayDrafts.set(key, changed);
  else dayDrafts.delete(key);
  $("#draft").hidden = !dirty;
});
function journal(key) {
  const saved = d.days[key], data = dayDrafts.get(key) || saved || {};
  const friends = [...new Set([...d.friends, ...(saved?.who || []), ...(data.who || [])])];
  async function saveDay() {
    const form = $("[data-journal]"), draft = dayDrafts.get(key), next = readDay(form);
    next.note = next.note.trim();
    if (await save((x) => {
      if (hasNote(next)) x.days[key] = next;
      else delete x.days[key];
    })) {
      // Niet wissen als de gebruiker tijdens de transactie verder heeft getypt.
      if (dayDrafts.get(key) === draft) dayDrafts.delete(key);
      if (form.isConnected && !dayDrafts.has(key)) go(1, false);
      toast("Dag opgeslagen.");
    }
  }
  return (
    fold(
      "Vrienden en notitie",
      '<div data-journal="' + key + '">' +
        (friends.map((f, i) => check(f, "who" + i, data.who?.includes(f))).join("") ||
          "<p>Voeg vrienden toe bij Profiel.</p>") +
        '<textarea aria-label="Dagnotitie" id="note" rows="3" placeholder="Je notitie">' +
        E(data.note) +
        "</textarea>" +
        B("Dag opslaan", saveDay) +
        "</div>",
    ) +
    '<small id="draft" ' + (dayDrafts.has(key) ? "" : "hidden") +
    '>Nog niet opgeslagen. Kies Dag opslaan voordat je de app sluit of herlaadt.</small>' +
    (saved?.who?.length ? "<p>" + E(saved.who.join(", ")) + "</p>" : "") +
    (saved?.note ? '<p style="white-space:pre-wrap">' + E(saved.note) + "</p>" : "")
  );
}

function calendar(now) {
  const dt = dateOf(selected),
    y = dt.getFullYear(),
    m = dt.getMonth(),
    month = selected.slice(0, 7),
    first = new Date(y, m, 1, 12),
    move = n => {
      const firstDay = day(new Date(y, m + n, 1, 12));
      if (firstDay <= now) return choose(firstDay);
      // Na een klok- of tijdzonewissel kan een latere maand al gegevens hebben.
      const saved = [...future].sort();
      const next = n > 0 ? saved.find(s => s >= firstDay)
        : saved.filter(s => s < month + "-01").at(-1);
      choose(next || now);
    },
    future = new Set([...Object.keys(d.days), ...dayDrafts.keys()]
      .filter(s => s > now && (hasNote(d.days[s]) || dayDrafts.has(s)))),
    countsByDay = new Map(),
    activities = new Set();
  // Eén doorgang per lijst, ook voor een maand met 31 dagen.
  for (const e of d.entries) {
    if (e.date > now) future.add(e.date);
    if (!e.date.startsWith(month)) continue;
    if (!countsByDay.has(e.date)) countsByDay.set(e.date, types.map(() => 0));
    countsByDay.get(e.date)[e.type] += e.n;
  }
  for (const list of [d.logs, d.photos])
    for (const item of list) {
      if (item.date > now) future.add(item.date);
      if (item.date.startsWith(month)) activities.add(item.date);
    }
  const canAdvance = month < now.slice(0, 7) || [...future].some(s => s.slice(0, 7) > month);
  return box(
    '<div class="line">' +
      B(F(6), () => move(-1), "icon", 'aria-label="Vorige maand"') +
      "<b>" + fmt(selected, { month: "long", year: "numeric" }) + "</b>" +
      B(F(5), () => move(1), "icon", 'aria-label="Volgende maand" ' +
        (canAdvance ? "" : "disabled")) +
      '</div><br><div class="grid">' +
      ["ma", "di", "wo", "do", "vr", "za", "zo"].map(t => "<small>" + t + "</small>").join("") +
      "<i></i>".repeat((first.getDay() + 6) % 7) +
      range(new Date(y, m + 1, 0).getDate()).map(i => {
        const s = day(new Date(y, m, i + 1, 12)), a = countsByDay.get(s),
          activity = hasNote(d.days[s]) || activities.has(s) || dayDrafts.has(s),
          summary = a ? a.map((n, j) => n + " " + types[j]).join(", ") : "",
          label = [i + 1, summary, activity ? "dagboek of spel" : ""].filter(Boolean).join(", ");
        return B(
          i + 1 + "<small>" + (a ? a.join("·") : activity ? "•" : "") + "</small>",
          () => choose(s),
          selected === s ? "on" : s === now ? "today" : "",
          'aria-label="' + E(label) + '" aria-pressed="' + (selected === s) + '" ' +
            (s === now ? 'aria-current="date" ' : "") + (s > now && !a && !activity ? "disabled" : ""),
        );
      }).join("") +
      "</div><br><small>Jonko · L'oe · Bong &nbsp; / &nbsp; • dagboek of spel</small>",
  );
}
function tracker() {
  const now = day(),
    today = selected === now,
    items = d.entries.filter(e => e.date === selected),
    pics = d.photos.filter(e => e.date === selected),
    logs = d.logs.filter(e => e.date === selected),
    linked = new Set(items.map(e => e.photo)),
    photosById = new Map(pics.map(p => [p.id, p]));
  const timeline = [...items, ...logs, ...pics.filter(p => !linked.has(p.id))];
  return (
    row(B("Vandaag", () => choose(day())), B("Statistieken", stats)) +
    calendar(now) +
    '<h2 aria-live="polite">' +
    fmt(selected, { weekday: "long", day: "numeric", month: "long" }) +
    "</h2>" +
    counts(items) +
    (today
      ? row(
          B("+ Registratie", () => entry(), "primary"),
          B("+ Foto", () => entry(null, true)),
        )
      : "") +
    photos(pics) +
    journal(selected) +
    "<h2>Tijdlijn</h2>" +
    (timeline
      .sort((a, b) => a.at - b.at)
      .map(e =>
        box(
          "<small>" + E(e.time) + "</small>" +
            (e.blob
              ? B("Bekijk foto", () => view(e))
              : e.n
                ? "<b>" + e.n + " × " + types[e.type] + " · " + E(e.content) +
                  "</b><small>" + weights([e]) + "</small>" +
                  (photosById.has(e.photo)
                    ? B("Foto bij registratie", () => view(photosById.get(e.photo)))
                    : "") +
                  (today ? B("Corrigeren", () => entry(e), "clear") : "")
                : logText(e)),
        ),
      ).join("") || "<p>Er staat nog niets op deze dag.</p>")
  );
}
const decimal = n => n.toLocaleString("nl-NL", {
  maximumSignificantDigits: 12,
  notation: n > 1e15 || (n > 0 && n < 1e-6) ? "scientific" : "standard",
});
function weights(entries) {
  return range(2).map(i => {
    let grams = 0;
    const unknown = types.map(() => 0);
    for (const e of entries) {
      if (e.content !== contents[i] && e.content !== "Mix") continue;
      if (e.g[i] == null) unknown[e.type] += e.n;
      else grams += e.n * e.g[i];
    }
    const missing = unknown.map((n, j) => n ? n + " × " + types[j] : "").filter(Boolean);
    const parts = [];
    if (grams) parts.push(decimal(grams) + " g bekend");
    if (missing.length) parts.push("onbekend voor " + missing.join(", "));
    return parts.length ? contents[i] + " · " + parts.join(" · ") : "";
  }).filter(Boolean).join("<br>");
}

function dateRange() {
  const end = selected;
  if (period === 0) return [end, end];
  if (period === 1) return [before(end, (dateOf(end).getDay() + 6) % 7), end];
  if (period === 2) return [end.slice(0, 7) + "-01", end];
  if (period === 3) return [end.slice(0, 4) + "-01-01", end];
  // Een eerder opgeslagen dag kan na reizen lokaal nog in de toekomst liggen.
  let first = day(), last = first;
  function include(key) {
    if (key < first) first = key;
    if (key > last) last = key;
  }
  for (const key of Object.keys(d.days)) if (hasNote(d.days[key])) include(key);
  for (const list of [d.entries, d.logs, d.photos])
    for (const item of list) include(item.date);
  return [first, last];
}
function stats() {
  const [first, end] = dateRange(),
    // ISO-datums zonder tijd worden als UTC gelezen. Elke kalenderdag telt één keer.
    days = (Date.parse(end) - Date.parse(first)) / 86400000 + 1,
    within = e => e.date >= first && e.date <= end,
    a = d.entries.filter(within),
    g = d.logs.filter(within),
    tot = count(a),
    photos = d.photos.filter(within).length,
    periods = ["Dag", "Week", "Maand", "Jaar", "All Time"];
  sub(
    "Statistieken",
    () =>
      S("Periode", "period", periods, periods[period]) +
      box(
        '<small class="stats-period">' + fmt(first, {dateStyle:"medium"}) +
          (first === end ? "" : " t/m " + fmt(end, {dateStyle:"medium"})) +
          "</small><h3>Gemiddeld per dag over " + days + (days === 1 ? " dag" : " dagen") +
          "</h3>" +
          tot.map((n, i) => {
            const average = n / days;
            return types[i] + " · " + n + " totaal · " +
              (average > 0 && average < 0.001 ? "&lt;0,001" : decimal(+average.toFixed(3))) +
              ' per dag<div class="bar" style="width:' +
              (100 * n) / Math.max(...tot, 1) + '%"></div>';
          }).join("") +
          weights(a),
      ) +
      box(
        photos + (photos === 1 ? " foto" : " foto’s") + " · " +
          g.length + (g.length === 1 ? " spel" : " spellen") +
          "<br>Speeltijd " + duration(g.reduce((s, l) => s + l.seconds, 0)),
      ),
  );
  $("#period").onchange = (e) => {
    period = e.target.selectedIndex;
    stats();
  };
}
function logText(l) {
  return (
    "<b>" +
    names[l.id] +
    "</b> " +
    E(l.mode) +
    "<small>" +
    l.rounds +
    (l.rounds === 1 ? " ronde · " : " rondes · ") +
    duration(l.seconds) +
    '</small><span style="white-space:pre-line">' +
    ([6, 8].includes(l.id) ? "" : E(l.result)) +
    "</span>"
  );
}

function gameHistory() {
  const games = d.logs.filter(l => ![6, 8].includes(l.id)).reverse();
  if (!games.length) return "Nog geen spellen.";
  const more = () => {
    const rows = games.splice(0, 25);
    return rows.map(l => "<p>" + E(l.date) + " · " + E(l.time) + "<br>" + logText(l) + "</p>").join("") +
      (games.length ? B("Meer spellen", e => { e.target.closest("button").outerHTML = more(); }) : "");
  };
  return more();
}
function profile() {
  let s = d.settings;
  return (
    box(
      '<div class="line"><div class="icon portrait">' +
        avatar() +
        "</div><h2>" +
        E(d.name || "Mijn profiel") +
        "</h2></div>" +
        I("Gebruikersnaam", "user", d.name, "text", 'maxlength="32"') +
        B(
          "Naam opslaan",
          () => update((x) => (x.name = val("user"))),
          "primary",
        ) +
        '<div class="avatars" role="group" aria-label="Avatar kiezen">' +
        avatars
          .map((a, i) => B(a, () => update(x => x.avatar = a), "icon", 'aria-label="Avatar ' +
            ["blad","maan","golf","bloem","vos","panda","koptelefoon","planeet"][i] + '" aria-pressed="' + (a === d.avatar) + '"'))
          .join("") +
        "</div>" +
        file("Profielfoto kiezen", "avatar"),
    ) +
    fold(
      "Vrienden en vaste groepen",
      I("Nieuwe vriend", "friend", "", "text", "maxlength=32") +
        B("Vriend toevoegen", () => {
          let f = val("friend");
          if (!f || d.friends.some((v) => v.toLowerCase() === f.toLowerCase()))
            return toast("Kies een nieuwe naam.");
          update((x) => x.friends.push(f));
        }) +
        d.friends
          .map(
            (f, i) =>
              '<div class="line">' +
              check(f, "fr" + i) +
              B(
                "×",
                () => {
                  if (
                    confirm(
                      "Verwijder " + f + " uit je lijst en vaste groepen?",
                    )
                  )
                    update((x) => {
                      x.friends.splice(i, 1);
                      x.groups = x.groups
                        .map((g) => ({
                          ...g,
                          who: g.who.filter((n) => n !== f),
                        }))
                        .filter((g) => g.who.length >= 2);
                    });
                },
                "icon",
                'aria-label="Verwijder ' + E(f) + '"',
              ) +
              "</div>",
          )
          .join("") +
        I("Groepsnaam", "group", "", "text", "maxlength=32") +
        B("Selectie als groep opslaan", () => {
          let who = d.friends.filter((_, i) => checked("fr" + i)),
            name = val("group");
          if (
            !name ||
            d.groups.some(g => g.name.toLowerCase() === name.toLowerCase()) ||
            who.length < 2 ||
            who.length > 20
          )
            return toast("Kies 2–20 namen en een unieke groepsnaam.");
          update((x) => x.groups.push({ who, name }));
        }) +
        d.groups
          .map((g, i) =>
            B(E(g.name + " · " + g.who.join(", ")) + " ×", () => {
              if (confirm("Groep verwijderen?"))
                update((x) => x.groups.splice(i, 1));
            }),
          )
          .join(""),
    ) +
    fold(
      "Persoonlijke spelrecords",
      Object.entries(d.records)
        .map(
          ([k, v]) =>
            "<p>" +
            E(k) +
            "<br><em>" +
            E(v) +
            " " +
            (k.startsWith("Reaction")
              ? "ms"
              : k.startsWith("Perfect")
                ? "s afwijking"
                : k.startsWith("Telepathy")
                  ? (v === 1 ? "poging" : "pogingen")
                  : "punten") +
            "</em></p>",
        )
        .join("") || "Nog geen records.",
    ) +
    fold("Gamegeschiedenis", gameHistory()) +
    fold("Favoriete games", favorites()) +
    fold(
      "Geluid en trillingen",
      check("Geluidseffecten", "sfx", s.sfx) +
        I("Volume effecten", "volume", s.volume, "range") +
        check("Jazz op de achtergrond", "music", s.music) +
        I("Volume muziek", "jazz", s.jazz, "range") +
        check("Trilfeedback indien beschikbaar", "buzz", s.buzz),
    ) +
    fold(
      "Spelinstellingen",
      check("Quick Play · anonieme spelers", "quick", s.quick) +
        S(
          "Moeilijkheid waar beschikbaar",
          "level",
          ["Makkelijk", "Normaal", "Moeilijk"],
          s.level,
        ) +
        S(
          "Standaard bedenktijd in seconden",
          "seconds",
          [5, 10, 15, 20, 30, 45, 60],
          s.seconds,
        ),
    ) +
    fold(
      "Privacy en back-up",
      "<p>De pincode vergrendelt het scherm bij verlaten. Je data is niet versleuteld. Bewaar je code goed.</p>" +
        I(
          "Nieuwe pincode · 4 tot 8 cijfers",
          "pin",
          "",
          "password",
          "inputmode=numeric maxlength=8 autocomplete=new-password",
        ) +
        B("Pincode instellen", async () => {
          if (!/^\d{4,8}$/.test(val("pin")))
            return toast("Gebruik 4 tot 8 cijfers.");
          if (!crypto.subtle) return toast("Open via HTTPS om een pincode te gebruiken.");
          let p = await hash(val("pin"));
          if (await save((x) => (x.pin = p))) lock();
        }) +
        (d.pin
          ? B("Vergrendel nu", lock) +
            B("Pincode uitzetten", () => update((x) => (x.pin = "")))
          : "") +
        "<p>Browsergegevens kunnen verdwijnen. Exporteer regelmatig. Bewaar het bestand privé, ook foto’s en persoonlijke informatie staan erin.</p>" +
        B("Back-up exporteren", backup) +
        file("Back-up importeren", "restore", false, ".json") +
        '<small id="quota"></small>',
    ) +
    fold(
      "Feedback geven",
      '<textarea id="feedback" placeholder="Wat kan beter?"></textarea>' +
        B("Tekst kopiëren", async () => {
          if (!val("feedback")) return toast("Schrijf eerst je feedback.");
          try {
            await navigator.clipboard.writeText(val("feedback"));
            toast("Gekopieerd. Deel de tekst zelf met de maker.");
          } catch {
            $("#feedback")?.select();
            toast("Gebruik Kopieer in je tekstmenu.");
          }
        }),
    ) +
    fold(
      "Updateoverzicht",
      '<h3>Sessions 1.0</h3><p>Verbeterde spelregels, nieuwe vragen en opdrachten, snellere kalender en uitgebreidere controle bij herstel.</p><small id="offline"></small>' +
        B("Controleer op updates", async () => {
          try {
            let sw = await navigator.serviceWorker?.getRegistration();
            if (!sw)
              return toast(
                "Geen offline installatie gevonden. Open via HTTPS.",
              );
            await sw.update();
            const installing = sw.installing;
            if (installing) {
              await new Promise(ok => {
                const done = () => {
                  if (["installed", "activated", "redundant"].includes(installing.state)) {
                    installing.removeEventListener("statechange", done);
                    ok();
                  }
                };
                installing.addEventListener("statechange", done);
                done();
              });
              if (installing.state === "redundant") return toast("Update mislukt. De vorige versie blijft beschikbaar.");
            }
            toast(
              sw.waiting
                ? "Sluit alle vensters en open opnieuw."
                : "Je gebruikt de actuele versie.",
            );
          } catch {
            toast("Controleer je verbinding.");
          }
        }),
    )
  );
}
function refreshProfile() {
  const expanded = [...document.querySelectorAll("details")].map(e => e.open);
  const oldY = scrollY;
  const drafts = ["user", "feedback", "friend", "group"].map(id => [id, $("#" + id).value]);
  const selectedFriends = new Set([...main.querySelectorAll('[id^="fr"]:checked')].map(e => e.parentNode.textContent));
  go(4, false);
  document.querySelectorAll("details").forEach((el, i) => el.open = expanded[i]);
  for (const [id, value] of drafts) {
    if (id === "friend" && d.friends.includes(value.trim())) continue;
    if (id === "group" && d.groups.some(g => g.name === value.trim())) continue;
    $("#" + id).value = value;
  }
  d.friends.forEach((f, i) => { $("#fr" + i).checked = selectedFriends.has(f); });
  window.scrollTo(0, oldY);
}
async function update(fn) {
  const view = $("#user");
  if (await save(fn) && view?.isConnected && !locked) {
    refreshProfile();
    toast("Opgeslagen.");
  }
}
let readingFile = false;
function bindProfile() {
  for (const id of ["avatar", "restore"]) {
    const picker = $("#" + id);
    picker.onchange = async () => {
      const file = picker.files[0];
      picker.value = "";
      if (!file) return;
      if (readingFile) return toast("Wacht even tot het bestand verwerkt is.");
      readingFile = true;
      picker.disabled = true;
      try {
        if (id === "restore") {
          if (await restore(file)) location.reload();
        } else {
          const { thumb } = await compress(file, true);
          if (picker.isConnected) await update(x => x.avatar = thumb);
        }
      } catch {
        toast("Bestand niet leesbaar. Probeer het opnieuw.");
      } finally {
        picker.disabled = false;
        readingFile = false;
      }
    };
  }
  for (const k of Object.keys(d.settings)) {
    const el = $("#" + k);
    if (!el) continue;
    if (el.type === "range") {
      const meter = document.createElement("span");
      meter.className = "meter";
      el.before(meter);
      el.oninput = () => { meter.textContent = el.value + "%"; };
      el.oninput();
    }
    el.onchange = async () => {
      const v = el.type === "checkbox" ? el.checked : k === "level" ? el.value : +el.value;
      if ((k === "music" || k === "sfx") && v && !audio()) toast("Audio is niet beschikbaar op dit toestel.");
      if (!(await save(x => x.settings[k] = v)) && el.isConnected) {
        if (el.type === "checkbox") el.checked = d.settings[k];
        else el.value = d.settings[k];
        el.oninput?.();
      }
    };
  }
  const q = $("#quota"), off = $("#offline");
  navigator.storage?.estimate?.().then(o => {
    if (Number.isFinite(o.usage) && Number.isFinite(o.quota))
      q.textContent = "Opslag van deze website · " + Math.ceil(o.usage / 1048576) + " van circa " + Math.round(o.quota / 1048576) + " MB";
  }).catch(() => { q.textContent = "Geen opslaginschatting beschikbaar."; });
  off.textContent = "Offline installatie nog niet bevestigd.";
  navigator.serviceWorker?.ready.then(reg => {
    off.textContent = reg.waiting ? "Er staat een update klaar. Sluit alle vensters en open opnieuw." : "Offline bestanden geïnstalleerd.";
  });
}

function unlockWithEnter(input) {
  input.onkeydown = e => {
    if (e.key === "Enter" && !e.isComposing && !e.repeat) {
      e.preventDefault();
      input.closest("dialog, .panel").querySelector("button").click();
    }
  };
}
async function verifyPin(input) {
  const pin = input.value.trim();
  input.value = "";
  return /^\d{4,8}$/.test(pin) && await hash(pin) === d.pin && !document.hidden && input.isConnected;
}
function lock() {
  locked = true;
  stop();
  quiet(true);
  reset();
  display(
    '<img class="logo" src="192.png" alt="Sessions">' +
      box(
        I("Pincode", "unlock", "", "password", "inputmode=numeric maxlength=8 autocomplete=off") +
          B("Ontgrendelen", async () => {
            if (await verifyPin($("#unlock"))) {
              locked = false;
              go();
              if (d.settings.music) audio();
            } else toast("Onjuiste pincode.");
          }, "primary"),
      ),
  );
  unlockWithEnter($("#unlock"));
}
function midnight() {
  const now = day();
  if (last === now) return;
  const tracking = !locked && screen === "page" && page === 1;
  const expanded = tracking && $("details")?.open;
  const note = $("#note");
  const editing = note && document.activeElement === note;
  if (selected === last && !expanded && !dayDrafts.has(selected)) selected = now;
  last = now;
  if (tracking) {
    go(1, false);
    if (expanded) $("details").open = true;
    if (editing) {
      $("#note").focus({preventScroll:true});
      $("#note").setSelectionRange(note.selectionStart, note.selectionEnd);
    }
  } else if (!locked && screen === "page" && !page) go(0, false);
  else if (!locked && screen === "sub" && $("#period")) stats();
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    clearTimeout(dayTimer);
    shield();
  } else checkDay();
});
window.addEventListener("pagehide", shield);
let dayTimer;
function checkDay() {
  clearTimeout(dayTimer);
  midnight();
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  // Reageer ook op handmatige klok- en tijdzonewijzigingen.
  dayTimer = setTimeout(checkDay, Math.min(60000, next - now + 20));
}
window.addEventListener("pageshow", checkDay);
checkDay();
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() =>
      toast("Offline installatie mislukt. Open opnieuw met internet."),
    );
try {
  await init();
  if (d.pin) lock();
  else {
    locked = false;
    go();
  }
} catch (e) {
  console.error(e);
  main.innerHTML =
    "<h1>Sessions</h1>Open via HTTPS of localhost en sta lokale opslag toe. Herlaad daarna.";
}
function shield() {
  const input = $("#unlock") || $("#resume") || $("#pin");
  if (input) input.value = "";
  if (!d.pin || locked || $("dialog")) return;
  let dialog = document.createElement("dialog");
  dialog.innerHTML =
    '<img class="logo" src="192.png" alt="Sessions">' +
    I("Pincode", "resume", "", "password", "inputmode=numeric maxlength=8 autocomplete=off") +
    '<button class="primary">Ontgrendelen</button><p role="alert"></p>';
  dialog.setAttribute("aria-label", "Sessions ontgrendelen");
  unlockWithEnter(dialog.querySelector("input"));
  dialog.oncancel = (e) => e.preventDefault();
  dialog.querySelector("button").onclick = async () => {
    if (await verifyPin($("#resume"))) {
      dialog.close();
      dialog.remove();
      document.dispatchEvent(new Event("sessionresume"));
    } else dialog.querySelector("p").textContent = "Onjuiste pincode.";
  };
  document.body.append(dialog);
  dialog.showModal();
}
