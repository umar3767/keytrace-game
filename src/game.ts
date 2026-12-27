export const rows = ["йцукенгшщзхъ", "фывапролджэ", "ячсмитьбю"];
export type Key = { x: number; y: number; width: number; letter: string };
export const keys: Key[] = [];
function row(y: number, entries: (string | number)[]) {
  let left = -7.5;
  for (const k of entries) {
    const width = typeof k === "number" ? k : k === " " ? 6.25 : 1;
    keys.push({
      x: left + width / 2,
      y,
      width,
      letter: typeof k === "string" ? k : "",
    });
    left += width;
  }
}
row(1.5, [1.5, ...rows[0], 1.5]);
row(0.5, [1.75, ...rows[1], 2.25]);
row(-0.5, [2.25, ...rows[2], 1, 2.75]);
row(-1.5, [1.25, 1.25, 1.25, " ", 1.25, 1.25, 1.25, 1.25]);
export function sequence(answer: string) {
  return [...answer].map((c) => {
    const key = keys.find((k) => k.letter === c);
    if (!key) throw Error("Нет клавиши");
    return key;
  });
}
export const normalize = (s: string) =>
  s.trim().toLowerCase().replace(/\s+/gu, " ");
export const points = [100, 80, 60, 40, 20, 10];
export const intervals = [520, 650, 800, 1000, 1250, 1550];
export type State = {
  round: number;
  answer: string;
  phase: "ready" | "playing" | "guess" | "result";
  replay: number;
  score: number;
  earned: number;
};
export const initial: State = {
  round: 0,
  answer: "",
  phase: "ready",
  replay: 0,
  score: 0,
  earned: 0,
};
export type Action =
  | { type: "reset" }
  | { type: "start"; answer: string }
  | { type: "finish"; round: number; replay: number }
  | { type: "replay" }
  | { type: "guess"; value: string };
export function update(s: State, a: Action): State {
  switch (a.type) {
    case "reset":
      return s.phase === "result" ? initial : s;
    case "start":
      if (s.phase !== "ready" && s.phase !== "result") return s;
      return {
        ...initial,
        score: s.score,
        answer: a.answer,
        phase: "playing",
        round: s.round + 1,
      };
    case "finish":
      return s.phase === "playing" &&
        s.round === a.round &&
        s.replay === a.replay
        ? { ...s, phase: "guess" }
        : s;
    case "replay":
      return s.phase === "guess" && s.replay < 5
        ? { ...s, phase: "playing", replay: s.replay + 1 }
        : s;
    case "guess": {
      if (s.phase !== "guess" || !normalize(a.value)) return s;
      const earned = normalize(a.value) === s.answer ? points[s.replay] : 0;
      return { ...s, phase: "result", earned, score: s.score + earned };
    }
  }
}

export const bank = [
  "кот лес луна мост море поле рука рыба свет звук гора волна ветер робот город звезда туман камень ракета компас птица облако солнце лампа трава цветок книга радуга музыка машина картина огонь песок орбита планета молния бумага".split(
    " ",
  ),
  [
    "добрый день",
    "синий кит",
    "ночной лес",
    "первый снег",
    "белый шум",
    "сладкий сон",
    "мир вокруг",
    "яркий свет",
    "новый год",
    "летний дождь",
    "тихий дом",
    "свежий хлеб",
    "полная луна",
    "быстрый старт",
    "твой ход",
    "майский гром",
    "зимний сад",
    "звук волн",
    "чистый лист",
    "до завтра",
    "морской ветер",
    "чашка чая",
  ],
  [
    "кот на крыше",
    "дом у моря",
    "ночь за окном",
    "чай с лимоном",
    "путь к звезде",
    "кофе без сахара",
    "мы на связи",
    "свет в окне",
    "один за всех",
    "до новых встреч",
    "время пить чай",
    "в добрый путь",
    "шаг за шагом",
    "море и солнце",
    "тихо в лесу",
    "утро в горах",
    "ключ от дома",
    "пора в путь",
    "вода в реке",
  ],
];
export function draw(round: number, last: string) {
  const level = round < 3 ? 0 : round < 5 ? 1 : Math.floor(Math.random() * 3);
  const options = bank[level].filter((w) => w !== last);
  return options[Math.floor(Math.random() * options.length)];
}
