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
  { id: "c1", cat: "corpo", title: "full body", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 10, hue: 348, post: "p1",
    ex: ["squat","pushup","climbers","lunge_r","lunge_l","kneetuck","burpee"] },
  { id: "c2", cat: "corpo", title: "full body básico", level: "iniciante", work: 35, rest: 10, rounds: 3, roundRest: 10, hue: 179, post: "p1",
    ex: ["squat","kneepush","bridge","birddog","buttkick","superman"] },
  // superiores
  { id: "s1", cat: "superiores", title: "braços e costas", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 10, hue: 316, post: "p3",
    ex: ["pushup","closepush","superman","birddog","kneepush","climbers"] },
  { id: "s2", cat: "superiores", title: "ombros e core", level: "intermediário", work: 40, rest: 10, rounds: 4, roundRest: 10, hue: 200, post: "p3",
    ex: ["climbers","pushup","birddog","toereach","superman"] },
  { id: "s3", cat: "superiores", title: "tríceps e peito", level: "iniciante", work: 35, rest: 10, rounds: 3, roundRest: 10, hue: 285, post: "p3",
    ex: ["closepush","kneepush","pushup","climbers","birddog","superman"] },
  // inferiores
  { id: "i1", cat: "inferiores", title: "glúteos e pernas", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 10, hue: 348, post: "p2",
    ex: ["squat","bridge","donkey_r","donkey_l","lunge_r","lunge_l","singlebridge_r","singlebridge_l","jumpsquat"] },
  { id: "i2", cat: "inferiores", title: "glúteos", level: "iniciante", work: 35, rest: 10, rounds: 3, roundRest: 10, hue: 330, post: "p2",
    ex: ["bridge","donkey_r","donkey_l","squat","lunge_r","lunge_l","singlebridge_r","singlebridge_l","superman"] },
  { id: "i3", cat: "inferiores", title: "agachamentos", level: "intermediário", work: 40, rest: 10, rounds: 4, roundRest: 10, hue: 10, post: "p2", equip: "livro, cadeira e parede",
    ex: ["squat","squatbook","jumpsquat","wallsit","bulgarian_r","bulgarian_l"] },
  // cardio
  { id: "k1", cat: "cardio", title: "cardio intenso", level: "avançado", work: 45, rest: 10, rounds: 3, roundRest: 10, hue: 10, post: "p1",
    ex: ["highknees","buttkick","jumpsquat","climbers","kneetuck","burpee"] },
  { id: "k2", cat: "cardio", title: "cardio leve", level: "iniciante", work: 30, rest: 10, rounds: 3, roundRest: 10, hue: 160, post: "p1",
    ex: ["highknees","buttkick","squat","climbers"] },
  // abdominais
  { id: "a1", cat: "abs", title: "barriga e cintura", level: "iniciante", work: 30, rest: 10, rounds: 3, roundRest: 10, hue: 190, post: "p1",
    ex: ["crunch","legraise","flutter","toereach","birddog"] },
  { id: "a2", cat: "abs", title: "core", level: "intermediário", work: 40, rest: 10, rounds: 2, roundRest: 10, hue: 175, post: "p1",
    ex: ["crunch","flutter","toereach","legraise","superman","climbers"] },
  // glúteo + abs
  { id: "g1", cat: "gluabs", title: "glúteo + abs", level: "intermediário", work: 40, rest: 10, rounds: 3, roundRest: 10, hue: 316, post: "p2",
    ex: ["bridge","donkey_r","donkey_l","crunch","legraise","singlebridge_r","singlebridge_l","toereach"] },
  // improvisado (sem pesos nem elásticos)
  { id: "m1", cat: "improviso", title: "cadeira e livro", level: "intermediário", work: 40, rest: 10, rounds: 4, roundRest: 10, hue: 28, post: "p2", equip: "cadeira, livros e parede",
    ex: ["squatbook","bulgarian_r","bulgarian_l","wallsit","lunge_r","lunge_l","pushup"] },
  { id: "m2", cat: "improviso", title: "pernas na cadeira", level: "iniciante", work: 35, rest: 10, rounds: 3, roundRest: 10, hue: 40, post: "p2", equip: "cadeira, livro e parede",
    ex: ["bulgarian_r","bulgarian_l","lunge_r","lunge_l","singlebridge_r","singlebridge_l","wallsit","squatbook","bridge"] },
  // pós-treino (alongamentos)
  { id: "p1", cat: "pos", title: "alongamento geral", level: "relaxante", work: 30, rest: 5, rounds: 1, roundRest: 0, hue: 179, pos: true,
    ex: ["reach","chest","quad_r","quad_l","hipflexor_r","hipflexor_l","hamstring","kneechest_r","kneechest_l","cobra","childs"] },
  { id: "p2", cat: "pos", title: "alongamento de pernas", level: "relaxante", work: 30, rest: 5, rounds: 1, roundRest: 0, hue: 165, pos: true, equip: "parede",
    ex: ["calf_r","calf_l","quad_r","quad_l","hipflexor_r","hipflexor_l","hamstring","kneechest_r","kneechest_l","childs"] },
  { id: "p3", cat: "pos", title: "alongamento de superiores", level: "relaxante", work: 35, rest: 5, rounds: 1, roundRest: 0, hue: 195, pos: true,
    ex: ["reach","chest","cobra","childs"] },
];

// Preferências salvas do usuário (0 = usar padrão do treino)
const getPrefs = () => {
  try { return Object.assign({ work: 0, rest: 10 }, JSON.parse(localStorage.getItem("prefs") || "{}")); }
  catch (e) { return { work: 0, rest: 10 }; }
};
const setPrefs = (p) => localStorage.setItem("prefs", JSON.stringify(Object.assign(getPrefs(), p)));
const effWork = (w) => { const p = getPrefs(); return (!w.pos && p.work > 0) ? p.work : w.work; };
const effRest = (w) => { const p = getPrefs(); return !w.pos ? (p.rest > 0 ? p.rest : w.rest) : w.rest; };
const effRoundRest = (w) => !w.pos ? effRest(w) : w.roundRest;

// desafio final de cada treino: prancha
const challengeSec = (w) => ({ "iniciante": 30, "intermediário": 45, "avançado": 60 }[w.level] || 30);

const totalSeconds = (w) => {
  const wk = effWork(w), rs = effRest(w), rr = effRoundRest(w);
  const perRound = w.ex.length * wk + (w.ex.length - 1) * rs;
  let t = 10 + w.rounds * perRound + (w.rounds - 1) * rr;
  if (!w.pos) t += rs + challengeSec(w);
  return t;
};

// Estimativa média de gasto calórico (kcal) por treino (base ~65 kg, METs por categoria e nível)
const KCAL_RATE = {
  pos: { relaxante: 2.6 },
  cardio: { iniciante: 7.2, intermediário: 9.0, avançado: 10.5 },
  corpo: { iniciante: 6.2, intermediário: 7.8, avançado: 9.0 },
  inferiores: { iniciante: 6.2, intermediário: 7.8, avançado: 9.0 },
  improviso: { iniciante: 6.0, intermediário: 7.5, avançado: 8.8 },
  superiores: { iniciante: 5.2, intermediário: 6.5, avançado: 7.8 },
  gluabs: { iniciante: 5.5, intermediário: 6.8, avançado: 8.0 },
  abs: { iniciante: 5.0, intermediário: 6.2, avançado: 7.4 },
};
const workoutKcal = (w) => {
  const activeSec = w.rounds * w.ex.length * effWork(w) + (w.pos ? 0 : challengeSec(w));
  const restSec = Math.max(0, totalSeconds(w) - activeSec);
  const rate = KCAL_RATE[w.cat]?.[w.level] || 6.5;
  return Math.round((activeSec / 60) * rate + (restSec / 60) * 2.0);
};
const estimateKcal = (w, sec) => Math.max(1, Math.round(workoutKcal(w) * (sec / Math.max(1, totalSeconds(w)))));
