import {
  $,
  main,
  esc as E,
  val,
  num,
  checked,
  names,
  day,
  stamp,
  range,
  d,
  save,
  toast,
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
  tone,
  buzz,
  quiet,
  audio,
} from "./core.js";
import { cats, words, modes, rules } from "./content.js";
import { group } from "./group.js";
import { quiz, topics } from "./quiz.js";
import { arcade } from "./arcade.js";
export let playing = false;
let frame,
  active,
  hidden = 0,
  offset = 0;
export function stop() {
  cancelAnimationFrame(frame);
  active = null;
  playing = false;
  document.body.classList.remove("game");
  quiet(false);
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    hidden = performance.now();
    cancelAnimationFrame(frame);
  } else if (active && !$("dialog")) resume();
});
function resume() {
  if (!active || !hidden) return;
  offset += performance.now() - hidden;
  hidden = 0;
  frame = requestAnimationFrame(loop);
}
document.addEventListener("sessionresume", resume);
function loop() {
  if (!active || document.hidden || $("dialog")) return;
  frame = requestAnimationFrame(loop);
  active.tick?.(active.now());
}
const levels = ["Makkelijk", "Normaal", "Moeilijk"],
  customNames = {
    cats: "Categorie",
    bonus: "Bonusregel",
    words: "Woordpaar met / ertussen",
    tele: "Startvraag",
    laugh: "Opdracht",
  };
export function setup(id, solo, back, daily = false) {
  stop();
  reset();
  document.body.classList.add("game");
  const name = names[id],
    s = d.settings,
    min = id === 1 ? 3 : [2, 3, 4, 6].includes(id) ? 1 : 2,
    max = id === 7 ? 3 : 20,
    def = id === 1 ? 5 : solo ? 1 : id === 7 ? 2 : 3;
  let mode = daily ? "Daily Challenge" : modes[id][0] || "",
    custom =
      { 0: ["cats", "bonus"], 1: ["words"], 7: ["tele"], 8: ["laugh"] }[id] ||
      [];
  const again = () => setup(id, solo, back, daily),
    head = () =>
      '<div class="line">' +
      B(F(6), back, "icon", 'aria-label="Terug"') +
      "<h1>" +
      name +
      "</h1></div>";
  let settings =
    (id < 9
      ? '<div id="players">' +
        S(
          "Spelers",
          "source",
          [
            "Quick Play",
            "Vrienden",
            ...d.groups.map((g) => "Groep · " + g.name),
          ],
          s.quick || !d.friends.length ? "Quick Play" : "Vrienden",
        ) +
        '<div id="quick">' +
        I(
          "Aantal spelers" + (min === 1 ? " · 1 is solo" : ""),
          "number",
          def,
          "number",
          'min="' + min + '" max="' + max + '"',
        ) +
        '</div><div id="friends">' +
        d.friends.map((f, i) => check(f, "p" + i)).join("") +
        (d.friends.length ? "" : "Voeg vrienden toe bij Profiel.") +
        "</div></div>"
      : "") +
    ([1, 8, 12].includes(id)
      ? S("Moeilijkheid", "level", levels, s.level)
      : "") +
    ([0, 1, 5, 7, 8, 9].includes(id)
      ? '<div id="timer">' +
        S(
          "Bedenktijd in seconden",
          "seconds",
          [5, 10, 15, 20, 30, 45, 60],
          s.seconds,
        ) +
        "</div>"
      : "") +
    ([11, 14, 15, 16].includes(id)
      ? S(
          "Skin · extra kleuren bij 5 en 15 punten",
          "skin",
          ["Limoen", "Oceaan", "Zon"].slice(
            0,
            1 +
              [5, 15].filter((n) =>
                Object.entries(d.records).some(
                  ([k, v]) => k.startsWith(name + " ·") && v >= n,
                ),
              ).length,
          ),
        )
      : "") +
    ([13, 15, 16].includes(id)
      ? '<div id="duration">' +
        S(
          "Speeltijd in seconden",
          "length",
          id === 16 ? [15, 30, 60] : [30, 60],
          30,
        ) +
        "</div>"
      : "");
  switch (id) {
    case 0:
      settings +=
        S("Beginletter", "letter", [
          "Willekeurig",
          ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ",
        ]) + check("Hard Mode", "hard");
      break;
    case 1:
      settings +=
        I("Aantal Undercovers", "spies", 1, "number", "min=1 max=9") +
        check("Mr. White", "white") +
        S("Woorden", "category", [
          "Alles",
          ...Object.keys(words),
          ...(d.custom.words.length ? ["Eigen"] : []),
        ]);
      break;
    case 3:
      settings =
        S("Rad", "wheel", [
          "Getallen",
          "Spelers",
          ...d.wheels.map((w) => "Opgeslagen · " + w.name),
        ]) +
        '<div id="bounds">' +
        row(I("Min", "low", 1, "number"), I("Max", "high", 10, "number")) +
        "</div>" +
        settings;
      break;
    case 5:
      settings += S("Categorie", "category", ["Willekeurig", ...cats]);
      break;
    case 9:
      settings +=
        '<div id="topics">' +
        S("Categorie", "topic", ["Alle categorieën", ...topics]) +
        S("Vraagvorm", "format", [
          "Afwisselend",
          "Meerkeuze",
          "Waar of niet waar",
          "Open",
        ]) +
        '</div><div id="amount">' +
        S("Vragen", "total", [10, 20, 50]) +
        "</div>";
      break;
    case 11:
      settings += S("Speelveld", "size", [12, 16, 20], 16);
      break;
    case 16:
      settings += check("Multiple Targets", "multi");
      break;
  }
  display(
    head() +
      box(
        "<p>" +
          rules[id] +
          "</p>" +
          (modes[id].length ? S("Modus", "mode", modes[id], mode) : "") +
          settings +
          B(id === 3 ? "Rad instellen" : "Starten", start, "primary"),
      ) +
      custom
        .map((k) =>
          fold(
            "Eigen content · " + customNames[k],
            I(customNames[k], k, "", "text", "maxlength=140") +
              B("Toevoegen", async () => {
                let t = val(k);
                if (
                  !t ||
                  d.custom[k].includes(t) ||
                  (k === "words" &&
                    (t.split("/").length !== 2 ||
                      new Set(
                        t
                          .toLowerCase()
                          .split("/")
                          .map((a) => a.trim())
                          .filter(Boolean),
                      ).size !== 2))
                )
                  return toast("Controleer je invoer of kies iets nieuws.");
                if (await save((x) => x.custom[k].push(t))) again();
              }) +
              d.custom[k]
                .map((t, i) =>
                  B(E(t) + " ×", async () => {
                    if (await save((x) => x.custom[k].splice(i, 1))) again();
                  }),
                )
                .join(""),
          ),
        )
        .join(""),
  );
  function sync() {
    let hide = (id, b) => {
      if ($("#" + id)) $("#" + id).hidden = b;
    };
    mode = val("mode");
    hide("quick", val("source") !== "Quick Play");
    hide("friends", val("source") !== "Vrienden");
    hide("players", id === 3 && val("wheel") !== "Spelers");
    hide("bounds", val("wheel") !== "Getallen");
    hide("topics", mode === "Daily Challenge");
    hide("timer", ["Daily Challenge", "Speedrun"].includes(mode));
    hide("amount", mode !== "Classic");
    hide("duration", mode !== "Time Attack");
  }
  main.querySelectorAll("select").forEach((el) => (el.onchange = sync));
  sync();
  function start() {
    let groupIndex = ($("#source")?.selectedIndex ?? 0) - 2,
      n = num("number"),
      players =
        groupIndex >= 0
          ? [...d.groups[groupIndex].who]
          : val("source") === "Vrienden"
            ? d.friends.filter((_, i) => checked("p" + i))
            : Number.isInteger(n) && n >= min && n <= max
              ? range(n).map((i) => "Speler " + (i + 1))
              : [];
    if (
      id < 9 &&
      (id !== 3 || val("wheel") === "Spelers") &&
      (players.length < min || players.length > max)
    )
      return toast("Kies " + min + " tot " + max + " spelers.");
    let spies = num("spies"),
      white = checked("white");
    if (
      id === 1 &&
      (!Number.isInteger(spies) ||
        spies < 1 ||
        2 * (spies + Number(white)) >= players.length)
    )
      return toast(
        "Burgers moeten in de meerderheid zijn. Kies minder indringers.",
      );
    if (
      id === 3 &&
      val("wheel") === "Getallen" &&
      (!val("low") ||
        !val("high") ||
        ![num("low"), num("high")].every(Number.isSafeInteger) ||
        num("low") >= num("high") ||
        num("high") - num("low") > 99 ||
        Math.max(Math.abs(num("low")), Math.abs(num("high"))) > 99999)
    )
      return toast("Kies 2–100 hele getallen van maximaal vijf cijfers.");
    if (mode === "Sound Reaction" && (!s.sfx || !s.volume || !audio()))
      return toast("Zet geluidseffecten en het volume aan voor deze modus.");
    let cfg = {
      id,
      name,
      mode,
      players,
      named: val("source") !== "Quick Play",
      seconds: num("seconds"),
      level: levels.indexOf(val("level")),
      spies,
      white,
      category: val("category"),
      hard: checked("hard"),
      letter: val("letter"),
      wheel: ($("#wheel")?.selectedIndex ?? 0) - 2,
      low: num("low"),
      high: num("high"),
      topic: val("topic"),
      format: val("format"),
      total: num("total"),
      size: num("size"),
      length: num("length"),
      multi: checked("multi"),
      skin: ["#c5e68a", "#75dfff", "#ffba60"][$("#skin")?.selectedIndex || 0],
    };
    let begin = performance.now(),
      done = false;
    offset = 0;
    playing = true;
    const g = (active = {
      ...cfg,
      now: () => performance.now() - begin - offset,
      rounds: 0,
      show,
      finish,
      wait,
      timer,
      tick: null,
    });
    function leave() {
      let at = performance.now(),
        yes = confirm("Spel stoppen?");
      offset += performance.now() - at;
      if (yes) {
        if (g.rounds) finish("Gestopt");
        else again();
      }
    }
    function show(make) {
      if (done || active !== g) return;
      g.tick = null;
      reset();
      display(
        '<div class="line">' +
          B(F(6), leave, "icon", 'aria-label="Stoppen"') +
          "<h1>" +
          name +
          "</h1><small>" +
          E(mode) +
          '</small></div><section class="center">' +
          make() +
          "</section>",
        "",
        false,
      );
      window.scrollTo(0, 0);
    }
    function wait(ms, f) {
      let until = g.now() + ms;
      g.tick = (t) => {
        if (t >= until) {
          g.tick = null;
          f();
        }
      };
    }
    function timer(sec, f) {
      let until = g.now() + sec * 1000,
        last = -1;
      g.tick = (t) => {
        let left = Math.max(0, Math.ceil((until - t) / 1000));
        if (last !== left) {
          last = left;
          if ($("#clock")) $("#clock").textContent = left + " s";
          if (left <= 3) {
            tone(680 - left * 75, 0.13);
            buzz();
          }
        }
        if (!left) {
          g.tick = null;
          f();
        }
      };
      g.tick(g.now());
      return until;
    }
    async function finish(
      result,
      score = null,
      lower = false,
      extra = {},
      more = "",
    ) {
      if (done || active !== g) return;
      done = true;
      cancelAnimationFrame(frame);
      quiet(false);
      g.tick = null;
      let key = name + (mode ? " · " + mode : ""),
        log = {
          ...stamp(),
          id,
          mode,
          seconds: Math.floor(g.now() / 1000),
          rounds: g.rounds,
          result: [6, 8].includes(id) ? "" : result,
        },
        record = false;
      if (score != null && (score > 0 || lower)) extra[key] = score;
      main.querySelectorAll("button").forEach((b) => (b.disabled = true));
      main
        .querySelectorAll(".stage")
        .forEach((el) => (el.style.pointerEvents = "none"));
      async function commit() {
        let ok = await save((x) => {
          x.logs.push(log);
          for (let [k, v] of Object.entries(extra))
            if (
              !(k in x.records) ||
              (lower ? v < x.records[k] : v > x.records[k])
            ) {
              x.records[k] = v;
              record = true;
            }
        });
        if (active !== g) return;
        reset();
        if (!ok) {
          display(
            B("Opnieuw opslaan", commit) + B("Zonder opslaan afsluiten", back),
          );
          return;
        }
        stop();
        fx(record ? "record" : "end");
        buzz(65);
        display(
          '<div class="center"><h1>' +
            name +
            "</h1>" +
            box(
              '<div class="big">' +
                (record ? "Nieuw record" : "Eindstand") +
                '</div><h3 style="white-space:pre-line">' +
                E(result) +
                "</h3>" +
                more +
                "<small>" +
                log.rounds +
                " ronde(s) · " +
                log.seconds +
                " s</small>",
            ) +
            B("Opnieuw spelen", again, "primary") +
            B("Terug", back) +
            "</div>",
        );
      }
      await commit();
    }
    quiet(mode === "Sound Reaction");
    tone(275 + id * 31, 0.19);
    if (id < 9) group(g);
    else if (id === 9) quiz(g);
    else arcade(g);
    if (active === g && !done) frame = requestAnimationFrame(loop);
  }
}
