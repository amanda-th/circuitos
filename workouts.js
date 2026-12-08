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

// Nomes só descrevem o foco; tempo, nº de exercícios e nível aparecem na linha de informações.
// work = segundos por exercício | rest = pausa | rounds = voltas | roundRest = pausa entre voltas
// post = alongamento sugerido ao final | equip = o que usar em casa
const WORKOUTS = [
  // corpo todo
  { id: "c1", cat: "corpo", title: "full body", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 348, post: "p1",
    ex: ["squat","pushup","climbers","lunge","kneetuck","burpee"] },
  { id: "c2", cat: "corpo", title: "full body básico", level: "iniciante", work: 35, rest: 15, rounds: 3, roundRest: 30, hue: 179, post: "p1",
    ex: ["squat","kneepush","bridge","birddog","buttkick","superman"] },
  // superiores
  { id: "s1", cat: "superiores", title: "braços e costas", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 316, post: "p3",
    ex: ["pushup","closepush","superman","birddog","kneepush","climbers"] },
  { id: "s2", cat: "superiores", title: "ombros e core", level: "intermediário", work: 40, rest: 10, rounds: 4, roundRest: 30, hue: 200, post: "p3",
    ex: ["climbers","pushup","birddog","toereach","superman"] },
  { id: "s3", cat: "superiores", title: "tríceps e peito", level: "iniciante", work: 35, rest: 15, rounds: 3, roundRest: 30, hue: 285, post: "p3",
    ex: ["closepush","kneepush","pushup","climbers","birddog","superman"] },
  // inferiores
  { id: "i1", cat: "inferiores", title: "glúteos e pernas", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 348, post: "p2",
    ex: ["squat","bridge","donkey","lunge","singlebridge","jumpsquat"] },
  { id: "i2", cat: "inferiores", title: "glúteos", level: "iniciante", work: 35, rest: 15, rounds: 3, roundRest: 30, hue: 330, post: "p2",
    ex: ["bridge","donkey","squat","lunge","singlebridge","superman"] },
  { id: "i3", cat: "inferiores", title: "agachamentos", level: "intermediário", work: 40, rest: 10, rounds: 4, roundRest: 30, hue: 10, post: "p2", equip: "livro, cadeira e parede",
    ex: ["squat","squatbook","jumpsquat","wallsit","bulgarian"] },
  // cardio
  { id: "k1", cat: "cardio", title: "cardio intenso", level: "avançado", work: 45, rest: 10, rounds: 3, roundRest: 30, hue: 10, post: "p1",
    ex: ["highknees","buttkick","jumpsquat","climbers","kneetuck","burpee"] },
  { id: "k2", cat: "cardio", title: "cardio leve", level: "iniciante", work: 30, rest: 15, rounds: 3, roundRest: 30, hue: 160, post: "p1",
    ex: ["highknees","buttkick","squat","climbers"] },
  // abdominais
  { id: "a1", cat: "abs", title: "barriga e cintura", level: "iniciante", work: 30, rest: 10, rounds: 3, roundRest: 20, hue: 190, post: "p1",
    ex: ["crunch","legraise","flutter","toereach","birddog"] },
  { id: "a2", cat: "abs", title: "core", level: "intermediário", work: 40, rest: 10, rounds: 2, roundRest: 20, hue: 175, post: "p1",
    ex: ["crunch","flutter","toereach","legraise","superman","climbers"] },
  // glúteo + abs
  { id: "g1", cat: "gluabs", title: "glúteo + abs", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 30, hue: 316, post: "p2",
    ex: ["bridge","donkey","crunch","legraise","singlebridge","toereach"] },
  // improvisado (sem pesos nem elásticos)
  { id: "m1", cat: "improviso", title: "cadeira e livro", level: "intermediário", work: 40, rest: 10, rounds: 4, roundRest: 30, hue: 28, post: "p2", equip: "cadeira, livros e parede",
    ex: ["squatbook","bulgarian","wallsit","lunge","pushup"] },
  { id: "m2", cat: "improviso", title: "pernas na cadeira", level: "iniciante", work: 35, rest: 15, rounds: 3, roundRest: 30, hue: 40, post: "p2", equip: "cadeira, livro e parede",
    ex: ["bulgarian","lunge","singlebridge","wallsit","squatbook","bridge"] },
  // pós-treino (alongamentos)
  { id: "p1", cat: "pos", title: "alongamento geral", level: "relaxante", work: 35, rest: 5, rounds: 1, roundRest: 0, hue: 179, pos: true,
    ex: ["reach","chest","quad","hipflexor","hamstring","kneechest","cobra","childs"] },
  { id: "p2", cat: "pos", title: "alongamento de pernas", level: "relaxante", work: 40, rest: 5, rounds: 1, roundRest: 0, hue: 165, pos: true, equip: "parede",
    ex: ["calf","quad","hipflexor","hamstring","kneechest","childs"] },
  { id: "p3", cat: "pos", title: "alongamento de superiores", level: "relaxante", work: 35, rest: 5, rounds: 1, roundRest: 0, hue: 195, pos: true,
    ex: ["reach","chest","cobra","childs"] },
];

// desafio final de cada treino: prancha
const challengeSec = (w) => ({ "iniciante": 30, "intermediário": 45, "avançado": 60 }[w.level] || 30);

const totalSeconds = (w) => {
  const perRound = w.ex.length * w.work + (w.ex.length - 1) * w.rest;
  let t = 10 + w.rounds * perRound + (w.rounds - 1) * w.roundRest;
  if (!w.pos) t += 15 + challengeSec(w);
  return t;
};
