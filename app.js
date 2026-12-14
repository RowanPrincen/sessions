import { glyph } from "./glyphs.js";
import {
  $,
  main,
  foot,
  esc as E,
  val,
  num,
  checked,
  names,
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
} from "./core.js";
import { setup, stop, playing } from "./games.js";
import { backup, restore, hash } from "./backup.js";
const tabs = ["Home", "Tracker", "RL Games", "Solo", "Profiel"],
  titles = ["", "Tracker", "RL Games", "Solo Arcade", "Profiel"],
  avatars = ["🌿", "🌙", "🌊", "🌻", "🦊", "🐼", "🎧", "🪐"],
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
  "<nav>" +
  tabs
    .map((t, i) => B(F(i) + t, () => go(i), page === i ? "active" : ""))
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
    (i ? "<h1>" + titles[i] + "</h1>" : "") +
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
      function tick(t) {
        let p = Math.min(1, (t - start) / 520);
        el.textContent = Math.round(n * (1 - (1 - p) ** 3));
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
const count = (a) =>
  types.map((_, i) =>
    a.filter((r) => r.type === i).reduce((s, r) => s + r.n, 0),
  );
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
  return (
    '<img class="logo" src="192.png" alt="Sessions">' +
    B(avatar(), () => go(4), "avatar", 'aria-label="Profiel"') +
    "<h1>Hey" +
    (d.name ? ", " + E(d.name) : "") +
    " 👋</h1><p>Wat gaan we vandaag doen?</p>" +
    '<section class="panel summary"><div class="tabs row">' +
    ["Daily", "All Time"]
      .map((t, i) =>
        B(
          t,
          () => {
            all = !!i;
            go(0, false);
          },
          i === +all ? "on" : "",
        ),
      )
      .join("") +
    "</div>" +
    counts(d.entries.filter((r) => all || r.date === day())) +
    "</section>" +
    [1, 2, 3]
      .map((i, j) =>
        link(
          i,
          titles[i],
          [
            "Je dagboek, foto's en statistieken",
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
          l.date === day() &&
          l.mode === "Daily Challenge" &&
          l.rounds === 10,
      )
        ? "Vandaag gespeeld · opnieuw spelen"
        : "10 vragen voor " + fmt(day()),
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
    '<div class="line">' +
    link(20 + id, names[id], desc[id], () => openGame(id), id % 5) +
    B(
      F(8),
      async () => {
        if (
          await save(
            (x) =>
              (x.fav = x.fav.includes(id)
                ? x.fav.filter((i) => i !== id)
                : [...x.fav, id]),
          )
        )
          go(page, false);
      },
      "icon " + (d.fav.includes(id) ? "on" : ""),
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
                p.date +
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
    fmt(p.date) + " · " + p.time,
    () =>
      '<br><img alt="Dagboekfoto" src="' +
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
}
const file = (t, id, camera = false, accept = "image/*") =>
  `<label class="file">${t}<input hidden style="display:none" type="file" accept="${accept}" id="${id}" ${camera ? 'capture="environment"' : ""}></label>`;
async function compress(file) {
  let img = new Image(),
    src = URL.createObjectURL(file);
  try {
    img.src = src;
    await img.decode();
    let size = (n) => {
      let c = document.createElement("canvas"),
        s = Math.min(1, n / Math.max(img.width, img.height));
      c.width = Math.max(1, Math.round(img.width * s));
      c.height = Math.max(1, Math.round(img.height * s));
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      return new Promise((ok, no) =>
        c.toBlob((b) => (b ? ok(b) : no(Error())), "image/jpeg", 0.84),
      );
    };
    return { blob: await size(1920), thumb: await size(280) };
  } finally {
    URL.revokeObjectURL(src);
  }
}
function entry(old = null, only = false) {
  let date = day(),
    pic = null,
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
              "number",
              'min="1" step="1" inputmode="numeric"',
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
          '<div id="preview">' +
          (original ? '<img src="' + url(original.thumb) + '">' : "") +
          "</div>" +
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
  for (let id of ["cam", "gal"])
    $("#" + id).onchange = async (e) => {
      if (loading || !e.target.files[0]) return;
      loading = true;
      let el = $("#preview");
      el.textContent = "Even verwerken…";
      try {
        pic = await compress(e.target.files[0]);
        el.innerHTML = '<img src="' + url(pic.thumb) + '">';
      } catch {
        pic = null;
        el.textContent = "Foto niet leesbaar. Probeer JPEG of PNG.";
      } finally {
        loading = false;
      }
    };
  async function submit() {
    if (date !== day()) return toast("Nieuwe dag. Open dit formulier opnieuw.");
    if (loading) return toast("Foto wordt verwerkt.");
    if (only && !pic) return toast("Kies eerst een foto.");
    let n = num("amount"),
      content = val("content"),
      g = range(2).map((i) =>
        (content !== "Mix" && content !== contents[i]) || !val("g" + i)
          ? null
          : Number(val("g" + i).replace(",", ".")),
      );
    if (
      !only &&
      (!Number.isSafeInteger(n) ||
        n < 1 ||
        g.some((v) => v !== null && (!(v > 0) || !Number.isFinite(v * n))))
    )
      return toast(
        "Gebruik een positief heel aantal en positieve gewichten of laat gram leeg.",
      );
    if (
      !only &&
      d.entries
        .filter(
          (e) => e.type === types.indexOf(val("type")) && e.id !== old?.id,
        )
        .reduce((sum, e) => sum + e.n, n) > Number.MAX_SAFE_INTEGER
    )
      return toast("Het totale aantal is te groot.");
    let photo = pic
      ? { ...stamp(), ...pic, id: crypto.randomUUID() }
      : original;
    let e = {
      ...(old || stamp()),
      id: old?.id || crypto.randomUUID(),
      type: types.indexOf(val("type")),
      content,
      n,
      g,
      photo: photo?.id || null,
    };
    if (
      await save((x) => {
        if (pic) x.photos.push(photo);
        if (!only) {
          if (old) x.entries = x.entries.filter((a) => a.id !== old.id);
          x.entries.push(e);
        }
      })
    ) {
      selected = day();
      go();
      toast("Opgeslagen.");
    }
  }
}
function choose(s) {
  selected = s;
  go(1, false);
}
function tracker() {
  let dt = dateOf(selected),
    y = dt.getFullYear(),
    m = dt.getMonth(),
    first = new Date(y, m, 1, 12),
    move = (n) =>
      choose(
        day(new Date(y, m + n, 1, 12)) > day()
          ? day()
          : day(new Date(y, m + n, 1, 12)),
      ),
    today = selected === day(),
    data = d.days[selected] || {},
    items = d.entries.filter((e) => e.date === selected),
    pics = d.photos.filter((e) => e.date === selected),
    logs = d.logs.filter((e) => e.date === selected);
  return (
    row(
      B("Vandaag", () => choose(day())),
      B("Statistieken", stats),
    ) +
    box(
      '<div class="line">' +
        B(F(6), () => move(-1), "icon", 'aria-label="Vorige maand"') +
        "<b>" +
        fmt(selected, { month: "long", year: "numeric" }) +
        "</b>" +
        B(
          F(5),
          () => move(1),
          "icon",
          'aria-label="Volgende maand" ' +
            (day().slice(0, 7) === selected.slice(0, 7) ? "disabled" : ""),
        ) +
        '</div><br><div class="grid">' +
        ["ma", "di", "wo", "do", "vr", "za", "zo"]
          .map((t) => "<small>" + t + "</small>")
          .join("") +
        "<i></i>".repeat((first.getDay() + 6) % 7) +
        range(new Date(y, m + 1, 0).getDate())
          .map((i) => {
            let s = day(new Date(y, m, i + 1, 12)),
              a = d.entries.filter((e) => e.date === s);
            return B(
              i +
                1 +
                "<small>" +
                (a.length
                  ? count(a).join("·")
                  : d.days[s] ||
                      [...d.logs, ...d.photos].some((l) => l.date === s)
                    ? "•"
                    : "") +
                "</small>",
              () => choose(s),
              selected === s ? "on" : s === day() ? "today" : "",
              s > day() ? "disabled" : "",
            );
          })
          .join("") +
        "</div><br><small>Jonko · L'oe · Bong &nbsp; / &nbsp; • dagboek of spel</small>",
    ) +
    "<h2>" +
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
    fold(
      "Vrienden en notitie",
      ([...new Set([...d.friends, ...(data.who || [])])]
        .map((f, i) => check(f, "who" + i, data.who?.includes(f)))
        .join("") || "<p>Voeg vrienden toe bij Profiel.</p>") +
        '<textarea id="note" placeholder="Je notitie">' +
        E(data.note) +
        "</textarea>" +
        B("Dag opslaan", async () => {
          let note = val("note"),
            who = [...new Set([...d.friends, ...(data.who || [])])].filter(
              (_, i) => checked("who" + i),
            );
          if (await save((x) => (x.days[selected] = { note, who }))) {
            go(1, false);
            toast("Dag opgeslagen.");
          }
        }),
    ) +
    "<p>" +
    E(data.who?.join(", ")) +
    '</p><p style="white-space:pre-wrap">' +
    E(data.note) +
    "</p><h2>Tijdlijn</h2>" +
    ([...items, ...logs, ...pics]
      .sort((a, b) => a.at - b.at)
      .map((e) =>
        box(
          "<small>" +
            e.time +
            "</small>" +
            (e.blob
              ? B("Bekijk foto", () => view(e))
              : e.n
                ? "<b>" +
                  e.n +
                  " × " +
                  types[e.type] +
                  " · " +
                  e.content +
                  "</b><small>" +
                  weights([e]) +
                  "</small>" +
                  (e.photo
                    ? B("Foto bij registratie", () =>
                        view(pics.find((p) => p.id === e.photo)),
                      )
                    : "") +
                  (today ? B("Corrigeren", () => entry(e), "clear") : "")
                : logText(e)),
        ),
      )
      .join("") || "<p>Er staat nog niets op deze dag.</p>")
  );
}
const decimal = (n) =>
  n.toLocaleString("nl-NL", { maximumSignificantDigits: 8 });
function weights(a) {
  return range(2)
    .map((i) => {
      let list = a.filter((e) => [contents[i], "Mix"].includes(e.content)),
        known = list.filter((e) => e.g[i] != null);
      return !list.length
        ? ""
        : contents[i] +
            " " +
            (known.length
              ? decimal(known.reduce((s, e) => s + e.n * e.g[i], 0)) +
                " g bekend"
              : "") +
            (known.length < list.length
              ? " · onbekend voor " +
                list
                  .filter((e) => e.g[i] == null)
                  .reduce((s, e) => s + e.n, 0) +
                " eenh."
              : "");
    })
    .filter(Boolean)
    .join("<br>");
}
function stats() {
  let end = selected,
    dt = dateOf(end),
    first = [
      end,
      before(end, (dt.getDay() + 6) % 7),
      end.slice(0, 7) + "-01",
      end.slice(0, 4) + "-01-01",
      [
        day(),
        ...Object.keys(d.days),
        ...[...d.entries, ...d.logs, ...d.photos].map((e) => e.date),
      ].sort()[0],
    ][period];
  if (period === 4) end = day();
  let days = Math.round((dateOf(end) - dateOf(first)) / 86400000) + 1,
    within = (e) => e.date >= first && e.date <= end,
    a = d.entries.filter(within),
    g = d.logs.filter(within),
    tot = count(a);
  sub(
    "Statistieken",
    () =>
      S(
        "Periode t/m gekozen dag",
        "period",
        ["Dag", "Week", "Maand", "Jaar", "All Time"],
        ["Dag", "Week", "Maand", "Jaar", "All Time"][period],
      ) +
      box(
        "<small>" +
          first +
          " t/m " +
          end +
          "</small><h3>Gemiddeld per dag over " +
          days +
          " dagen</h3>" +
          tot
            .map(
              (n, i) =>
                types[i] +
                " · " +
                n +
                " totaal · " +
                decimal(+(n / days).toFixed(3)) +
                ' per dag<div class="bar" style="width:' +
                (100 * n) / Math.max(...tot, 1) +
                '%"></div>',
            )
            .join("") +
          weights(a),
      ) +
      box(
        d.photos.filter(within).length +
          " foto’s · " +
          g.length +
          " spellen<br>Speeltijd " +
          duration(g.reduce((s, l) => s + l.seconds, 0)),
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
    " ronde(s) · " +
    duration(l.seconds) +
    '</small><span style="white-space:pre-line">' +
    E(l.result) +
    "</span>"
  );
}

function profile() {
  let s = d.settings;
  return (
    box(
      '<div class="line"><div class="icon">' +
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
        '<div style="display:flex;flex-wrap:wrap;gap:6px">' +
        avatars
          .map((a) => B(a, () => update((x) => (x.avatar = a)), "icon"))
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
                'aria-label="Verwijderen"',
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
            d.groups.some((g) => g.name === name) ||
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
                  ? "pogingen"
                  : "punten") +
            "</em></p>",
        )
        .join("") || "Nog geen records.",
    ) +
    fold(
      "Gamegeschiedenis",
      d.logs
        .filter((l) => ![6, 8].includes(l.id))
        .reverse()
        .map(
          (l) => "<p>" + l.date + " · " + l.time + "<br>" + logText(l) + "</p>",
        )
        .join("") || "Nog geen spellen.",
    ) +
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
          "inputmode=numeric maxlength=8",
        ) +
        B("Pincode instellen", async () => {
          if (!/^\d{4,8}$/.test(val("pin")))
            return toast("Gebruik 4 tot 8 cijfers.");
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
          try {
            await navigator.clipboard.writeText(val("feedback"));
            toast("Gekopieerd. Deel de tekst zelf met de maker.");
          } catch {
            $("#feedback").select();
            toast("Gebruik Kopieer in je tekstmenu.");
          }
        }),
    ) +
    fold(
      "Updateoverzicht",
      '<h3>Sessions 1.0</h3><p>Lokale tracker, kalender, foto’s, 17 spellen en dagelijkse trivia.</p><small id="offline"></small>' +
        B("Controleer op updates", async () => {
          try {
            let sw = await navigator.serviceWorker?.getRegistration();
            if (!sw)
              return toast(
                "Geen offline installatie gevonden. Open via HTTPS.",
              );
            await sw.update();
            toast(
              sw.waiting || sw.installing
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
async function update(fn) {
  let opened = Array.from(document.querySelectorAll("details")).map(
    (e) => e.open,
  );
  if (await save(fn)) {
    go(4, false);
    document
      .querySelectorAll("details")
      .forEach((el, i) => (el.open = opened[i]));
    toast("Opgeslagen.");
  }
}
function bindProfile() {
  $("#avatar").onchange = async (e) => {
    try {
      let p = await compress(e.target.files[0]);
      update((x) => (x.avatar = p.thumb));
    } catch {
      toast("Foto niet leesbaar.");
    }
  };
  $("#restore").onchange = async (e) => {
    if (await restore(e.target.files[0])) location.reload();
  };
  for (let k in d.settings) {
    let el = $("#" + k);
    el.onchange = async () => {
      let v =
        el.type === "checkbox"
          ? el.checked
          : k === "level"
            ? el.value
            : +el.value;
      if (!(await save((x) => (x.settings[k] = v)))) go(4, false);
    };
  }
  let q = $("#quota"),
    off = $("#offline");
  navigator.storage
    ?.estimate?.()
    .then(
      (o) =>
        (q.textContent =
          "Opslag van deze website · " +
          Math.ceil(o.usage / 1048576) +
          " van circa " +
          Math.round(o.quota / 1048576) +
          " MB"),
    );
  off.textContent = "Offline installatie nog niet bevestigd.";
  navigator.serviceWorker?.ready.then(
    () => (off.textContent = "Offline bestanden geïnstalleerd."),
  );
}
function lock() {
  locked = true;
  stop();
  reset();
  $("output").textContent = "";
  display(
    '<img class="logo" src="192.png" alt="Sessions">' +
      box(
        I("Pincode", "unlock", "", "password", "inputmode=numeric") +
          B(
            "Ontgrendelen",
            async () => {
              if ((await hash(val("unlock"))) === d.pin) {
                locked = false;
                go();
              } else toast("Onjuiste pincode.");
            },
            "primary",
          ),
      ),
  );
}
function midnight() {
  if (last === day()) return;
  let previous = last;
  last = day();
  if (!locked && screen === "page" && page === 1) {
    // Laat een geopende historische dag en eventuele kladnotitie intact.
    let note = $("#note").value,
      who = Array.from(document.querySelectorAll("[id^=who]")).map(
        (e) => e.checked,
      ),
      expanded = $("details").open;
    if (selected === previous && !expanded) selected = last;
    go(1, false);
    if (expanded) {
      $("details").open = true;
      $("#note").value = note;
      who.forEach((v, i) => {
        if ($("#who" + i)) $("#who" + i).checked = v;
      });
    }
  } else {
    if (selected === previous) selected = last;
    if (!locked && screen === "page" && !page) go(0, false);
  }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) shield();
  else midnight();
});
window.addEventListener("pagehide", shield);
setInterval(midnight, 5000);
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js")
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
  if (!d.pin || locked || $("dialog")) return;
  let dialog = document.createElement("dialog");
  dialog.innerHTML =
    '<img class="logo" src="192.png" alt="Sessions">' +
    I("Pincode", "resume", "", "password", "inputmode=numeric") +
    '<button class="primary">Ontgrendelen</button><p></p>';
  dialog.oncancel = (e) => e.preventDefault();
  dialog.querySelector("button").onclick = async () => {
    if ((await hash(val("resume"))) === d.pin) {
      dialog.close();
      dialog.remove();
      document.dispatchEvent(new Event("sessionresume"));
    } else dialog.querySelector("p").textContent = "Onjuiste pincode.";
  };
  document.body.append(dialog);
  dialog.showModal();
}
