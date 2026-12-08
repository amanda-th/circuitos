const CATEGORIES = [
  { id: "todos", name: "todos", icon: "grid" },
  { id: "corpo", name: "corpo todo", icon: "user" },
  { id: "superiores", name: "superiores", icon: "dumbbell" },
  { id: "inferiores", name: "inferiores", icon: "zap" },
  { id: "cardio", name: "cardio", icon: "heart" },
  { id: "abs", name: "abdominais", icon: "target" },
  { id: "gluabs", name: "glúteo e abs", icon: "star" },
  { id: "improviso", name: "improvisado", icon: "home" },
  { id: "pos", name: "pós-treino", icon: "moon" },
];

// work = segundos por exercício | rest = pausa | rounds = voltas | roundRest = pausa entre voltas
// post = id do alongamento sugerido ao final | equip = o que usar em casa
const WORKOUTS = [
  // corpo todo
  { id: "c1", cat: "corpo", title: "full body 15 min", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 348, post: "p1",
    ex: ["squat","pushup","climbers","lunge","kneetuck","burpee"] },
  { id: "c2", cat: "corpo", title: "full body · iniciante", level: "iniciante", work: 30, rest: 15, rounds: 2, roundRest: 30, hue: 179, post: "p1",
    ex: ["squat","kneepush","bridge","birddog","buttkick","superman"] },
  // superiores
  { id: "s1", cat: "superiores", title: "braços e costas · 15 min", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 316, post: "p3", equip: "cadeira",
    ex: ["pushup","dips","superman","birddog","kneepush","climbers"] },
  { id: "s2", cat: "superiores", title: "ombros e core", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 200, post: "p3",
    ex: ["climbers","pushup","birddog","deadbug","superman"] },
  { id: "s3", cat: "superiores", title: "tríceps e peito", level: "iniciante", work: 30, rest: 15, rounds: 3, roundRest: 30, hue: 285, post: "p3", equip: "cadeira",
    ex: ["dips","kneepush","pushup","birddog"] },
  // inferiores
  { id: "i1", cat: "inferiores", title: "glúteos e pernas · 15 min", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 348, post: "p2",
    ex: ["squat","bridge","donkey","lunge","singlebridge","jumpsquat"] },
  { id: "i2", cat: "inferiores", title: "glúteos · iniciante", level: "iniciante", work: 40, rest: 15, rounds: 3, roundRest: 30, hue: 330, post: "p2",
    ex: ["bridge","donkey","squat","lunge","singlebridge"] },
  { id: "i3", cat: "inferiores", title: "só agachamentos", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 10, post: "p2", equip: "livro, cadeira e parede",
    ex: ["squat","squatbook","jumpsquat","wallsit","bulgarian"] },
  // cardio
  { id: "k1", cat: "cardio", title: "cardio 15 min", level: "avançado", work: 45, rest: 10, rounds: 3, roundRest: 30, hue: 10, post: "p1",
    ex: ["highknees","buttkick","jumpsquat","climbers","kneetuck","burpee"] },
  { id: "k2", cat: "cardio", title: "cardio · iniciante", level: "iniciante", work: 30, rest: 15, rounds: 3, roundRest: 30, hue: 160, post: "p1",
    ex: ["highknees","buttkick","squat","climbers"] },
  // abdominais
  { id: "a1", cat: "abs", title: "barriga e cintura · iniciante", level: "iniciante", work: 30, rest: 10, rounds: 3, roundRest: 20, hue: 190, post: "p1",
    ex: ["crunch","legraise","flutter","deadbug","birddog"] },
  { id: "a2", cat: "abs", title: "core 10 min", level: "intermediário", work: 40, rest: 10, rounds: 2, roundRest: 20, hue: 175, post: "p1",
    ex: ["crunch","flutter","deadbug","legraise","superman","climbers"] },
  // glúteo + abs
  { id: "g1", cat: "gluabs", title: "glúteo + abs", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 316, post: "p2",
    ex: ["bridge","donkey","crunch","legraise","singlebridge","deadbug"] },
  // improvisado (sem pesos nem elásticos)
  { id: "m1", cat: "improviso", title: "treino com cadeira e livro", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 28, post: "p2", equip: "cadeira, livros e parede",
    ex: ["squatbook","bulgarian","dips","wallsit","pushup"] },
  { id: "m2", cat: "improviso", title: "pernas só com cadeira", level: "iniciante", work: 35, rest: 15, rounds: 3, roundRest: 30, hue: 40, post: "p2", equip: "cadeira",
    ex: ["bulgarian","lunge","singlebridge","wallsit"] },
  // pós-treino (alongamentos)
  { id: "p1", cat: "pos", title: "alongamento · corpo todo", level: "relaxante", work: 35, rest: 5, rounds: 1, roundRest: 0, hue: 179, pos: true,
    ex: ["reach","triceps","quad","hipflexor","hamstring","kneechest","cobra","childs"] },
  { id: "p2", cat: "pos", title: "alongamento · pernas e glúteos", level: "relaxante", work: 40, rest: 5, rounds: 1, roundRest: 0, hue: 165, pos: true, equip: "parede",
    ex: ["calf","quad","hipflexor","hamstring","kneechest","childs"] },
  { id: "p3", cat: "pos", title: "alongamento · superiores e costas", level: "relaxante", work: 35, rest: 5, rounds: 1, roundRest: 0, hue: 195, pos: true,
    ex: ["reach","triceps","cobra","childs"] },
];

// desafio final de cada treino: prancha
const challengeSec = (w) => ({ "iniciante": 30, "intermediário": 45, "avançado": 60 }[w.level] || 30);

const totalSeconds = (w) => {
  const perRound = w.ex.length * w.work + (w.ex.length - 1) * w.rest;
  let t = 10 + w.rounds * perRound + (w.rounds - 1) * w.roundRest;
  if (!w.pos) t += 15 + challengeSec(w);
  return t;
};
