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
// Per spel één stapel, ook wanneer iemand overslaat of opnieuw begint.
const piles = new Map();
function promptFrom(key, items) {
  const identity = JSON.stringify(items);
  let pile = piles.get(key);
  if (!pile || pile.identity !== identity || !pile.cards.length) {
    const cards = shuffle([...new Set(items)]);
    if (cards.length > 1 && cards.at(-1) === pile?.last) {
      const i = cards.length - 1;
      [cards[0], cards[i]] = [cards[i], cards[0]];
    }
    pile = { identity, cards };
    piles.set(key, pile);
  }
  pile.last = pile.cards.pop();
  return pile.last;
}
function enterToSubmit(input, submit) {
  $(input).onkeydown = (event) => {
    if (event.key === "Enter" && !event.isComposing && !event.repeat) {
      event.preventDefault();
      submit();
    }
  };
}
const standing = (a) =>
  '<small style="white-space:pre-line">' + E(board(a)) + "</small>";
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
  const extraTurn = "Bij een goed antwoord nog een beurt";
  const wordKey = (s) => norm(s).replace(/[\s’'-]/gu, "");
  let a = people(g),
    turn = 0,
    letter =
      g.letter === "Willekeurig"
        ? pick([..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"])
        : g.letter,
    used = new Set(),
    all = [...cats, ...d.custom.cats],
    cat = promptFrom("chain", all),
    repeat = false,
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
        B(
          E(cat),
          () => {
            cat = promptFrom("chain", all);
            $("#category-next").textContent = cat;
          },
          "",
          'id="category-next"',
        ) +
        "<small>Tik voor een andere categorie</small>" +
        clock +
        (bonus ? "<em>Bim Bam Bonus · " + E(bonus) + "</em>" : "") +
        I("Antwoord", "word", "", "text", "maxlength=140 autocomplete=off enterkeyhint=done") +
        (g.hard
          ? I("Uitgeroepen woorden · met komma’s", "blocked", "", "text", "maxlength=1000 autocomplete=off")
          : "") +
        primary("Goed", () => resolve(true)) +
        B("Fout · Jilla", () => resolve(false)) +
        "<p>" +
        E(last) +
        '</p><small style="white-space:pre-line">' +
        E(scores()) +
        "</small>" +
        B("Eindstand", () => g.finish(scores())),
    );
    const deadline = g.timer(g.seconds, () => resolve(false));
    enterToSubmit("#word", () => resolve(true));
    function resolve(ok) {
      const late = g.now() >= deadline;
      if (late) ok = false;
      const w = wordKey(val("word"));
      const blocked = g.hard ? val("blocked").split(",").map(wordKey) : [];
      for (const word of blocked) if (word) used.add(word);
      if (ok && (!/^[a-z]+$/.test(w) || w[0] !== letter.toLowerCase() || used.has(w)))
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
          : late ? "Tijd op · Jilla" : "Jilla");
      g.rounds++;
      if (!ok || !repeat) turn++;
      cat = promptFrom("chain", all);
      bonus =
        g.rounds % 3 === 0
          ? pick([extraTurn, "De groep mag één hint geven", ...d.custom.bonus])
          : "";
      repeat = bonus === extraTurn;
      next();
    }
  }
  next();
}
function wordPairs(category, level) {
  const all = words[category].split(",");
  const start = level * (all.length >= 24 ? 8 : 4);
  return all.slice(start, start + 8);
}
function secret(g) {
  let a = people(g),
    roles = shuffle(a),
    idx = 0,
    category = g.category === "Alles" ? pick(Object.keys(words)) : g.category,
    pairs =
      category === "Eigen"
        ? d.custom.words
        : wordPairs(category, g.level),
    [normal, other] = shuffle(
      promptFrom("secret-" + category + g.level, pairs)
        .split("/")
        .map((s) => s.trim()),
    );
  a.forEach((p) => (p.role = "Burger"));
  roles.slice(0, g.spies).forEach((p) => (p.role = "Undercover"));
  if (g.white) roles[g.spies].role = "Mr. White";
  const alive = () => a.filter((p) => p.alive);
  function pass(p, action, label, progress) {
    g.onPause = null;
    g.show(() =>
      box(
        "<small>" + progress + "</small><p>Geef de telefoon aan</p>" + big(p.name) +
          primary(label, () => {
            // Bij een PIN bewaart de afgeschermde pagina de lopende stap.
            if (!d.pin) g.onPause = () => pass(p, action, label, progress);
            action();
          }),
      ),
    );
  }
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
      "Geheim " + (idx + 1) + " / " + a.length,
    );
  }
  function hints() {
    g.onPause = null;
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
      g.onPause = null;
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
        function guessWord() {
          const answer = norm(val("answer"));
          if (!answer) return toast("Vul eerst een woord in.");
          if (answer === norm(normal)) end("Mr. White");
          else checkWin();
        }
        g.show(() =>
          box(
            big(p.name) +
              "<h2>" + p.role + " · uitgeschakeld</h2>" +
              (p.role === "Mr. White"
                ? I("Laatste kans · burgerwoord", "answer", "", "text",
                    "maxlength=140 autocomplete=off enterkeyhint=done") +
                  primary("Raden", guessWord)
                : primary("Verder", checkWin)),
          ),
        );
        if (p.role === "Mr. White") enterToSubmit("#answer", guessWord);
        return;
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
        "Stem " + i + " / " + voters.length,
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
                    : p.role === "Undercover" || (p.role === "Mr. White" && p.alive),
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
        '</div><p aria-live="polite">' +
        (msg || "2 is laag · aas is hoog") +
        "</p>" +
        row(
          ...["Lager", "Gelijk", "Hoger"].map((t, j) =>
            B(t, () => play(j - 1), "primary"),
          ),
        ) +
        box("<small>Gezien · " + seen.length + " / 52</small>" + seen.join(" ")) +
        (a.length > 1 ? standing(a) : ""),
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
  const saved = d.wheels[g.wheel],
    labels = saved?.labels || (g.wheel === -2
      ? range(g.high - g.low + 1).map(i => String(g.low + i))
      : g.players),
    turn = Math.PI * 2;
  let weights = saved?.weights || labels.map(() => 1);
  function read() {
    weights = labels.map((_, i) => {
      const field = val("w" + i).replace(",", ".");
      return /^(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(field)
        ? Number(field) : NaN;
    });
    const total = weights.reduce((sum, w) => sum + w, 0);
    if (!Number.isFinite(total) || total <= 0) {
      toast("Vul geldige gewichten in, minstens één positief.");
      return;
    }
    const parts = [];
    let sum = 0;
    for (const [i, weight] of weights.entries()) {
      if (!weight) continue;
      const start = (sum / total) * turn;
      sum += weight;
      const end = (sum / total) * turn;
      if (end - start < 1e-12) {
        toast("Het verschil tussen de gewichten is te groot.");
        return;
      }
      parts.push({ start, end, label: labels[i] });
    }
    return parts;
  }
  g.show(
    () =>
      "<h2>Gewichten</h2><p>Een vak met gewicht nul doet niet mee.</p>" +
      labels
        .map((t, i) => I(E(t), "w" + i, weights[i], "text", "inputmode=decimal"))
        .join("") +
      I("Naam voor bewaren", "wheelname", saved?.name || "", "text", "maxlength=60") +
      B("Rad opslaan", async () => {
        const name = val("wheelname");
        if (!name) return toast("Geef het rad een naam.");
        if (!read()) return;
        if (d.wheels.some(w => w.name === name) &&
            !confirm("Het opgeslagen rad ‘" + name + "’ vervangen?")) return;
        if (await save((x) => {
          x.wheels = x.wheels.filter((w) => w.name !== name);
          x.wheels.push({ name, weights, labels });
        })) toast("Rad bewaard.");
      }) +
      primary("Naar rad", () => {
        const parts = read();
        if (parts) rad(parts);
      }),
  );
  function rad(parts) {
    g.beginPlay?.();
    g.show(
      () =>
        '<em aria-hidden="true">▼</em>' +
        '<div style="width:min(100%,52dvh);margin:auto;overflow:hidden;border-radius:50%">' +
        '<canvas width="720" height="720" class="stage" style="border-radius:50%;width:100%;margin:0" aria-label="Gewogen rad"></canvas></div>' +
        '<h2 id="winner" aria-live="polite">Klaar om te draaien</h2>' +
        '<small id="odds">' + parts.length +
        (parts.length === 1 ? " actief vak" : " actieve vakken") + "</small>" +
        B("Draai", spin, "primary", 'id="spin"') +
        B("Klaar", () => g.finish($("#winner").textContent), "", 'id="wheelend" disabled'),
    );
    // Teken het rad één keer. Roteer daarna alleen de bitmap.
    const canvas = $("canvas"), c = canvas.getContext("2d"),
      button = $("#spin"), done = $("#wheelend");
    c.translate(360, 360);
    c.rotate(-Math.PI / 2);
    parts.forEach(({ start, end, label }, i) => {
      c.fillStyle = ["#c5e68a", "#386353", "#ead598", "#6db0a0"][i % 4];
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
      c.textBaseline = "middle";
      c.fillStyle = i % 4 === 1 ? "white" : "#071c19";
      const size = Math.min(34, (end - start) * 213);
      if (size >= 9) {
        c.font = "bold " + size + "px sans-serif";
        c.fillText(label, 330, 0, 224);
      }
      c.restore();
    });
    c.beginPath();
    c.arc(0, 0, 48, 0, turn);
    c.fillStyle = "#071c19";
    c.fill();
    c.strokeStyle = "#f0ede5";
    c.lineWidth = 4;
    c.stroke();
    let angle = 0;
    function spin() {
      if (button.disabled) return;
      button.disabled = done.disabled = true;
      $("#winner").textContent = "…";
      const r = Math.random() * turn,
        winner = parts.find((q) => q.end > r) || parts.at(-1),
        start = angle,
        end = (Math.ceil(angle / turn) + 5) * turn - (winner.start + winner.end) / 2,
        t0 = g.now(),
        reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let last = null, lastClick = -Infinity;
      g.tick = (t) => {
        const k = Math.min(1, (t - t0) / (reduced ? 260 : 3400));
        if (reduced && k < 1) return;
        angle = start + (end - start) * (1 - (1 - k) ** 4);
        canvas.style.transform = "rotate(" + angle + "rad)";
        const pos = (turn - angle % turn) % turn;
        const segment = parts.find((q) => q.end > pos);
        if (segment !== last && t - lastClick >= 55) {
          tone(600, 0.04);
          lastClick = t;
        }
        last = segment;
        if (k === 1) {
          g.tick = null;
          g.rounds++;
          buzz();
          $("#winner").textContent = winner.label;
          button.disabled = done.disabled = false;
          angle %= turn;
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
                              p.score.toFixed(2).replace(".", ",") +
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
                          big(diff.toFixed(2).replace(".", ",") + " s afwijking") +
                            primary("Volgende", next),
                        ),
                      );
                  }),
              ),
            );
            let start = g.now();
            g.tick = (t) => {
              let v = (t - start) / 1000;
              $("#time").textContent = v >= 1 ? "•••" : v.toFixed(2).replace(".", ",");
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
    cat = g.category === "Willekeurig" ? promptFrom("battle", cats) : g.category,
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
            if (g.now() >= deadline) return out();
            fx("good");
            p.score++;
            sec = Math.max(2, sec - 1);
            alive.push(alive.shift());
            g.rounds++;
            play();
          }) +
          B("Fout", out) + "<small>Hierna · " + E(alive[1].name) + "</small>",
      ),
    );
    const deadline = g.timer(sec, out);
    function out() {
      fx("bad");
      alive.shift();
      g.rounds++;
      if (alive.length === 1)
        return g.finish(alive[0].name + " wint!\n" + board(a));
      g.show(() =>
        box(
          (g.now() >= deadline ? "<em>Tijd op</em>" : "") +
            big(p.name + " is af") +
            primary("Verder", play) +
            B("Categorie wisselen", () => {
              const next = promptFrom("battle", cats);
              cat = next === cat ? promptFrom("battle", cats) : next;
              play();
            }) + standing(a),
        ),
      );
    }
  }
  play();
}
function guess(g) {
  const players = shuffle(g.players),
    number = 1 + Math.floor(Math.random() * 99);
  let low = 1,
    high = 99,
    i = 0;
  function next(msg = "") {
    g.show(() =>
      box(
        "<small>Ronde " +
          (g.rounds + 1) +
          "</small><h2>" +
          E(players[i]) +
          "</h2>" +
          big(low + " – " + high) +
          '<p aria-live="polite">' +
          msg +
          "</p>" +
          I(
            "Je gok",
            "guess",
            "",
            "number",
            "inputmode=numeric enterkeyhint=done min=" + low + " max=" + high,
          ) +
          primary("Raad", submit),
      ),
    );
    enterToSubmit("#guess", submit);
  }
  function submit() {
    const n = num("guess");
    if (!/^\d+$/.test(val("guess")) || !Number.isInteger(n) || n < low || n > high)
      return toast("Kies een heel getal binnen het bereik.");
    if (n === number) {
      fx("good");
      g.rounds++;
      const win = players[i] + " wint · " + n;
      g.show(() =>
        box(
          big(win) +
            primary("Nieuwe ronde", () => guess(g)) +
            B("Klaar", () => g.finish(win)),
        ),
      );
      return;
    }
    i = (i + 1) % players.length;
    if (n < number) low = n + 1;
    else high = n - 1;
    next(n < number ? "Hoger" : "Lager");
  }
  next();
}
function minds(g) {
  const q = promptFrom("tele", [...tele, ...d.custom.tele]),
    teamKey = "Telepathy · " +
      [...g.players]
        .sort()
        .map((name) => name.replaceAll("\\", "\\\\").replaceAll("+", "\\+"))
        .join(" + ");
  function next() {
    const prompt = g.rounds ? "Verbind jullie vorige woorden" : E(q);
    g.show(() =>
      box(
        "<small>" +
          E(g.players.join(" · ")) +
          (g.named && d.records[teamKey]
            ? " · Teamrecord " + d.records[teamKey]
            : "") +
          "</small><h2>" +
          prompt +
          "</h2><p>Poging " +
          (g.rounds + 1) +
          "</p>" +
          primary("Start bedenktijd", () => {
            g.show(() =>
              box("<small>Bedenktijd</small><h2>" + prompt + "</h2>" + clock),
            );
            g.timer(g.seconds, () => count(3), false);
          }) +
          (!g.rounds ? B("Overslaan", () => minds(g)) : ""),
      ),
    );
  }
  function count(n) {
    if (n) {
      tone(730 - n * 80, 0.2);
      buzz();
      g.show(() => big(n));
      g.wait(1000, () => count(n - 1));
    } else {
      g.rounds++;
      tone(840, 0.2);
      g.show(() =>
        box(
          big("Nu!") +
            primary("Match", () => {
              fx("good");
              g.finish(
                "Match! · " + g.rounds + (g.rounds === 1 ? " poging" : " pogingen"),
                g.rounds,
                true,
                g.named ? { [teamKey]: g.rounds } : {},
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
    alive = [...a];
  const prompts = [...laugh, ...d.custom.laugh];
  function next() {
    const q = promptFrom("laugh", prompts);
    g.show(() =>
      box(
        "<h2>" +
          E(alive[0].name) +
          "</h2><p>" +
          E(q) +
          '</p><em id="challenge">' +
          [
            "Eén keer uitvoeren is genoeg.",
            "Blijf in je rol tot de tijd om is.",
            "Blijf in je rol. Verander halverwege van gezichtsuitdrukking.",
          ][g.level] +
          "</em>" +
          clock +
          primary("Wie lachte?", judge) +
          B("Overslaan", next),
      ),
    );
    const end = g.timer(g.seconds, judge);
    if (g.level === 2) {
      const timer = g.tick;
      g.tick = (t) => {
        if (t >= end - g.seconds * 500) {
          $("#challenge").textContent = "Wissel nu van gezichtsuitdrukking!";
          if (t < end) tone(450, 0.14);
          g.tick = timer;
        }
        timer(t);
      };
    }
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
                "Iedereen lachte. Trek een nieuwe opdracht om de beurt over te doen.",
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
          standing(a),
      ),
    );
  }
  next();
}
