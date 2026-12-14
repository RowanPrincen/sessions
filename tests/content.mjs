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
