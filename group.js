import {
  $,
  esc as E,
  val,
  num,
  checked,
  pick,
  range,
  shuffle,
  d,
  save,
  toast,
  btn as B,
  input as I,
  check,
  row,
  box,
  fx,
  tone,
  buzz,
} from "./core.js";
import { cats, tele, laugh, words } from "./content.js";
const big = (s) => '<div class="big">' + E(s) + "</div>",
  clock = '<div class="big" id="clock"></div>',
  primary = (t, f) => B(t, f, "primary"),
  norm = (s) =>
    s
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
export function group(g) {
  [chain, secret, cards, wheel, timing, battle, guess, minds, fun][g.id](g);
}
function board(a) {
  return a.map((p) => p.name + " · " + p.score).join("\n");
}
function people(g) {
  return g.players.map((name) => ({ name, score: 0, alive: true }));
}
function chain(g) {
  let a = people(g),
    turn = 0,
    letter =
      g.letter === "Willekeurig"
        ? pick([..."ABCDEFGHIJKLMNOPRSTUVWZ"])
        : g.letter,
    used = new Set(),
    all = [...cats, ...d.custom.cats],
    cat = pick(all),
    bonus = "",
    last = "";
  a.forEach((p) => (p.j = 0));
  const scores = () =>
    a
      .map((p) => p.name + " · " + p.score + " punten · " + p.j + " Jilla’s")
      .join("\n");
  function next() {
    let p = a[turn % a.length];
    g.show(
      () =>
        "<h2>" +
        E(p.name) +
        " · " +
        letter +
        "</h2>" +
        B(E(cat), (e) => {
          cat = pick(all.filter((c) => c !== cat));
          e.currentTarget.textContent = cat;
        }) +
        "<small>Tik voor een andere categorie</small>" +
        clock +
        "<em>" +
        E(bonus) +
        "</em>" +
        I("Antwoord", "word") +
        (g.hard ? I("Uitgeroepen woorden · met komma’s", "blocked") : "") +
        primary("Goed", () => resolve(true)) +
        B("Fout · Jilla", () => resolve(false)) +
        "<p>" +
        E(last) +
        '</p><small style="white-space:pre-line">' +
        E(scores()) +
        "</small>" +
        B("Eindstand", () => g.finish(scores())),
    );
    g.timer(g.seconds, () => resolve(false));
    function resolve(ok) {
      let w = norm(val("word"));
      if (g.hard)
        val("blocked")
          .split(",")
          .forEach((s) => used.add(norm(s)));
      if (
        ok &&
        (!/^[a-z](?:.*[a-z])?$/.test(w) ||
          w[0] !== letter.toLowerCase() ||
          used.has(w))
      )
        return toast("Kies een nieuw woord met " + letter + ".");
      let pts = 0;
      if (ok) {
        used.add(w);
        letter = w.at(-1).toUpperCase();
        pts =
          w.length === 1
            ? 1
            : w === Array.from(w).reverse().join("")
              ? 3
              : w[0] === w.at(-1)
                ? 2
                : 1;
        p.score += pts;
        fx("good");
      } else {
        p.j++;
        fx("bad");
        buzz();
      }
      last =
        p.name +
        " · " +
        (ok
          ? (pts === 3 ? "Triple! " : pts === 2 ? "Double! " : "") + "+" + pts
          : "Jilla");
      g.rounds++;
      turn++;
      cat = pick(all);
      bonus =
        g.rounds % 3 === 0
          ? "Bim Bam Bonus · " +
            pick([
              "Bij een goed antwoord nog een beurt",
              "De groep mag één hint geven",
              ...d.custom.bonus,
            ])
          : "";
      if (ok && g._repeat) turn--;
      g._repeat = bonus.includes("nog een beurt");
      next();
    }
  }
  next();
}
function secret(g) {
  let a = people(g),
    roles = shuffle(a),
    idx = 0,
    category = g.category === "Alles" ? pick(Object.keys(words)) : g.category,
    pairs =
      category === "Eigen"
        ? d.custom.words
        : words[category].split(",").slice(g.level * 4, g.level * 4 + 8),
    [normal, other] = shuffle(
      pick(pairs)
        .split("/")
        .map((s) => s.trim()),
    );
  a.forEach((p) => (p.role = "Burger"));
  roles.slice(0, g.spies).forEach((p) => (p.role = "Undercover"));
  if (g.white) roles[g.spies].role = "Mr. White";
  const alive = () => a.filter((p) => p.alive),
    pass = (p, action, label) =>
      g.show(() =>
        box(
          "<p>Geef de telefoon aan</p>" + big(p.name) + primary(label, action),
        ),
      );
  function deal() {
    let p = a[idx];
    pass(
      p,
      () =>
        g.show(() =>
          box(
            "<p>Alleen voor " +
              E(p.name) +
              "</p>" +
              big(
                p.role === "Burger"
                  ? normal
                  : p.role === "Undercover"
                    ? other
                    : "Mr. White · geen woord",
              ) +
              primary("Verbergen", () => {
                if (++idx < a.length) deal();
                else hints();
              }),
          ),
        ),
      "Bekijk geheim",
    );
  }
  function hints() {
    let order = shuffle(alive()),
      i = 0;
    function next() {
      if (i === order.length) return vote(alive());
      g.show(() =>
        box(
          "<p>Geef één aanwijzing</p>" +
            big(order[i++].name) +
            clock +
            primary("Volgende", next),
        ),
      );
      g.timer(g.seconds, next);
    }
    next();
  }
  function vote(options) {
    let voters = alive(),
      i = 0;
    a.forEach((p) => (p.votes = 0));
    function next() {
      if (i === voters.length) {
        let max = Math.max(...options.map((p) => p.votes)),
          tie = options.filter((p) => p.votes === max);
        if (tie.length > 1)
          return g.show(() =>
            box(
              "<h2>Gelijkspel</h2><p>" +
                E(tie.map((p) => p.name).join(", ")) +
                "</p>" +
                primary("Herstemming", () => vote(tie)),
            ),
          );
        let p = tie[0];
        p.alive = false;
        g.rounds++;
        buzz();
        return g.show(() =>
          box(
            big(p.name) +
              "<h2>" +
              p.role +
              " · uitgeschakeld</h2>" +
              (p.role === "Mr. White"
                ? I("Laatste kans · burgerwoord", "answer") +
                  primary("Raden", () =>
                    norm(val("answer")) === norm(normal)
                      ? end("Mr. White")
                      : checkWin(),
                  )
                : primary("Verder", checkWin)),
          ),
        );
      }
      let p = voters[i++];
      pass(
        p,
        () =>
          g.show(
            () =>
              "<h2>" +
              E(p.name) +
              " · stem geheim</h2>" +
              options
                .filter((q) => q !== p)
                .map((q) =>
                  B(E(q.name), () => {
                    q.votes++;
                    next();
                  }),
                )
                .join(""),
          ),
        "Stemmen",
      );
    }
    next();
  }
  function checkWin() {
    let left = alive(),
      bad = left.filter((p) => p.role !== "Burger").length;
    if (!bad) end("Burgers");
    else if (bad * 2 >= left.length) end("Indringers");
    else hints();
  }
  function end(w) {
    g.finish(
      w +
        (w === "Mr. White" ? " wint · " : " winnen · ") +
        normal +
        " / " +
        other +
        "\n" +
        a
          .map(
            (p) =>
              p.name +
              " · " +
              p.role +
              " · " +
              Number(
                w === "Mr. White"
                  ? p.role === w
                  : w === "Burgers"
                    ? p.role === "Burger"
                    : p.role !== "Burger",
              ),
          )
          .join("\n"),
    );
  }
  deal();
}
function cards(g) {
  let a = people(g),
    i = 0,
    deck = [],
    seen = [],
    card;
  function draw() {
    if (!deck.length) {
      deck = shuffle(range(52));
      seen = [];
    }
    card = deck.pop();
    seen.push(label(card));
  }
  function label(c) {
    return (
      [..."23456789", 10, "J", "Q", "K", "A"][c % 13] +
      "♣♦♥♠"[Math.floor(c / 13)]
    );
  }
  function next(msg = "") {
    let p = a[i];
    g.show(
      () =>
        "<h2>" +
        E(p.name) +
        " · " +
        p.score +
        '</h2><div class="card" style="color:' +
        ([1, 2].includes(Math.floor(card / 13)) ? "#b33243" : "#16281c") +
        '">' +
        label(card) +
        "</div><p>" +
        msg +
        "</p>" +
        row(
          ...["Lager", "Gelijk", "Hoger"].map((t, j) =>
            B(t, () => play(j - 1), "primary"),
          ),
        ) +
        box("<small>Gezien · " + seen.join(" ") + "</small>") +
        '<p style="white-space:pre-line">' +
        E(board(a)) +
        "</p>",
    );
  }
  function play(choice) {
    let old = card;
    draw();
    g.rounds++;
    if (Math.sign((card % 13) - (old % 13)) === choice) {
      a[i].score++;
      fx("good");
      next("Goed · " + label(old) + " → " + label(card));
    } else {
      fx("bad");
      let msg = label(old) + " → " + label(card) + " · fout";
      if (++i === a.length)
        g.finish(msg + "\n" + board(a), a.length === 1 ? a[0].score : null);
      else next(msg + " · volgende speler");
    }
  }
  draw();
  next();
}
function wheel(g) {
  let saved = d.wheels[g.wheel],
    labels =
      saved?.labels ||
      (g.wheel === -2
        ? range(g.high - g.low + 1).map((i) => String(g.low + i))
        : g.players),
    weights = saved?.weights || labels.map(() => 1),
    angle = 0;
  function read() {
    weights = labels.map((_, i) => (val("w" + i) ? num("w" + i) : NaN));
    let total = weights.reduce((a, b) => a + b, 0);
    if (!Number.isFinite(total) || total <= 0 || weights.some((w) => w < 0)) {
      toast("Vul geldige gewichten in, minstens één positief.");
      return false;
    }
    return true;
  }
  g.show(
    () =>
      "<h2>Gewichten</h2>" +
      labels
        .map((t, i) => I(E(t), "w" + i, weights[i], "number", "min=0 step=any"))
        .join("") +
      I("Naam voor bewaren", "wheelname", saved?.name || "") +
      B("Rad opslaan", async () => {
        let name = val("wheelname");
        if (!name) return toast("Geef het rad een naam.");
        if (
          read() &&
          (await save((x) => {
            x.wheels = x.wheels.filter((w) => w.name !== name);
            x.wheels.push({ name, weights, labels });
          }))
        )
          toast("Rad bewaard.");
      }) +
      primary("Naar rad", () => {
        if (read()) rad();
      }),
  );
  function rad() {
    let sum = weights.reduce((a, b) => a + b),
      pos = 0,
      parts = [];
    weights.forEach((v, i) => {
      if (v) {
        let size = (v / sum) * 2 * Math.PI;
        parts.push({ start: pos, end: pos + size, label: labels[i], i });
        pos += size;
      }
    });
    g.show(
      () =>
        '<div>▼</div><canvas width="720" height="720" class="stage" style="border-radius:50%"></canvas><h2 id="winner">Klaar om te draaien</h2>' +
        primary("Draai", spin) +
        B(
          "Klaar",
          () => g.finish($("#winner").textContent),
          "",
          'id="wheelend"',
        ),
    );
    let c = $("canvas").getContext("2d");
    c.translate(360, 360);
    function draw() {
      c.clearRect(-360, -360, 720, 720);
      c.save();
      c.rotate(angle - Math.PI / 2);
      parts.forEach(({ start, end, label }, i) => {
        c.fillStyle = ["#a6d580", "#386353", "#ead598", "#6db0a0"][i % 4];
        c.beginPath();
        c.moveTo(0, 0);
        c.arc(0, 0, 357, start, end);
        c.closePath();
        c.fill();
        c.strokeStyle = "#071c19";
        c.stroke();
        c.save();
        c.rotate((start + end) / 2);
        c.textAlign = "right";
        c.fillStyle = i % 4 === 1 ? "white" : "#071c19";
        c.font = "bold " + Math.min(32, (end - start) * 205) + "px sans-serif";
        c.fillText(label, 330, 8, 224);
        c.restore();
      });
      c.restore();
    }
    draw();
    function spin(e) {
      let btn = e.currentTarget;
      btn.disabled = $("#wheelend").disabled = true;
      $("#winner").textContent = "…";
      let r = Math.random() * Math.PI * 2,
        p = parts.find((q) => q.end > r) || parts.at(-1),
        start = angle,
        end =
          (Math.ceil(angle / (2 * Math.PI)) + 5) * Math.PI * 2 -
          (p.start + p.end) / 2,
        t0 = g.now(),
        last = -1;
      g.tick = (t) => {
        let k = Math.min(
          1,
          (t - t0) /
            (matchMedia("(prefers-reduced-motion: reduce)").matches
              ? 350
              : 3400),
        );
        angle = start + (end - start) * (1 - (1 - k) ** 4);
        draw();
        let tick = Math.floor((angle * parts.length) / 6.283);
        if (tick !== last) {
          tone(600, 0.04);
          last = tick;
        }
        if (k === 1) {
          g.tick = null;
          g.rounds++;
          buzz();
          $("#winner").textContent = p.label;
          btn.disabled = $("#wheelend").disabled = false;
        }
      };
    }
  }
}
function timing(g) {
  let a = people(g),
    target = 5 + Math.floor(Math.random() * 16),
    i = 0;
  function next() {
    g.show(() =>
      box(
        "<h2>" +
          E(a[i].name) +
          "</h2>" +
          big(target + " s") +
          primary("Start klok", () => {
            g.show(() =>
              box(
                "<p>Doel · " +
                  target +
                  ' s</p><div class="big" id="time">0</div>' +
                  primary("Stop", () => {
                    let diff = +Math.abs(
                      (g.now() - start) / 1000 - target,
                    ).toFixed(2);
                    a[i].score = diff;
                    g.rounds++;
                    fx(diff <= 0.1 ? "good" : "page");
                    if (++i === a.length) {
                      a.sort((x, y) => x.score - y.score);
                      g.finish(
                        a
                          .map(
                            (p) =>
                              (p.score === a[0].score ? "★ " : "") +
                              p.name +
                              " · " +
                              p.score.toFixed(2) +
                              " s" +
                              (p.score <= 0.1 ? " · Perfect +1" : ""),
                          )
                          .join("\n"),
                        a.length === 1 ? diff : null,
                        true,
                      );
                    } else
                      g.show(() =>
                        box(
                          big(diff.toFixed(2) + " s afwijking") +
                            primary("Volgende", next),
                        ),
                      );
                  }),
              ),
            );
            let start = g.now();
            g.tick = (t) => {
              let v = (t - start) / 1000;
              $("#time").textContent = v >= 1 ? "•••" : v.toFixed(2);
              if (v >= 1) g.tick = null;
            };
          }),
      ),
    );
  }
  next();
}
function battle(g) {
  let a = shuffle(people(g)),
    alive = [...a],
    cat = g.category === "Willekeurig" ? pick(cats) : g.category,
    sec = g.seconds;
  function play() {
    let p = alive[0];
    g.show(() =>
      box(
        "<h2>" +
          E(p.name) +
          "</h2>" +
          big(cat) +
          clock +
          primary("Goed · volgende", () => {
            fx("good");
            p.score++;
            sec = Math.max(2, sec - 1);
            alive.push(alive.shift());
            g.rounds++;
            play();
          }) +
          B("Fout", out),
      ),
    );
    g.timer(sec, out);
    function out() {
      fx("bad");
      alive.shift();
      g.rounds++;
      if (alive.length === 1)
        return g.finish(alive[0].name + " wint!\n" + board(a));
      g.show(() =>
        box(
          big(p.name + " is af") +
            primary("Verder", play) +
            B("Categorie wisselen", () => {
              cat = pick(cats.filter((c) => c !== cat));
              play();
            }),
        ),
      );
    }
  }
  play();
}
function guess(g) {
  let a = shuffle(g.players),
    low = 1,
    high = 99,
    number = 1 + Math.floor(Math.random() * 99),
    i = 0;
  function next(msg = "") {
    g.show(() =>
      box(
        "<h2>" +
          E(a[i % a.length]) +
          "</h2>" +
          big(low + " – " + high) +
          "<p>" +
          msg +
          "</p>" +
          I("Je gok", "guess", "", "number", "inputmode=numeric") +
          primary("Raad", () => {
            let n = num("guess");
            if (!Number.isInteger(n) || n < low || n > high)
              return toast("Kies een heel getal binnen het bereik.");
            if (n === number) {
              fx("good");
              g.rounds++;
              let win = a[i % a.length] + " wint · " + n;
              g.show(() =>
                box(
                  big(win) +
                    primary("Nieuwe ronde", () => guess(g)) +
                    B("Klaar", () => g.finish(win)),
                ),
              );
              return;
            }
            i++;
            if (n < number) low = n + 1;
            else high = n - 1;
            next(n < number ? "Hoger" : "Lager");
          }),
      ),
    );
  }
  next();
}
function minds(g) {
  let q = pick([...tele, ...d.custom.tele]);
  function next() {
    g.show(() =>
      box(
        "<small>" +
          E(g.players.join(" · ")) +
          "</small><h2>" +
          (g.rounds ? "Verbind jullie vorige woorden" : E(q)) +
          "</h2><p>Poging " +
          (g.rounds + 1) +
          "</p>" +
          primary("Start bedenktijd", () => {
            g.show(() => box("<h2>Denk na…</h2>" + clock));
            g.timer(g.seconds, () => count(3));
          }) +
          (!g.rounds ? B("Overslaan", () => minds(g)) : ""),
      ),
    );
  }
  function count(n) {
    if (n) {
      tone(730 - n * 80, 0.2);
      g.show(() => big(n));
      g.wait(1000, () => count(n - 1));
    } else {
      g.rounds++;
      g.show(() =>
        box(
          big("Nu!") +
            primary("Match", () => {
              fx("good");
              g.finish(
                "Match! · " + g.rounds + " poging(en)",
                g.rounds,
                true,
                g.named
                  ? {
                      ["Telepathy · " + g.players.slice().sort().join(" + ")]:
                        g.rounds,
                    }
                  : {},
              );
            }) +
            B("Geen match", next),
        ),
      );
    }
  }
  next();
}
function fun(g) {
  let a = shuffle(people(g)),
    alive = [...a],
    pool = shuffle([...laugh, ...d.custom.laugh]),
    q;
  function next() {
    if (!pool.length) pool = shuffle([...laugh, ...d.custom.laugh]);
    q = pool.pop();
    g.show(() =>
      box(
        "<h2>" +
          E(alive[0].name) +
          "</h2><p>" +
          E(q) +
          "</p><em>" +
          [
            "Met één gebaar",
            "Blijf in je rol",
            "Blijf in je rol en spreek op rijm",
          ][g.level] +
          "</em>" +
          clock +
          primary("Wie lachte?", judge) +
          B("Overslaan", next),
      ),
    );
    g.timer(g.seconds, judge);
  }
  function judge() {
    g.show(() =>
      box(
        "<h2>Wie lachte?</h2>" +
          alive.map((p, i) => check(p.name, "l" + i)).join("") +
          primary("Verwerken", () => {
            let left = alive.filter((_, i) => !checked("l" + i));
            if (!left.length)
              return toast(
                "Iedereen lachte. Laat ten minste één speler over of speel opnieuw.",
              );
            g.rounds++;
            left.forEach((p) => p.score++);
            if (left.length === 1)
              return g.finish(left[0].name + " wint!\n" + board(a));
            if (left[0] === alive[0]) left.push(left.shift());
            alive = left;
            next();
          }) +
          B("Opdracht opnieuw trekken", next) +
          '<p style="white-space:pre-line">' +
          E(board(a)) +
          "</p>",
      ),
    );
  }
  next();
}
