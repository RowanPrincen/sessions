import {
  $,
  pick,
  range,
  btn as B,
  box,
  fx,
  tone,
  buzz,
} from "./core.js";
const random = (a, b) => a + Math.random() * (b - a),
  clamp = (n, a, b) => Math.max(a, Math.min(n, b)),
  dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y),
  average = (a) => Math.round(a.reduce((s, n) => s + n, 0) / a.length),
  lime = "#c5e68a",
  red = "#ff8278",
  gold = "#ffd579",
  blue = "#78dcf5",
  dark = "#071c19",
  reduced = matchMedia("(prefers-reduced-motion: reduce)"),
  primary = (e) => e.isPrimary && e.button === 0 && !document.hidden && !$("dialog");
export function arcade(g) {
  [reaction, snake, memory, redTiles, dodge, stack, aim][g.id - 10](g);
}
function reaction(g) {
  let results = [],
    sound = g.mode === "Sound Reaction",
    target = g.mode === "Random Target",
    fake = g.mode === "Fake Out";
  function next() {
    let go = 0,
      wait = random(1700, 4200),
      phase = 0;
    g.show(
      () =>
        "<h2>Poging " +
        (results.length + 1) +
        ' / 5</h2><div class="stage" id="react" style="height:min(50dvh,370px);display:grid;place-items:center;font-size:1.55rem;font-weight:650;background:#662e2b"><b>' +
        (sound ? "Luister…" : "Wacht…") +
        "</b></div>",
    );
    const el = $("#react"), start = g.now();
    // Een onderbroken poging opnieuw meten voorkomt een kunstmatig record.
    g.onResume = next;
    el.onpointerdown = (e) => {
      if (!primary(e)) return;
      e.preventDefault();
      if (go && target && !e.target.closest("#hit")) return;
      g.onResume = null;
      el.onpointerdown = null;
      if (!go) {
        g.tick = null;
        g.show(() =>
          box(
            "<h2>Te vroeg</h2><p>Deze poging telt niet mee.</p>" +
              B("Opnieuw", next, "primary"),
          ),
        );
        return;
      }
      let n = Math.max(1, Math.round(g.now() - go));
      results.push(n);
      g.rounds++;
      buzz();
      let mean = average(results),
        rank =
          mean < 220
            ? "Bliksem"
            : mean < 320
              ? "Snel"
              : mean < 450
                ? "Vlot"
                : "Rustig";
      if (results.length === 5)
        return g.finish(
          mean + " ms gemiddeld · " + rank + "\n" + results.join(" / ") + " ms",
          mean,
          true,
        );
      g.show(() =>
        box(
          '<div class="big">' +
            n +
            " ms</div><p>Gemiddeld " +
            mean +
            " ms · " +
            rank +
            "</p>" +
            B("Volgende", next, "primary"),
        ),
      );
    };
    g.tick = (t) => {
      let age = t - start;
      if (fake && phase === 0 && age > wait * 0.45) {
        phase = 1;
        el.style.background = "#965317";
        el.textContent = "Nog niet!";
      }
      if (fake && phase === 1 && age > wait * 0.68) {
        phase = 2;
        el.style.background = "#662e2b";
        el.textContent = "Wacht…";
      }
      if (age >= wait) {
        g.tick = null;
        if (sound) tone(880, 0.26, false, true);
        else if (target) {
          // Positie blijft ook na rotatie binnen de rand van het vlak.
          el.innerHTML =
            '<div id="hit" style="position:absolute;background:' + lime +
            ';width:65px;height:65px;border-radius:50%;transform:translate(-50%,-50%);' +
            'left:clamp(34px,' + random(8, 92) + '%,100% - 34px);' +
            'top:clamp(34px,' + random(8, 92) + '%,100% - 34px)"></div>';
        } else {
          el.style.background = "#287744";
          el.textContent = "Tik!";
        }
        go = g.now();
      }
    };
  }
  next();
}
function memory(g) {
  let seq = [],
    lives = 3,
    streak = 0,
    score = 0,
    colors = [lime, red, gold, blue],
    symbols = ["◆", "●", "▲", "★"];
  function play(extend = true) {
    if (extend) seq.push(pick(range(4)));
    let index = 0,
      showing = true,
      duration = Math.max(270, 850 - g.level * 130 - seq.length * 24);
    g.show(() =>
      box(
        "<p>♥ " +
          lives +
          " · " +
          score +
          " pt · reeks " +
          streak +
          '</p><h2 id="prompt">Kijk goed</h2><div class="pad stage">' +
          symbols
            .map((t, i) =>
              B(
                t,
                () => tap(i),
                "",
                'disabled style="color:' + colors[i] + '"',
              ),
            )
            .join("") +
          "</div>",
      ),
    );
    const buttons = [...document.querySelectorAll(".pad button")];
    buttons.forEach((b, i) => {
      b.setAttribute("aria-label", ["Ruit", "Cirkel", "Driehoek", "Ster"][i]);
    });
    function light(n) {
      buttons.forEach((b, i) => {
        b.style.background = i === n ? colors[i] : "#142c22";
        b.style.color = i === n ? dark : colors[i];
        b.style.opacity = 1;
        b.setAttribute("aria-pressed", i === n);
      });
      if (n >= 0) tone([330, 392, 494, 660][n], 0.17);
    }
    function step() {
      if (index === seq.length) {
        index = 0;
        showing = false;
        buttons.forEach((b) => (b.disabled = false));
        $("#prompt").textContent = "Jouw beurt";
        return;
      }
      light(seq[index++]);
      g.wait(duration * 0.68, () => {
        light(-1);
        g.wait(duration * 0.32, step);
      });
    }
    function tap(i) {
      if (showing) return;
      light(i);
      g.wait(150, () => light(-1));
      if (i !== seq[index++]) {
        streak = 0;
        lives--;
        fx("bad");
        if (!lives)
          return g.finish(score + " punten · lengte " + seq.length, score);
        g.show(() =>
          box(
            "<h2>Verkeerd vakje</h2><p>♥ " +
              lives +
              "</p>" +
              B("Reeks herhalen", () => play(false), "primary"),
          ),
        );
      } else if (index === seq.length) {
        showing = true;
        buttons.forEach((b) => (b.disabled = true));
        $("#prompt").textContent = "Goed!";
        streak++;
        score += streak;
        g.rounds++;
        buzz();
        g.wait(350, () => play());
      }
    }
    g.wait(490, step);
  }
  play();
}
function field(g) {
  g.show(
    () =>
      '<div class="line" style="font-variant-numeric:tabular-nums"><strong id="hud"></strong><em id="time"></em></div><canvas class="stage" width="800" height="800"></canvas><small id="hint"></small>',
  );
  let canvas = $("canvas"),
    ctx = canvas.getContext("2d"),
    hud = $("#hud"),
    clock = $("#time"),
    hint = $("#hint");
  canvas.setAttribute("aria-label", g.name + " · " + g.mode);
  ctx.scale(2, 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  function rect(x, y, w, h, c, r = 5) {
    ctx.fillStyle = c;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
    ctx.fill();
  }
  function circle(x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function text(t, x, y, size, c = dark) {
    ctx.fillStyle = c;
    ctx.font = "bold " + size + "px sans-serif";
    ctx.fillText(t, x, y);
  }
  function point(e) {
    let r = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * 400) / r.width,
      y: ((e.clientY - r.top) * 400) / r.height,
    };
  }
  let start = g.now(),
    last = start,
    count = -1;
  const elapsed = () => (g.now() - start) / 1000;
  function run(update) {
    start = last = g.now();
    g.tick = (t) => {
      const delta = clamp(t - last, 0, 60);
      last = t;
      ctx.clearRect(0, 0, 400, 400);
      update((t - start) / 1000, delta / 1000);
    };
    // Toon de eerste geldige spelsituatie voordat de speler kan tikken.
    g.tick(start);
  }
  function status(s, t = "", tip = "") {
    if (hud.textContent !== s) hud.textContent = s;
    if (clock.textContent !== t) clock.textContent = t;
    if (hint.textContent !== tip) hint.textContent = tip;
  }
  function timeout(t) {
    let n = Math.ceil(g.length - t);
    if (n !== count && n > 0 && n <= 3) {
      buzz();
      tone(650);
    }
    count = n;
    return n;
  }
  return { canvas, ctx, point, rect, circle, text, run, status, timeout, elapsed };
}
function snake(g) {
  let { canvas, ctx, rect, circle, text, run, status } = field(g),
    n = g.size,
    u = 400 / n,
    c = Math.floor(n / 2),
    body = [c * n + c, c * n + c - 1, c * n + c - 2],
    dir = 1,
    queue = [],
    stones = [],
    score = 0,
    slow = 0,
    last = 0,
    origin,
    star = -1;
  const adjacent = (i) => [
    i - n, i + n,
    ...(i % n ? [i - 1] : []),
    ...(i % n < n - 1 ? [i + 1] : []),
  ].filter((j) => j >= 0 && j < n * n);
  function free(except = -1) {
    const taken = new Set([...body, ...stones, star, except]);
    return pick(range(n * n).filter((i) => !taken.has(i)));
  }
  if (g.mode === "Obstacle") {
    // De middelste rij blijft vrij. Een steen mag geen vakken afsluiten.
    const options = range(n * n).filter((i) => Math.floor(i / n) !== c);
    while (stones.length < n && options.length) {
      const i = options.splice(Math.floor(Math.random() * options.length), 1)[0];
      const seen = new Set([body[0]]);
      for (const p of seen) {
        for (const j of adjacent(p))
          if (j !== i && !stones.includes(j)) seen.add(j);
      }
      if (seen.size === n * n - stones.length - 1) stones.push(i);
    }
  }
  let food = free();
  let started = false;
  canvas.onpointerdown = (e) => {
    if (!primary(e) || origin) return;
    canvas.setPointerCapture(e.pointerId);
    origin = { id: e.pointerId, x: e.clientX, y: e.clientY };
  };
  canvas.onpointermove = (e) => {
    if (!origin || origin.id !== e.pointerId) return;
    const dx = e.clientX - origin.x, dy = e.clientY - origin.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 13) return;
    const next = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : Math.sign(dy) * n;
    if (Math.abs(next) !== Math.abs(queue.at(-1) || dir) && queue.length < 2)
      queue.push(next);
    if (!started && next !== -dir) {
      started = true;
      g.beginPlay?.();
      run(paint);
    }
    origin.x = e.clientX;
    origin.y = e.clientY;
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (origin?.id === e.pointerId) origin = null;
  };
  g.onPause = () => { origin = null; };
  const x = (i) => ((i % n) + 0.5) * u,
    y = (i) => (Math.floor(i / n) + 0.5) * u;
  // De stippen en stenen veranderen niet tijdens een ronde.
  const background = document.createElement("canvas");
  background.width = background.height = canvas.width;
  for (let i = 0; i < n * n; i++) circle(x(i), y(i), 1.2, "#204335");
  stones.forEach((i) => {
    rect(x(i) - u * .42, y(i) - u * .42, u * .84, u * .84, "#8e7667");
    rect(x(i) - u * .31, y(i) - u * .35, u * .62, u * .13, "#c8ae97");
  });
  background.getContext("2d").drawImage(canvas, 0, 0);
  paint(0);
  function paint(t) {
    let step =
      Math.max(0.083, 0.225 - (g.mode === "Speed" ? score * 0.009 : 0)) *
      (slow > t ? 1.65 : 1);
    if (t - last >= step) {
      last = t;
      dir = queue.shift() || dir;
      let head = body[0] + dir;
      if (
        head < 0 ||
        head >= n * n ||
        Math.abs(x(head) - x(body[0])) > 1.5 * u ||
        stones.includes(head) ||
        body.slice(0, -1).includes(head)
      )
        return g.finish(score + " punten", score);
      body.unshift(head);
      if (head === food) {
        g.rounds++;
        score++;
        tone(700, 0.12);
        buzz(16);
        food = free();
        if (food == null && star !== -1) {
          food = star;
          star = -1;
        }
        if (food == null) return g.finish(score + " punten · veld vol!", score);
        if (score % 3 === 0 && star === -1) star = free(food) ?? -1;
      } else {
        body.pop();
        if (head === star) {
          slow = t + 5;
          star = -1;
          fx("good");
        }
      }
    }
    ctx.drawImage(background, 0, 0, 400, 400);
    body.forEach((p, j) => {
      let ahead = body[j - 1] ?? p,
        k = j && !reduced.matches ? Math.min(1, (t - last) / step) * 0.36 : 0;
      rect(
        x(p) + (x(ahead) - x(p)) * k - u * 0.45,
        y(p) + (y(ahead) - y(p)) * k - u * 0.45,
        u * 0.9,
        u * 0.9,
        j ? g.skin : "#f0ede5",
        u * 0.26,
      );
    });
    for (const side of [-1, 1]) {
      const dx = Math.abs(dir) === 1 ? dir * .18 : side * .17;
      const dy = Math.abs(dir) === n ? Math.sign(dir) * .18 : side * .17;
      circle(x(body[0]) + u * dx, y(body[0]) + u * dy, u * .075, dark);
    }
    ctx.save();
    ctx.translate(x(food), y(food));
    ctx.rotate(-0.8);
    rect(-u * 0.47, -u * 0.14, u * 0.94, u * 0.28, "#fff6dd", 2);
    rect(-u * 0.47, -u * 0.14, u * 0.26, u * 0.28, "#cf9861", 1);
    rect(u * 0.37, -u * 0.14, u * 0.12, u * 0.28, red, 1);
    ctx.restore();
    if (star >= 0) text("★", x(star), y(star), u, blue);
    status(
      score + " pt",
      slow > t ? "Vertraagd" : "",
      started ? "Swipe om te draaien" : "Swipe op het veld om te starten",
    );
  }
}
function redTiles(g) {
  let { canvas, point, rect, text, run, status, timeout, elapsed } = field(g),
    a = [],
    side = 0,
    lives = 3,
    score = 0,
    combo = 0,
    shield = false,
    deadline = 3,
    slow = 0,
    phase = 0,
    t = 0,
    hits = 0,
    speed = g.mode === "Speed",
    surv = g.mode === "Survival",
    timed = g.mode === "Time Attack";
  function layout() {
    side = Math.min(6, 3 + Math.floor(hits / 6));
    a = range(side * side).map(() => ({ kind: 0 }));
    pick(a).kind = hits % 5 === 4 ? 2 : 1;
  }
  function end() {
    g.finish(score + " punten · " + hits + " treffers", score);
  }
  function miss() {
    if (shield) shield = false;
    else lives--;
    combo = 0;
    fx("bad");
    buzz();
    deadline = t + 2.6;
    if (!lives) end();
  }
  layout();
  canvas.onpointerdown = (e) => {
    if (!primary(e) || !lives) return;
    t = elapsed();
    if (timed && t >= g.length) return end();
    if (surv && t >= deadline) return miss();
    let p = point(e),
      b = a.find((q) => Math.abs(p.x - q.x) < q.r && Math.abs(p.y - q.y) < q.r);
    if (!b) return;
    if (!b.kind) return miss();
    if (b.kind === 2) {
      shield = true;
      slow = t + 3;
    }
    buzz(16);
    hits++;
    g.rounds++;
    combo++;
    score += (b.kind === 2 ? 5 : 1) * Math.min(5, 1 + Math.floor(combo / 5));
    tone(490 + (combo % 10) * 40);
    deadline = t + Math.max(0.85, 2.7 - hits * 0.04) + (slow > t ? .4 : 0);
    layout();
  };
  run((time, dt) => {
    t = time;
    if (timed && timeout(t) <= 0) return end();
    if (surv && t >= deadline) {
      miss();
      if (!lives) return;
    }
    const w = 400 / side;
    // Behoud de fase als snelheid of vertraging verandert.
    phase += dt * (speed ? Math.min(7, 4 + hits * .07) : 1.6) * (slow > t ? .5 : 1);
    const amplitude = reduced.matches ? 0 : .116 * w;
    a.forEach((b, i) => {
      b.x = ((i % side) + 0.5) * w + Math.cos(phase + i) * amplitude;
      b.y = (Math.floor(i / side) + 0.5) * w + Math.sin(phase + i) * amplitude;
      b.r = w * 0.35;
      rect(
        b.x - b.r,
        b.y - b.r,
        2 * b.r,
        2 * b.r,
        [red, lime, gold][b.kind],
        12,
      );
      text(["×", "✓", "★"][b.kind], b.x, b.y, b.r);
    });
    status(
      "♥ " + lives + " · " + score + " pt",
      timed
        ? Math.ceil(g.length - t) + " s"
        : surv
          ? (deadline - t).toFixed(1) + " s"
          : "Reeks " + combo,
      [shield && "Schild actief", slow > t && "Vertraagd"].filter(Boolean).join(" · ") || "Tik ✓ of ★",
    );
  });
}
function dodge(g) {
  let { canvas, point, circle, rect, text, run, status } = field(g),
    p = { x: 200, y: 315 },
    a = [],
    lives = 3,
    inv = 0,
    slow = 0,
    shield = false,
    spawn = 1,
    nextPower = 6,
    drag = null,
    mode = g.mode;
  canvas.onpointerdown = (e) => {
    if (!primary(e) || drag !== null) return;
    drag = e.pointerId;
    canvas.setPointerCapture(e.pointerId);
    move(e);
  };
  canvas.onpointermove = move;
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = (e) => {
    if (drag === e.pointerId) drag = null;
  };
  g.onPause = () => { drag = null; };
  function move(e) {
    if (drag !== e.pointerId) return;
    let v = point(e);
    p.x = clamp(v.x, 11, 389);
    p.y = clamp(v.y, 11, 389);
  }
  let previousGap;
  function wall(y, vy, gap = 105) {
    // De doorgang van opeenvolgende muren moet bereikbaar blijven.
    const x = previousGap == null ? random(35, 365 - gap) :
      clamp(previousGap + random(-86, 86), 35, 365 - gap);
    previousGap = x;
    a.push(
      { x: 0, y, w: x, h: 15, vx: 0, vy },
      { x: x + gap, y, w: 400 - x - gap, h: 15, vx: 0, vy },
    );
  }
  run((t, dt) => {
    let wave = 1 + Math.floor(t / 10),
      boss = mode === "Wave" && wave % 3 === 0,
      v =
        mode === "Speed"
          ? Math.min(345, 124 + t * 7)
          : Math.min(215, 105 + t * 2);
    if (t >= spawn) {
      spawn = t + (boss ? 0.95 : mode === "Speed" ? 0.55 : 0.85);
      if (boss) wall(-20, v, 85);
      else if (!a.some(b => b.laser) && Math.random() < 0.17) wall(-20, v);
      else if (!a.some(b => b.laser || b.h === 15) && Math.random() < 0.17)
        a.push({
          laser: true,
          x: random(24, 376),
          y: 0,
          w: 14,
          h: 400,
          vx: 0,
          vy: 0,
          hot: t + 1.4,
        });
      else {
        let dir = mode === "Chaos" ? pick(range(4)) : 0,
          r = random(15, 370);
        a.push({
          x: [r, -30, 410, r][dir],
          y: [-30, r, r, 410][dir],
          vx: [0, v, -v, 0][dir],
          vy: [v, 0, 0, -v][dir],
          w: 28,
          h: 28,
          ball: Math.random() < 0.5,
        });
      }
    }
    if (t >= nextPower) {
      nextPower = t + 7;
      a.push({
        x: random(10, 360),
        y: -28,
        w: 26,
        h: 26,
        vy: 100,
        vx: 0,
        power: pick([1, 2]),
      });
    }
    a = a.filter((b) => {
      let k = dt * (slow > t ? 0.48 : 1);
      b.x += b.vx * k;
      b.y += b.vy * k;
      if (
        (b.hot && t > b.hot + 0.38) ||
        b.y > 440 ||
        b.y < -45 ||
        b.x > 440 ||
        b.x < -45
      )
        return false;
      if (b.hot && t < b.hot) {
        for (let j = 0; j < 400; j += 20) rect(b.x + 5, j, 4, 10, gold);
        return true;
      }
      if (b.power) {
        // Een bonus mag een gevaar eronder niet aan het zicht onttrekken.
        if (a.some((hazard) => !hazard.power &&
          b.x + b.w > hazard.x && b.x < hazard.x + hazard.w &&
          b.y + b.h > hazard.y && b.y < hazard.y + hazard.h)) return false;
        circle(b.x + 13, b.y + 13, 13, b.power === 1 ? blue : gold);
        text(b.power === 1 ? "◆" : "Ⅱ", b.x + 13, b.y + 13, 14);
      } else if (b.ball) circle(b.x + 14, b.y + 14, 14, red);
      else rect(b.x, b.y, b.w, b.h, b.hot ? gold : red);
      let hit = b.ball || b.power
        ? dist(p, { x: b.x + b.w / 2, y: b.y + b.h / 2 }) < 11 + b.w / 2
        : Math.hypot(
            p.x - clamp(p.x, b.x, b.x + b.w),
            p.y - clamp(p.y, b.y, b.y + b.h),
          ) < 11;
      if (hit) {
        if (b.power) {
          if (b.power === 1) shield = true;
          else slow = t + 4;
          fx("good");
          return false;
        }
        if (t >= inv) {
          if (shield) shield = false;
          else lives--;
          inv = t + 1.55;
          buzz();
          fx("bad");
        }
      }
      return true;
    });
    let score = Math.floor(t);
    g.rounds = wave;
    if (!lives)
      return g.finish(score + " punten · " + wave + " golf/golven", score);
    circle(
      p.x,
      p.y,
      shield || inv > t ? 17 : 11,
      shield ? blue : inv > t ? "#fff" : g.skin,
    );
    circle(p.x, p.y, 10, g.skin);
    status(
      "♥ " + lives + " · " + score + " pt",
      boss ? "Baas " + wave : "Golf " + wave,
      [shield && "Schild", slow > t && "Vertraagd", inv > t && "Veilig"]
        .filter(Boolean).join(" · ") || "Sleep de bal",
    );
  });
}

function stack(g) {
  let { canvas, ctx, rect, run, status, timeout, elapsed } = field(g),
    blocks = [{ x: 100, w: 180 }],
    x = 0,
    t = 0,
    dir = 1,
    score = 0,
    combo = 0,
    slow = 0,
    fall = [],
    camera = 0;
  function end() {
    g.finish(score + (score === 1 ? " punt · " : " punten · ") +
      g.rounds + (g.rounds === 1 ? " blok" : " blokken"), score);
  }
  function block(x, y, w, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 21, y - 12);
    ctx.lineTo(x + w + 21, y - 12);
    ctx.lineTo(x + w, y);
    ctx.fill();
    rect(x, y, w, 16, color, 1);
    rect(x, y, w, 16, "#0003", 1);
    ctx.beginPath();
    ctx.moveTo(x + w, y);
    ctx.lineTo(x + w + 21, y - 12);
    ctx.lineTo(x + w + 21, y + 4);
    ctx.lineTo(x + w, y + 16);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = "#0006";
    ctx.fill();
  }
  canvas.onpointerdown = (e) => {
    if (!primary(e)) return;
    t = elapsed();
    if (t >= g.length) return end();
    let b = blocks.at(-1),
      delta = x - b.x,
      w = b.w - Math.abs(delta),
      left = Math.max(x, b.x);
    if (w <= 0) return end();
    if (Math.abs(delta) <= 6) {
      combo++;
      score += 3;
      w = b.w;
      left = b.x;
      if (combo % 3 === 0) {
        w = Math.min(180, w + 25);
        left = clamp(left - 12, 0, 379 - w);
      }
      fx("good");
    } else {
      combo = 0;
      score++;
      tone(380, 0.1);
      if (!reduced.matches) fall.push({
        x: delta < 0 ? x : b.x + b.w,
        y: 345 - blocks.length * 17 + camera,
        w: Math.abs(delta),
        speed: 0,
      });
    }
    if (blocks.length % 5 === 0) slow = t + 3;
    blocks.push({ x: left, w });
    g.rounds++;
    dir *= -1;
    x = dir > 0 ? 0 : 379 - w;
  };
  run((time, dt) => {
    t = time;
    if (timeout(t) <= 0) return end();
    let b = blocks.at(-1);
    x +=
      dir * dt * Math.min(370, 140 + blocks.length * 6) * (slow > t ? 0.5 : 1);
    if (x < 0 || x > 379 - b.w) {
      dir *= -1;
      x = clamp(x, 0, 379 - b.w);
    }
    const target = Math.max(0, blocks.length - 9) * 17;
    camera += (target - camera) * (reduced.matches ? 1 : Math.min(1, dt * 9));
    let grad = ctx.createLinearGradient(0, 0, 0, 400);
    grad.addColorStop(
      0,
      "hsl(" + ((155 + blocks.length * 5) % 360) + " 42% 23%)",
    );
    grad.addColorStop(1, dark);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 400, 400);
    for (let i = Math.max(0, blocks.length - 15); i < blocks.length; i++) {
      const y = 345 - i * 17 + camera, v = blocks[i];
      if (y >= 420) continue;
      block(v.x, y, v.w, i % 2 ? g.skin : "#84ab89");
    }
    block(
      x,
      345 - blocks.length * 17 + camera,
      b.w,
      blocks.length % 5 === 0 ? blue : g.skin,
    );
    fall = fall.filter((f) => {
      f.speed += dt * 880;
      f.y += f.speed * dt;
      block(f.x, f.y, f.w, g.skin);
      return f.y < 415;
    });
    status(
      score + " pt · " + combo + " perfect",
      Math.ceil(g.length - t) + " s",
      slow > t ? "Vertraagd" : "Tik om te plaatsen",
    );
  });
}
function aim(g) {
  let { canvas, ctx, point, circle, text, run, status, timeout, elapsed } = field(g),
    mode = g.mode,
    surv = mode === "Survival",
    timed = mode === "Time Attack",
    totalMs = 0,
    hits = 0,
    a = [],
    score = 0,
    lives = 3,
    t = 0,
    combo = 0,
    power = 0;
  function spawn() {
    let p,
      r = mode === "Precision" ? 13 : random(19, 31),
      tries = 0;
    do {
      p = { x: random(48, 352), y: random(48, 352) };
    } while (a.some((b) => dist(p, b) < 88) && ++tries < 24);
    if (tries === 24) {
      // Minstens twee van de vier hoeken blijven vrij bij drie doelen.
      p = [{x:48,y:48},{x:352,y:48},{x:48,y:352},{x:352,y:352}]
        .find((candidate) => a.every((b) => dist(candidate, b) >= 88));
    }
    a.push({
      ...p,
      r,
      born: g.now(),
      until: g.now() + Math.max(700, 3300 - hits * 50),
      gold: Math.random() < 0.14,
      vx: pick([-1, 1]) * random(65, 110),
      vy: pick([-1, 1]) * random(65, 110),
    });
  }
  function end() {
    g.finish(
      score +
        " punten · " +
        hits +
        " treffers" +
        (hits ? "\nGemiddeld " + Math.round(totalMs / hits) + " ms" : ""),
      score,
    );
  }
  function miss() {
    combo = 0;
    if (surv) lives--;
    fx("bad");
    if (!lives) end();
  }
  const expired = (q) => surv && g.now() >= q.until;
  range(g.multi ? 3 : 1).forEach(spawn);
  canvas.onpointerdown = (e) => {
    if (!primary(e) || !lives) return;
    t = elapsed();
    if (timed && t >= g.length) return end();
    let p = point(e),
      index = a.findIndex((q) => dist(p, q) <= q.r * (power > t ? 1.38 : 1));
    if (index === -1) return miss();
    if (expired(a[index])) return;
    let hit = a.splice(index, 1)[0];
    totalMs += Math.max(1, g.now() - hit.born);
    hits++;
    g.rounds++;
    combo++;
    if (hit.gold) {
      power = t + 4;
      for (const q of a) {
        const radius = q.r * 1.38;
        q.x = clamp(q.x, radius, 400 - radius);
        q.y = clamp(q.y, radius, 400 - radius);
      }
    }
    score += (hit.gold ? 4 : 1) * Math.min(5, 1 + Math.floor(combo / 5));
    tone(490 + (combo % 10) * 35);
    buzz(12);
    if (!surv && !timed && hits === 20) return end();
    spawn();
  };
  run((time, dt) => {
    t = time;
    if (timed && timeout(t) <= 0) return end();
    for (let p of [...a]) {
      const r = p.r * (power > t ? 1.38 : 1);
      if (expired(p)) {
        a.splice(a.indexOf(p), 1);
        miss();
        if (!lives) return;
        spawn();
        continue;
      }
      if (["Moving Targets", "Speed"].includes(mode)) {
        const v = (mode === "Speed" ? 0.5 + hits * 0.105 : 1) * (power > t ? .6 : 1);
        const oldX = p.x, oldY = p.y;
        p.x += p.vx * v * dt;
        p.y += p.vy * v * dt;
        if (p.x < r || p.x > 400 - r) p.vx *= -1;
        if (p.y < r || p.y > 400 - r) p.vy *= -1;
        p.x = clamp(p.x, r, 400 - r);
        p.y = clamp(p.y, r, 400 - r);
        if (a.some(q => q !== p && dist(p, q) < (q.r + p.r) * 1.38)) {
          p.x = oldX;
          p.y = oldY;
          p.vx *= -1;
          p.vy *= -1;
        }
      }
      let c = p.gold ? gold : g.skin;
      if (surv) {
        const left = clamp((p.until - g.now()) / (p.until - p.born), 0, 1);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 4, -Math.PI / 2, -Math.PI / 2 + left * 2 * Math.PI);
        ctx.strokeStyle = left < .25 ? red : "#ceded4";
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      circle(p.x, p.y, r, c);
      circle(p.x, p.y, r * 0.73, dark);
      circle(p.x, p.y, r * 0.45, c);
      if (p.gold) text("★", p.x, p.y, r * 0.8);
    }
    status(
      score + " pt · reeks " + combo,
      timed
        ? Math.ceil(g.length - t) + " s"
        : surv
          ? "♥ " + lives
          : hits + " / 20",
      power > t
        ? (["Moving Targets", "Speed"].includes(mode) ? "Vergroot en vertraagd" : "Vergrote doelen")
        : hits
          ? "Gemiddeld " + Math.round(totalMs / hits) + " ms"
          : "Tik op een doel",
    );
  });
}
