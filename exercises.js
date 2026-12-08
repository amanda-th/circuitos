// Animações em código — figura de lado olhando p/ direita, em coordenadas do mundo (quadro 100x100, chão em y=88).
// Cada frame descreve: hip [x,y], tronco (t = graus a partir de "pra cima") OU sh [x,y] (alvo do ombro),
// hd (inclinação da cabeça), e para cada membro um alvo de contato (IK) ou ângulos (FK):
//   braço da frente: hand [x,y] (+ep dobra do cotovelo) | a [ombro,antebraço]   braço de trás: fhand/fep | fa
//   perna da frente: foot [x,y] (+kp dobra do joelho)   | l [coxa,canela]        perna de trás: ffoot/fkp | fl
// Com IK, mãos e pés ficam exatamente onde o alvo manda (chão = y 85.5 no tornozelo; ponta do pé = 82), então nada voa.
// Ângulos FK: 0=baixo, 90=frente, 180=cima, -90=trás.  mirror = deitada de barriga pra cima.
// Membros de trás (far) copiam os da frente quando não especificados.

const EXERCISES = {
  // ---------- inferiores ----------
  squat: { name: "agachamento", muscles: "pernas e glúteos", img: "Bodyweight_Squat",
    tip: "pés na largura do ombro, joelhos na direção dos pés. desça como se fosse sentar, peito aberto, peso nos calcanhares.",
    anim: { speed: 0.9, frames: [
      { hip: [44, 50.5], t: 0, a: [80, 80], foot: [46, 85.5] },
      { hip: [32, 68], t: 35, a: [100, 100], foot: [46, 85.5] }] } },
  squatbook: { name: "agachamento com calcanhar elevado", muscles: "quadríceps e glúteos", equip: "livro",
    tip: "apoie os calcanhares em um livro grosso (ou 2 livros). ajuda quem tem pouca mobilidade no tornozelo e foca mais na frente da coxa.",
    anim: { speed: 1.0, prop: { type: "box", x: 44, w: 20, h: 5 }, frames: [
      { hip: [44, 45.5], t: 0, a: [80, 80], foot: [46, 80.5] },
      { hip: [32, 63], t: 30, a: [100, 100], foot: [46, 80.5] }] } },
  jumpsquat: { name: "agachamento com salto", muscles: "pernas e cardio", img: "Freehand_Jump_Squat",
    tip: "desça no agachamento e salte forte com os braços para cima. aterrisse suave, joelhos flexionados.",
    anim: { speed: 0.55, frames: [
      { hip: [32, 68], t: 35, a: [100, 100], foot: [46, 85.5] },
      { hip: [44, 36], t: 0, a: [165, 165], foot: [46, 70] }] } },
  bulgarian: { name: "agachamento búlgaro", muscles: "glúteos e coxas", equip: "cadeira ou sofá",
    tip: "apoie o peito do pé de trás numa cadeira/sofá. desça com a perna da frente até a coxa ficar quase paralela ao chão. faça o tempo todo e troque de lado.",
    anim: { speed: 1.1, prop: { type: "box", x: 20, w: 22, h: 23 }, frames: [
      { hip: [41, 52], t: 4, a: [70, 70], foot: [52, 85.5], ffoot: [22, 62.5], fkp: [0, 1] },
      { hip: [41, 66], t: 10, a: [70, 70], foot: [52, 85.5], ffoot: [22, 62.5], fkp: [0, 1] }] } },
  lunge: { name: "afundo", muscles: "pernas e glúteos", img: "Split_Squats",
    tip: "passo longo, tronco reto. desça o joelho de trás em direção ao chão sem encostar. empurre pelo calcanhar da frente para subir.",
    anim: { speed: 1.0, frames: [
      { hip: [40, 53], t: 0, a: [0, 0], foot: [54, 85.5], ffoot: [26, 85.5] },
      { hip: [40, 66], t: 0, a: [0, 0], foot: [54, 85.5], ffoot: [24, 82], fkp: [0.2, 1] }] } },
  wallsit: { name: "cadeirinha na parede", muscles: "coxas", equip: "parede",
    tip: "costas coladas na parede, joelhos em 90°, mãos nas coxas. segure! quanto mais baixo, mais difícil.",
    anim: { speed: 1.6, prop: { type: "wall", x: 30, h: 70 }, frames: [
      { hip: [38, 67.5], t: 0, hand: [50, 64], ep: [-1, 0.3], foot: [56, 85.5], kp: [1, -1] },
      { hip: [38, 68.5], t: 0, hand: [50, 65], ep: [-1, 0.3], foot: [56, 85.5], kp: [1, -1] }] } },
  bridge: { name: "elevação de quadril", muscles: "glúteos", img: "Butt_Lift_Bridge",
    tip: "deitada, pés no chão e joelhos dobrados. suba o quadril apertando o glúteo no topo, desça devagar.",
    anim: { speed: 1.0, mirror: true, frames: [
      { hip: [48, 82], t: 90, a: [-82, -82], foot: [26, 85.5], kp: [0, -1] },
      { hip: [48, 67], t: 124, a: [-82, -82], foot: [26, 85.5], kp: [0, -1] }] } },
  singlebridge: { name: "elevação de quadril unilateral", muscles: "glúteos", img: "Single_Leg_Glute_Bridge",
    tip: "mesma elevação, com uma perna esticada para cima. quadril alinhado, não deixe cair para o lado. troque a perna na metade do tempo.",
    anim: { speed: 1.1, mirror: true, frames: [
      { hip: [48, 82], t: 90, a: [-82, -82], foot: [26, 85.5], kp: [0, -1], fl: [-168, -168] },
      { hip: [48, 67], t: 124, a: [-82, -82], foot: [26, 85.5], kp: [0, -1], fl: [-168, -168] }] } },
  donkey: { name: "coice de glúteo", muscles: "glúteos", img: "Glute_Kickback",
    tip: "em quatro apoios, mãos sob os ombros. chute o calcanhar para o teto mantendo o joelho dobrado e o abdômen firme. troque de perna na metade.",
    anim: { speed: 0.8, frames: [
      { hip: [52, 66], sh: [78, 59], hd: 12, hand: [78, 85.5], ep: [-1, -0.5], foot: [32, 84.5], kp: [0.3, 1], ffoot: [32, 84.5], fkp: [0.3, 1] },
      { hip: [52, 66], sh: [78, 59], hd: 12, hand: [78, 85.5], ep: [-1, -0.5], foot: [26, 58], kp: [-0.3, 1], ffoot: [32, 84.5], fkp: [0.3, 1] }] } },

  // ---------- superiores ----------
  pushup: { name: "flexão", muscles: "peito, ombros e tríceps", img: "Pushups",
    tip: "mãos um pouco mais largas que os ombros, corpo em linha reta. desça o peito perto do chão, cotovelos a 45°.",
    anim: { speed: 1.0, frames: [
      { hip: [51.6, 69], sh: [75.8, 59.6], hand: [76, 85.5], ep: [-1, -0.6], foot: [18, 82] },
      { hip: [53.5, 76.2], sh: [79.2, 72], hand: [76, 85.5], ep: [-1, -0.5], foot: [18, 82] }] } },
  kneepush: { name: "flexão com joelhos", muscles: "peito e tríceps",
    tip: "joelhos no chão (use uma toalha), corpo reto dos joelhos à cabeça. mesma técnica da flexão normal, versão mais leve.",
    anim: { speed: 1.0, frames: [
      { hip: [54.9, 73.9], sh: [76.4, 59.3], hand: [76, 85.5], ep: [-1, -0.6], foot: [22, 84.5], kp: [0.3, 1] },
      { hip: [57.3, 79.1], sh: [82.3, 72], hand: [76, 85.5], ep: [-1, -0.5], foot: [22, 84.5], kp: [0.3, 1] }] } },
  closepush: { name: "flexão de tríceps", muscles: "tríceps e peito", img: "Pushups",
    tip: "mãos juntas, logo abaixo do peito, cotovelos colados no corpo. desça devagar e empurre o chão.",
    anim: { speed: 1.0, frames: [
      { hip: [51.6, 69], sh: [75.8, 59.6], hand: [76, 85.5], ep: [-1, -0.2], foot: [18, 82] },
      { hip: [53.5, 76.2], sh: [79.2, 72], hand: [78, 85.5], ep: [-1, 0], foot: [18, 82] }] } },
  superman: { name: "superman", muscles: "costas e glúteos", img: "Superman",
    tip: "de barriga para baixo, braços à frente. levante braços e pernas juntos, olhar para o chão. segure 1 segundo no topo.",
    anim: { speed: 1.0, frames: [
      { hip: [42, 81.5], t: 90, a: [84, 84], l: [-92, -92] },
      { hip: [42, 81.5], t: 78, hd: -10, a: [110, 110], l: [-108, -108] }] } },
  birddog: { name: "cachorro e pássaro", muscles: "costas, core e glúteos",
    tip: "em quatro apoios. estique o braço direito e a perna esquerda ao mesmo tempo, sem girar o quadril. alterne os lados.",
    anim: { speed: 1.1, frames: [
      { hip: [40, 66], sh: [66, 59], a: [95, 95], fhand: [66, 85.5], fep: [-1, -0.3], foot: [24, 84.5], kp: [0.5, 1], fl: [-92, -92] },
      { hip: [40, 66], sh: [66, 59], hand: [66, 85.5], ep: [-1, -0.3], fa: [95, 95], l: [-92, -92], ffoot: [24, 84.5], fkp: [0.5, 1] }] } },

  // ---------- cardio ----------
  highknees: { name: "joelho alto", muscles: "cardio",
    tip: "corra no lugar levando o joelho na altura do quadril. braços acompanham, abdômen firme.",
    anim: { speed: 0.3, frames: [
      { hip: [48, 50], t: 4, hand: [32, 42], ep: [-1, 0.2], fhand: [66, 30], fep: [0.3, 1], foot: [58, 68], kp: [1, -0.3], ffoot: [46, 85.5], fkp: [1, 0] },
      { hip: [48, 50], t: 4, hand: [66, 30], ep: [0.3, 1], fhand: [32, 42], fep: [-1, 0.2], foot: [46, 85.5], kp: [1, 0], ffoot: [58, 68], fkp: [1, -0.3] }] } },
  buttkick: { name: "calcanhar no glúteo", muscles: "cardio e posteriores", img: "Single_Leg_Butt_Kick",
    tip: "corrida no lugar chutando o calcanhar em direção ao bumbum. mantenha o ritmo e o tronco alto.",
    anim: { speed: 0.3, frames: [
      { hip: [48, 50], t: 0, hand: [36, 40], ep: [-1, 0.3], fhand: [62, 32], fep: [0.2, 1], foot: [41, 55], kp: [0.3, 1], ffoot: [48, 85.5], fkp: [1, 0] },
      { hip: [48, 50], t: 0, hand: [62, 32], ep: [0.2, 1], fhand: [36, 40], fep: [-1, 0.3], foot: [48, 85.5], kp: [1, 0], ffoot: [41, 55], fkp: [0.3, 1] }] } },
  kneetuck: { name: "salto com joelhos ao peito", muscles: "cardio e core", img: "Knee_Tuck_Jump",
    tip: "salte e traga os dois joelhos em direção ao peito. aterrisse macio e já repita.",
    anim: { speed: 0.5, frames: [
      { hip: [40, 66], t: 28, a: [-40, -10], foot: [48, 85.5] },
      { hip: [46, 42], t: 10, a: [50, 100], foot: [52, 60], kp: [1, -0.3] }] } },
  climbers: { name: "escalador", muscles: "core e cardio", img: "Mountain_Climbers",
    tip: "posição de prancha alta. alterne os joelhos em direção ao peito rápido, quadril baixo.",
    anim: { speed: 0.3, frames: [
      { hip: [47.8, 68.9], sh: [72, 59.5], hand: [72, 85.5], ep: [-1, -0.3], foot: [14.2, 82], ffoot: [52, 74], fkp: [1, -0.5] },
      { hip: [47.8, 68.9], sh: [72, 59.5], hand: [72, 85.5], ep: [-1, -0.3], foot: [52, 74], kp: [1, -0.5], ffoot: [14.2, 82] }] } },
  burpee: { name: "burpee", muscles: "corpo todo",
    tip: "agache, apoie as mãos, salte os pés para trás (prancha), volte e salte para cima. versão leve: sem o salto.",
    anim: { speed: 0.55, frames: [
      { hip: [46, 50.5], t: 0, a: [0, 0], foot: [46, 85.5] },
      { hip: [42, 72], sh: [66, 62], hand: [72, 85.5], ep: [-1, 0.2], foot: [50, 85.5], kp: [1, -0.3] },
      { hip: [47.8, 68.9], sh: [72, 59.5], hand: [72, 85.5], ep: [-1, -0.3], foot: [14.2, 82] },
      { hip: [42, 72], sh: [66, 62], hand: [72, 85.5], ep: [-1, 0.2], foot: [50, 85.5], kp: [1, -0.3] },
      { hip: [46, 40], t: 0, a: [165, 165], foot: [46, 70] }] } },

  // ---------- abdômen ----------
  crunch: { name: "abdominal", muscles: "abdômen", img: "Crunches",
    tip: "deitada, joelhos dobrados. suba só os ombros tirando as escápulas do chão, sem puxar o pescoço.",
    anim: { speed: 0.9, mirror: true, frames: [
      { hip: [40, 82], t: 90, a: [-82, -82], foot: [22, 85.5], kp: [0, -1] },
      { hip: [40, 82], t: 58, hd: -8, a: [-100, -100], foot: [22, 85.5], kp: [0, -1] }] } },
  toereach: { name: "alcançar os pés", muscles: "abdômen",
    tip: "deitada, pernas esticadas para cima. suba os ombros do chão e estique os braços em direção aos pés.",
    anim: { speed: 1.0, mirror: true, frames: [
      { hip: [40, 82], t: 90, a: [180, 180], l: [172, 172] },
      { hip: [40, 82], t: 58, hd: -8, hand: [46, 48], ep: [0.5, 0], l: [172, 172] }] } },
  legraise: { name: "elevação de pernas", muscles: "abdômen inferior", img: "Flat_Bench_Lying_Leg_Raise",
    tip: "lombar colada no chão. suba as pernas esticadas até 90° e desça devagar sem encostar no chão.",
    anim: { speed: 1.0, mirror: true, frames: [
      { hip: [52, 82], t: 90, a: [-82, -82], l: [-88, -88] },
      { hip: [52, 82], t: 90, a: [-82, -82], l: [-175, -175] }] } },
  flutter: { name: "tesoura", muscles: "abdômen inferior", img: "Flutter_Kicks",
    tip: "pernas esticadas e baixas, alternando para cima e para baixo. lombar sempre no chão.",
    anim: { speed: 0.35, mirror: true, frames: [
      { hip: [52, 82], t: 90, a: [-82, -82], l: [-105, -105], fl: [-125, -125] },
      { hip: [52, 82], t: 90, a: [-82, -82], l: [-125, -125], fl: [-105, -105] }] } },
  plank: { name: "prancha", muscles: "core",
    tip: "antebraços no chão, cotovelos sob os ombros. corpo reto da cabeça aos calcanhares, abdômen e glúteo contraídos.",
    anim: { speed: 1.6, frames: [
      { hip: [46.5, 75.3], sh: [72, 70.5], hand: [85, 84.5], ep: [-0.5, 1], foot: [11.1, 82] },
      { hip: [46.5, 74.3], sh: [72, 69.5], hand: [85, 84.5], ep: [-0.5, 1], foot: [11.1, 82] }] } },

  // ---------- alongamentos ----------
  childs: { name: "postura da criança", muscles: "costas e quadril", img: "Childs_Pose", stretch: true,
    tip: "sente nos calcanhares e leve os braços à frente, testa para o chão. respire fundo e relaxe.",
    anim: { speed: 2.0, frames: [
      { hip: [32, 68], sh: [56, 76], hd: 20, hand: [80, 85.5], ep: [0, -1], foot: [24, 85.5], kp: [1, 0.5] },
      { hip: [32, 68], sh: [60, 80], hd: 28, hand: [80, 85.5], ep: [0, -1], foot: [24, 85.5], kp: [1, 0.5] }] } },
  hipflexor: { name: "flexor do quadril", muscles: "quadril e coxa", img: "Kneeling_Hip_Flexor", stretch: true,
    tip: "um joelho no chão, outro à frente. empurre o quadril para frente com o tronco alto. troque de lado.",
    anim: { speed: 2.0, frames: [
      { hip: [38, 67], t: 0, a: [20, 60], foot: [62, 85.5], kp: [1, 0], ffoot: [20, 84.5], fkp: [0.5, 1] },
      { hip: [44, 68], t: -5, a: [168, 168], foot: [62, 85.5], kp: [1, 0], ffoot: [20, 84.5], fkp: [0.5, 1] }] } },
  hamstring: { name: "posterior de coxa sentada", muscles: "posterior de coxa", img: "Seated_Floor_Hamstring_Stretch", stretch: true,
    tip: "sentada, pernas esticadas. incline o tronco à frente com as costas retas, buscando os pés.",
    anim: { speed: 2.0, frames: [
      { hip: [28, 81.5], t: 0, hand: [34, 84], ep: [-1, -0.5], foot: [63, 83] },
      { hip: [28, 81.5], t: 72, hand: [62, 80], ep: [0, -1], foot: [63, 83] }] } },
  quad: { name: "frente da coxa em pé", muscles: "quadríceps", stretch: true,
    tip: "em pé, segure o pé atrás e leve o calcanhar ao glúteo, joelhos juntos. apoie na parede se precisar. troque de lado.",
    anim: { speed: 2.0, frames: [
      { hip: [46, 51], t: 0, hand: [36, 50], ep: [-1, 0.3], foot: [36, 50], kp: [0, 1], ffoot: [46, 85.5], fkp: [1, 0], fa: [10, 10] },
      { hip: [46, 51], t: -3, hand: [35, 49], ep: [-1, 0.3], foot: [35, 49], kp: [0, 1], ffoot: [46, 85.5], fkp: [1, 0], fa: [10, 10] }] } },
  chest: { name: "abertura de peito", muscles: "peito e ombros", stretch: true,
    tip: "entrelace as mãos atrás das costas, estique os braços e levante-os abrindo o peito. ombros longe das orelhas.",
    anim: { speed: 2.0, frames: [
      { hip: [46, 50.5], t: 0, a: [-20, -20], foot: [46, 85.5] },
      { hip: [46, 50.5], t: -4, a: [-125, -125], foot: [46, 85.5] }] } },
  reach: { name: "alongamento para o alto", muscles: "tronco e ombros", img: "Upward_Stretch", stretch: true,
    tip: "entrelace as mãos, estique os braços para cima e alongue a coluna. respire fundo.",
    anim: { speed: 2.0, frames: [
      { hip: [46, 50.5], t: 0, a: [40, 40], foot: [46, 85.5] },
      { hip: [46, 50.5], t: -4, a: [170, 170], foot: [46, 85.5] }] } },
  kneechest: { name: "joelho ao peito", muscles: "lombar e glúteos", img: "One_Knee_To_Chest", stretch: true,
    tip: "deitada, abrace um joelho contra o peito e mantenha a outra perna esticada. troque de lado.",
    anim: { speed: 2.0, mirror: true, frames: [
      { hip: [42, 82], t: 90, hand: [52, 70], ep: [0, -1], foot: [46, 79], kp: [1, -1], fl: [-90, -90] },
      { hip: [42, 82], t: 90, hand: [56, 68], ep: [0, -1], foot: [48, 77], kp: [1, -1], fl: [-90, -90] }] } },
  calf: { name: "panturrilha na parede", muscles: "panturrilha", img: "Standing_Gastrocnemius_Calf_Stretch", stretch: true, equip: "parede",
    tip: "mãos na parede, uma perna para trás com o calcanhar no chão. incline o corpo para frente. troque de lado.",
    anim: { speed: 2.0, prop: { type: "wall", x: 84, h: 62 }, frames: [
      { hip: [49.3, 67.7], sh: [70, 56], hand: [82, 55], ep: [-0.5, 1], foot: [18, 85.5], kp: [1, -0.3], ffoot: [50, 85.5], fkp: [1, 0] },
      { hip: [51, 67], sh: [71, 55], hand: [82, 55], ep: [-0.5, 1], foot: [18, 85.5], kp: [1, -0.3], ffoot: [50, 85.5], fkp: [1, 0] }] } },
  cobra: { name: "cobra", muscles: "abdômen e coluna", stretch: true,
    tip: "de barriga para baixo, mãos sob os ombros. empurre o chão e abra o peito, quadril colado. sem forçar a lombar.",
    anim: { speed: 2.0, frames: [
      { hip: [42, 81.5], t: 88, hand: [62, 85.5], ep: [-1, -0.3], l: [-90, -90] },
      { hip: [42, 81.5], t: 40, hd: -15, hand: [60, 85.5], ep: [-1, -0.3], l: [-90, -90] }] } },
};
