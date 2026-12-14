import {
  $,
  esc as E,
  val,
  day,
  shuffle,
  btn as B,
  input as I,
  box,
  fx,
  tone,
  buzz,
} from "./core.js";
import { bank, topics } from "./bank.js";
export { topics };
const alternatives = {
  Kyiv: ["Kiev"],
  Peking: ["Beijing"],
  Tokio: ["Tokyo"],
  Amsterdam: ["A’dam"],
  "het Verenigd Koninkrijk": ["VK", "UK", "United Kingdom"],
  waterstof: ["hydrogen"],
  titanium: ["titaan"],
  jodium: ["jood"],
  "de Filipijnen": ["Filipijnen", "Filippijnen"],
  "de Verenigde Arabische Emiraten": ["VAE", "UAE"],
  "The Beatles": ["Beatles"],
  "Mexico-Stad": ["Mexico City"],
  "New Delhi": ["Nieuw Delhi"],
  Ulaanbaatar: ["Ulan Bator"],
  "Mercedes-Benz": ["Mercedes"],
  luipaard: ["panter"],
  jachtluipaard: ["cheeta", "cheetah"],
};
export const clean = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/^(het|de|een) /, "")
    .replace(/[^a-z0-9]/g, "");
export function daily(date) {
  let seed = Number(date.replaceAll("-", "")) + 101;
  return bank
    .map((item) => ({ item, r: (seed = (seed * 16807) % 2147483647) }))
    .sort((a, b) => a.r - b.r)
    .slice(0, 10)
    .map((p) => p.item);
}
export function quiz(g) {
  let dailyMode = g.mode === "Daily Challenge",
    speed = g.mode === "Speedrun",
    surv = g.mode === "Survival",
    total = dailyMode ? 10 : g.mode === "Classic" ? g.total : Infinity,
    source = bank.filter(
      (q) => dailyMode || !topics.includes(g.topic) || q.topic === g.topic,
    ),
    queue = dailyMode ? daily(day()) : shuffle(source),
    lives = 3,
    score = 0,
    streak = 0,
    correct = 0,
    last = "",
    end = g.now() + 60000;
  function finish() {
    g.finish(score + " punten · " + correct + " goed van " + g.rounds, score);
  }
  function next() {
    if (g.rounds === total || !lives || (speed && g.now() >= end))
      return finish();
    if (!queue.length) {
      queue = shuffle(source);
      return g.show(() =>
        box(
          "<h2>Alle vragen gehad</h2>" +
            B("Nieuwe cyclus", next) +
            B("Afronden", finish),
        ),
      );
    }
    let item = queue.shift(),
      form =
        dailyMode || g.format === "Afwisselend"
          ? ["Meerkeuze", "Waar of niet waar", "Open"][g.rounds % 3]
          : g.format,
      tf = form === "Waar of niet waar",
      open = form === "Open",
      opts = dailyMode ? item.choices : shuffle(item.choices),
      claim = (dailyMode ? g.rounds % 2 : Math.random() < 0.5)
        ? item.a
        : opts[0],
      choices = tf
        ? ["Waar", "Niet waar"]
        : dailyMode
          ? [...opts.slice(0, 3)]
          : shuffle([item.a, ...opts.slice(0, 3)]);
    if (dailyMode && !tf)
      choices.splice((g.rounds * 3 + item.q.length) % 4, 0, item.a);
    let correctAnswer = tf ? (claim === item.a ? "Waar" : "Niet waar") : item.a,
      settled = false;
    g.show(
      () =>
        box(
          '<div class="line"><em>' +
            score +
            " pt · reeks " +
            streak +
            " ×" +
            Math.min(5, 1 + Math.floor(streak / 3)) +
            '</em><b id="clock"></b></div><small>' +
            item.topic +
            " · " +
            (g.rounds + 1) +
            (isFinite(total) ? " / " + total : "") +
            (surv ? " · ♥ " + lives : "") +
            "</small><h2>" +
            E(item.q) +
            "</h2>" +
            (tf ? "<p>Voorgesteld antwoord · " + E(claim) + "</p>" : "") +
            (open
              ? I("Antwoord", "reply") +
                B("Controleer", () => answer(val("reply")), "primary")
              : choices.map((c) => B(E(c), () => answer(c))).join("")) +
            '<div id="feedback"></div>',
        ) +
        (speed ? "<small>" + E(last) + "</small>" : "") +
        B("Afronden", finish, "clear"),
    );
    if (open)
      $("#reply").onkeydown = (e) => {
        if (e.key === "Enter") answer(val("reply"));
      };
    if (speed)
      g.tick = (t) => {
        let s = Math.ceil((end - t) / 1000);
        if (s <= 0) finish();
        else if ($("#clock").textContent !== s + " s") {
          $("#clock").textContent = s + " s";
          if (s <= 3) {
            tone(680);
            buzz();
          }
        }
      };
    else g.timer(dailyMode ? 20 : g.seconds, () => answer(null));
    function answer(v) {
      if (settled) return;
      settled = true;
      g.tick = null;
      let ok =
        v !== null &&
        (open && !/^-?\d+$/.test(item.a)
          ? [item.a, ...item.alts, ...(alternatives[item.a] || [])].some(
              (a) => clean(a) === clean(v),
            )
          : correctAnswer === v);
      g.rounds++;
      fx(ok ? "good" : "bad");
      if (ok) {
        score += 10 * Math.min(5, 1 + Math.floor(streak / 3));
        streak++;
        correct++;
      } else {
        streak = 0;
        if (surv) lives--;
      }
      last = (ok ? "Goed! " : v === null ? "Tijd om. " : "Helaas. ") + item.why;
      if (speed) return next();
      g.show(() =>
        box(
          "<small>" +
            score +
            " punten · reeks " +
            streak +
            "</small><h2>" +
            E(item.q) +
            "</h2><p>" +
            E(last) +
            "</p><em>Antwoord · " +
            E(item.a) +
            "</em>" +
            B(
              g.rounds === total || !lives ? "Uitslag" : "Volgende",
              next,
              "primary",
            ) +
            B("Afronden", finish, "clear"),
        ),
      );
    }
  }
  next();
}
