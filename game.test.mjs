import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  update,
  sequence,
  normalize,
  intervals,
  keys,
} from "./src/game.ts";

test("staggered Russian layout and space", () => {
  const map = new Map(keys.map((k) => [k.letter, k]));
  for (const [char, x, y] of [
    ["й", -5.5, 1.5],
    ["ъ", 5.5, 1.5],
    ["ф", -5.25, 0.5],
    ["э", 4.75, 0.5],
    ["я", -4.75, -0.5],
    ["ю", 3.25, -0.5],
    [" ", -0.625, -1.5],
  ]) {
    assert.equal(map.get(char).x, x);
    assert.equal(map.get(char).y, y);
  }
  const phrase = "тихий дом";
  assert.equal(
    sequence(phrase)
      .map((k) => k.letter)
      .join(""),
    phrase,
  );
  assert.throws(() => sequence("!"));
});
test("case and whitespace", () =>
  assert.equal(normalize("  Тихий \t ДОМ  "), "тихий дом"));
for (const [replay, points] of [100, 80, 60, 40, 20, 10].entries()) {
  test("score after " + replay + " replays", () => {
    let s = update(initial, { type: "start", answer: "тихий дом" });
    for (let i = 0; i <= replay; i++) {
      assert.equal(s.phase, "playing");
      assert.equal(s.answer, "тихий дом");
      assert.equal(s.replay, i);
      if (i > 0) assert.ok(intervals[i] > intervals[i - 1]);
      assert.equal(update(s, { type: "replay" }), s);
      assert.equal(update(s, { type: "finish", round: 1, replay: i - 1 }), s);
      s = update(s, { type: "finish", round: 1, replay: i });
      if (i < replay) s = update(s, { type: "replay" });
    }
    if (replay === 5) assert.equal(update(s, { type: "replay" }), s);
    assert.equal(update(s, { type: "guess", value: "дом" }).earned, 0);
    assert.equal(update(s, { type: "guess", value: "    " }), s);
    const action = { type: "guess", value: " Тихий   Дом " };
    s = update(s, action);
    assert.equal(s.score, points);
    assert.equal(update(s, action), s);
    const next = update(s, { type: "start", answer: "мир" });
    assert.equal(next.score, points);
    assert.equal(next.round, 2);
    assert.equal(update(next, { type: "finish", round: 1, replay: 0 }), next);
  });
}

import { bank } from "./src/game.ts";
test("every phrase maps to distinct physical key locations and back", () => {
  const layout = ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбю"];
  for (const [index, level] of bank.entries())
    for (const phrase of level) {
      assert.equal(phrase.split(" ").length, index + 1);
      const decoded = sequence(phrase)
        .map(({ x, y }) =>
          y === -1.5 ? " " : layout[1.5 - y][x + [5.5, 5.25, 4.75][1.5 - y]],
        )
        .join("");
      assert.equal(decoded, phrase);
    }
});
test("a finished round can be reset; stale events cannot alter it", () => {
  const start = update(initial, { type: "start", answer: "кот" });
  assert.equal(update(start, { type: "reset" }), start);
  const guess = update(start, { type: "finish", round: 1, replay: 0 });
  const result = update(guess, { type: "guess", value: "кот" });
  assert.equal(update(result, { type: "reset" }), initial);
  assert.equal(update(result, { type: "replay" }), result);
  assert.equal(update(result, { type: "finish", round: 1, replay: 0 }), result);
});
