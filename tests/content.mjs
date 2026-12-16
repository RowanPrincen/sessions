import { bank, topics } from "../bank.js";
import { cats, laugh, tele, modes, rules } from "../content.js";
import assert from "node:assert/strict";
for (const [list, min] of [
  [cats, 100],
  [laugh, 250],
  [tele, 250],
  [bank.map((q) => q.q), 1000],
  [topics, 15],
]) {
  assert.equal(
    new Set(list.map((s) => s.trim().toLowerCase())).size,
    list.length,
  );
  assert.ok(list.length >= min);
  console.log(list.length, list[0]);
}
for (const { topic, q, a, why, choices } of bank) {
  assert.ok(
    topics.includes(topic) && q && a && why && !why.includes("undefined"),
  );
  assert.ok(choices.length >= 3 && !choices.includes(a));
  assert.ok(choices.every(Boolean));
}
for (const topic of topics) {
  const n = bank.filter((e) => e.topic === topic).length;
  assert.ok(n >= 50);
  console.log(topic, n);
}
assert.equal(modes.length, 17);
assert.equal(rules.length, 17);
console.log(
  "Startvarianten",
  modes.reduce((s, a) => s + (a.length || 1), 0),
);

assert.equal(bank.length, 1144);
for (const list of [tele, laugh]) assert.equal(list.length, 272);
assert.equal(cats.length, 120);
assert.equal(modes.reduce((n, variants) => n + (variants.length || 1), 0), 36);
for (const item of bank) {
  assert.equal(new Set(item.choices).size, item.choices.length);
  assert.ok(item.choices.every(c => c.trim() && c !== item.a));
  assert.ok(item.fact && !item.q.includes("@"));
}
assert.equal(new Set(bank.map(q => q.fact)).size, 603);
