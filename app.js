const $app = document.getElementById("app");
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const store = {
  get: () => JSON.parse(localStorage.getItem("history") || "[]"),
  add(e) { const h = this.get(); h.push(e); localStorage.setItem("history", JSON.stringify(h)); },
};

// ---------- ícones (SVG) ----------
const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>',
  pause: '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',
  next: '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>',
  prev: '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-1.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98 1.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  rotate: '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
  chair: '<path d="M6 3v10M6 13h12M18 13v8M6 13v8M6 8h6"/>',
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

// ---------- animação em código (cinemática por ângulos) ----------
const RAD = Math.PI / 180, NS = "http://www.w3.org/2000/svg";
const KEYS = ["t", "hd", "a1", "a2", "l1", "l2", "fa1", "fa2", "fl1", "fl2", "lift"];
const dirDown = (a, l) => [Math.sin(a * RAD) * l, Math.cos(a * RAD) * l];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;

function normFrames(frames) {
  return frames.map((f) => {
    const o = { ...f };
    o.fa1 ??= o.a1; o.fa2 ??= o.a2; o.fl1 ??= o.l1; o.fl2 ??= o.l2;
    return o;
  });
}
function joints(p) {
  const sh = [Math.sin(p.t * RAD) * 26, -Math.cos(p.t * RAD) * 26];
  const hd = [sh[0] + Math.sin((p.t + p.hd) * RAD) * 12, sh[1] - Math.cos((p.t + p.hd) * RAD) * 12];
  const arm = (a1, a2) => { const e = add(sh, dirDown(a1, 14)); return [sh, e, add(e, dirDown(a2, 13))]; };
  const leg = (l1, l2) => { const k = dirDown(l1, 18); return [[0, 0], k, add(k, dirDown(l2, 18))]; };
  return { sh, hd, na: arm(p.a1, p.a2), fa: arm(p.fa1, p.fa2), nl: leg(p.l1, p.l2), fl: leg(p.fl1, p.fl2) };
}

const live = new Set();
function figure(id, fixedK) {
  const ex = EXERCISES[id], an = ex.anim, frames = normFrames(an.frames);
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 -24 100 124"); svg.setAttribute("class", "anim");
  const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute("class", cls); svg.appendChild(e); return e; };
  const ground = mk("line", "ground"); ground.setAttribute("x1", 4); ground.setAttribute("x2", 96); ground.setAttribute("y1", 88); ground.setAttribute("y2", 88);
  const propBox = mk("rect", "prop"), seatLegs = [mk("line", "prop"), mk("line", "prop")], wall = mk("line", "prop wall");
  const farArm = mk("polyline", "armF"), farHand = mk("circle", "handF"), farLeg = mk("polyline", "legF"), farFoot = mk("line", "footF"),
        torso = mk("line", "tor"), hip = mk("circle", "pelvis"),
        nearLeg = mk("polyline", "legN"), nearFoot = mk("line", "footN"), neck = mk("line", "neck"),
        bun = mk("circle", "hair"), head = mk("circle", "head"), nearArm = mk("polyline", "armN"), nearHand = mk("circle", "handN");
  head.setAttribute("r", 6.5); bun.setAttribute("r", 4.2); hip.setAttribute("r", 6.5);
  [farHand, nearHand].forEach((h) => h.setAttribute("r", 2.8));
  const fs = an.mirror ? -1 : 1;
  const setFoot = (line, ankle, l2, ox, oy) => {
    const r = l2 * RAD, fx = fs * Math.cos(r) * 6.5, fy = -fs * Math.sin(r) * 6.5;
    line.setAttribute("x1", ankle[0] + ox); line.setAttribute("y1", ankle[1] + oy);
    line.setAttribute("x2", ankle[0] + ox + fx); line.setAttribute("y2", ankle[1] + oy + fy);
  };
  const setC = (c, p, ox, oy) => { c.setAttribute("cx", p[0] + ox); c.setAttribute("cy", p[1] + oy); };
  const hide = (e, v) => (e.style.display = v ? "none" : "");
  const pts = (poly, a, ox, oy) => poly.setAttribute("points", a.map((p) => `${(p[0] + ox).toFixed(1)},${(p[1] + oy).toFixed(1)}`).join(" "));
  const start = performance.now();
  const obj = { svg, tick(now) {
    const n = frames.length, k = fixedK ?? Math.max(0, now - start) / 1000 / an.speed;
    const i = Math.floor(k) % n, f = ease(k - Math.floor(k));
    const A = frames[i], B = frames[(i + 1) % n], p = {};
    KEYS.forEach((key) => (p[key] = A[key] + (B[key] - A[key]) * f));
    const J = joints(p);
    const ax = { foot: J.nl[2][0], ffoot: J.fl[2][0], hand: J.na[2][0], hip: 0 }[an.anchor || "foot"];
    const all = [J.sh, J.na[1], J.na[2], J.fa[1], J.fa[2], J.nl[1], J.nl[2], J.fl[1], J.fl[2], [J.hd[0], J.hd[1] + 6], [0, 0]];
    const cm = { sh: J.sh, hip: [0, 0], foot: J.nl[2], ffoot: J.fl[2], hand: J.na[2], knee: J.nl[1], hd: [J.hd[0], J.hd[1] + 6] };
    const pool = an.contact ? an.contact.map((n) => cm[n]) : all;
    const ox = an.ax - ax, oy = 88 - p.lift - Math.max(...pool.map((q) => q[1]));
    pts(farArm, J.fa, ox, oy); pts(farLeg, J.fl, ox, oy); pts(nearLeg, J.nl, ox, oy); pts(nearArm, J.na, ox, oy);
    setC(farHand, J.fa[2], ox, oy); setC(nearHand, J.na[2], ox, oy); setC(hip, [0, 0], ox, oy);
    setFoot(farFoot, J.fl[2], p.fl2, ox, oy); setFoot(nearFoot, J.nl[2], p.l2, ox, oy);
    torso.setAttribute("x1", ox); torso.setAttribute("y1", oy);
    torso.setAttribute("x2", J.sh[0] + ox); torso.setAttribute("y2", J.sh[1] + oy);
    neck.setAttribute("x1", J.sh[0] + ox); neck.setAttribute("y1", J.sh[1] + oy);
    neck.setAttribute("x2", J.hd[0] + ox); neck.setAttribute("y2", J.hd[1] + oy);
    setC(head, J.hd, ox, oy);
    const tr = (p.t + p.hd) * RAD, bx = -fs * 5.5, by = -3.5;
    setC(bun, [J.hd[0] + bx * Math.cos(tr) - by * Math.sin(tr), J.hd[1] + bx * Math.sin(tr) + by * Math.cos(tr)], ox, oy);
    // adereços (cadeira, livro, parede)
    const pr = an.prop;
    hide(propBox, !pr || pr.type === "wall"); seatLegs.forEach((l) => hide(l, !pr || pr.type !== "chair")); hide(wall, !pr || pr.type !== "wall");
    if (pr) {
      const refX = ({ foot: J.nl[2][0], ffoot: J.fl[2][0], hand: J.na[2][0], hip: 0 }[pr.at]) + ox + (pr.dx || 0);
      if (pr.type === "box") { propBox.setAttribute("x", refX - pr.w / 2); propBox.setAttribute("y", 88 - pr.h); propBox.setAttribute("width", pr.w); propBox.setAttribute("height", pr.h); }
      if (pr.type === "chair") {
        propBox.setAttribute("x", refX); propBox.setAttribute("y", 88 - pr.h); propBox.setAttribute("width", pr.w); propBox.setAttribute("height", 3);
        [[refX + 2], [refX + pr.w - 2]].forEach(([x], j) => { seatLegs[j].setAttribute("x1", x); seatLegs[j].setAttribute("x2", x); seatLegs[j].setAttribute("y1", 88 - pr.h + 3); seatLegs[j].setAttribute("y2", 88); });
      }
      if (pr.type === "wall") { wall.setAttribute("x1", refX); wall.setAttribute("x2", refX); wall.setAttribute("y1", 88); wall.setAttribute("y2", 88 - pr.h); }
    }
  } };
  live.add(obj); obj.tick(performance.now());
  return obj;
}
(function loop(now) { live.forEach((o) => { if (!o.svg.isConnected) live.delete(o); else o.tick(now); }); requestAnimationFrame(loop); })(0);

// ---------- card virável: frente = animação, verso = foto + dica ----------
function flipCard(id, cls = "", caption = true) {
  const ex = EXERCISES[id], d = document.createElement("div");
  d.className = "flip " + cls;
  const photo = ex.img ? `<div class="photo"><img class="a" src="img/${ex.img}_0.jpg" alt=""><img class="b" src="img/${ex.img}_1.jpg" alt=""></div>` : "";
  d.innerHTML = `<div class="flip-in">
    <div class="face front"><div class="cap-wrap"></div>${caption ? `<div class="cap">${ex.name}</div>` : ""}<span class="hint">${ic("rotate")}</span></div>
    <div class="face rev ${ex.img ? "" : "nophoto"}">${photo}<div class="tip"><b>${ex.name}</b>${ex.equip ? `<em>${ic("chair")} ${ex.equip}</em>` : ""}<p>${ex.tip}</p></div><span class="hint">${ic("rotate")}</span></div></div>`;
  d.querySelector(".cap-wrap").appendChild(figure(id).svg);
  d.onclick = (e) => { e.stopPropagation(); d.classList.toggle("flipped"); };
  return d;
}
// miniatura animada simples (lista da home)
function thumb(id) { const d = document.createElement("div"); d.className = "thumb"; d.appendChild(figure(id).svg); return d; }

// ---------- telas ----------
let selCat = "todos";
function home() {
  const hist = store.get();
  const week = hist.filter((h) => Date.now() - h.t < 7 * 864e5);
  const mins = Math.round(week.reduce((a, h) => a + h.sec, 0) / 60);
  $app.innerHTML = `<div class="brand"><div class="logo">${ic("flame")}</div><div><h1>circuito fit</h1><p class="sub">treinos em circuito com o peso do corpo</p></div></div>
  <div class="stats"><div class="stat glass"><b>${week.length}</b><span>treinos na semana</span></div>
  <div class="stat glass"><b>${mins}</b><span>minutos</span></div><div class="stat glass"><b>${hist.length}</b><span>total</span></div></div>
  <div class="chips" id="chips"></div><h2>treinos</h2><div id="list"></div>`;
  const chips = document.getElementById("chips");
  CATEGORIES.forEach((c) => {
    const b = document.createElement("button");
    b.className = "chip" + (c.id === selCat ? " on" : ""); b.innerHTML = `${ic(c.icon)} ${c.name}`;
    b.onclick = () => { selCat = c.id; home(); }; chips.appendChild(b);
  });
  const list = document.getElementById("list");
  WORKOUTS.filter((w) => selCat === "todos" || w.cat === selCat).forEach((w) => {
    const c = document.createElement("div"); c.className = "card glass";
    c.appendChild(thumb(w.ex[0]));
    const t = document.createElement("div");
    t.innerHTML = `<h3>${w.title}</h3><p><span>${ic("clock")} ${Math.round(totalSeconds(w) / 60)} min</span><span>${ic("list")} ${w.ex.length} exercícios</span><span>${ic("dumbbell")} ${w.level}</span></p>${w.equip ? `<p class="eq">${ic("chair")} usa: ${w.equip}</p>` : ""}`;
    c.appendChild(t);
    const g = document.createElement("div"); g.className = "go"; g.innerHTML = ic("chevron"); c.appendChild(g);
    c.onclick = () => detail(w); list.appendChild(c);
  });
}

function detail(w) {
  const ch = !w.pos;
  $app.innerHTML = `<button class="back">${ic("back")} voltar</button>
  <div class="hero" style="--h:${w.hue}"><h1>${w.title}</h1>
  <p><span>${ic("clock")} ${Math.round(totalSeconds(w) / 60)} min</span><span>${ic("repeat")} ${w.rounds} ${w.rounds > 1 ? "voltas" : "volta"}</span><span>${ic("flame")} ${w.work}s / pausa ${w.rest}s</span><span>${ic("dumbbell")} ${w.level}</span></p>
  ${w.equip ? `<p>${ic("chair")} improvise com: ${w.equip}</p>` : ""}</div>
  <p class="hintline">${ic("rotate")} toque num card para virar e ver a foto e a dica</p>
  <div class="grid" id="exs"></div>
  ${ch ? `<div class="challenge glass"><div class="ch-ic">${ic("flame")}</div><div><small>desafio final</small><h3>prancha · ${challengeSec(w)}s</h3><p>segure até o fim, sem baixar o quadril.</p></div></div>` : ""}
  <button class="btn">${ic("play")} começar treino</button>`;
  $app.querySelector(".back").onclick = home;
  const exs = document.getElementById("exs");
  w.ex.forEach((id) => exs.appendChild(flipCard(id)));
  $app.querySelector(".btn").onclick = () => play(w);
}

// ---------- som / voz ----------
let actx;
function beep(f = 880, d = 0.12) {
  try { actx = actx || new AudioContext(); const o = actx.createOscillator(), g = actx.createGain();
    o.frequency.value = f; o.connect(g); g.connect(actx.destination); g.gain.value = 0.15; o.start(); o.stop(actx.currentTime + d); } catch (e) {}
}
function say(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "pt-BR"; speechSynthesis.speak(u); } catch (e) {} }

// ---------- player ----------
function buildSteps(w) {
  const nm = (id) => EXERCISES[id].name;
  const s = [{ type: "prep", dur: 10, id: w.ex[0], title: "prepare-se!", next: nm(w.ex[0]) }];
  for (let r = 1; r <= w.rounds; r++) w.ex.forEach((id, i) => {
    s.push({ type: "work", dur: w.work, id, title: nm(id), info: `${w.rounds > 1 ? `volta ${r}/${w.rounds} · ` : ""}exercício ${i + 1}/${w.ex.length}` });
    const last = i === w.ex.length - 1;
    if (!last) s.push({ type: "rest", dur: w.rest, id: w.ex[i + 1], title: "pausa", next: nm(w.ex[i + 1]) });
    else if (r < w.rounds) s.push({ type: "roundrest", dur: w.roundRest, id: w.ex[0], title: "volta " + r + " concluída — descanse", next: nm(w.ex[0]) });
  });
  if (!w.pos) {
    s.push({ type: "rest", dur: 15, id: "plank", title: "respire! agora vem o desafio", next: "prancha" });
    s.push({ type: "challenge", dur: challengeSec(w), id: "plank", title: "prancha", info: "desafio final" });
  }
  return s;
}

function play(w) {
  const steps = buildSteps(w);
  let idx = 0, left = 0, paused = false, last = performance.now(), lastShown = -1, elapsed = 0, wake;
  try { navigator.wakeLock?.request("screen").then((l) => (wake = l)); } catch (e) {}
  const el = document.createElement("div"); el.id = "player"; document.body.appendChild(el); document.body.style.overflow = "hidden";
  const total = steps.reduce((a, s) => a + s.dur, 0);
  const CIRC = 2 * Math.PI * 54;

  const quit = () => { document.body.style.overflow = ""; clearInterval(iv); wake?.release?.(); speechSynthesis?.cancel(); el.remove(); detail(w); };
  const finish = () => {
    clearInterval(iv); wake?.release?.(); const sec = Math.round(elapsed); store.add({ id: w.id, t: Date.now(), sec });
    beep(1200, .4); say("treino concluído! parabéns!");
    el.className = "done-bg"; el.style.background = "";
    el.innerHTML = `<div class="done"><div class="trophy">${ic("trophy")}</div><h1>${w.pos ? "alongamento concluído!" : "treino concluído!"}</h1><p style="margin-top:6px">${w.title}</p>
      <div class="big">${fmt(sec)}</div><p>de treino</p>
      ${w.post ? `<button class="btn alt" id="post">${ic("moon")} alongar agora</button>` : ""}
      <button class="btn" id="home">voltar ao início</button></div>`;
    el.querySelector("#home").onclick = () => { document.body.style.overflow = ""; el.remove(); home(); };
    if (w.post) el.querySelector("#post").onclick = () => { document.body.style.overflow = ""; el.remove(); play(WORKOUTS.find((x) => x.id === w.post)); };
  };
  function show() {
    const s = steps[idx], big = s.type === "work" || s.type === "challenge";
    el.className = s.type; el.style.background = "";
    el.innerHTML = `<div class="ptop"><button class="ibtn" id="x">${ic("x")}</button><span>${fmt(elapsed)} / ${fmt(total)}</span><span style="width:44px"></span></div>
      <div class="bar"><i style="width:${(idx / steps.length) * 100}%"></i></div>
      ${s.type === "challenge" ? `<div class="badge">${ic("flame")} desafio final</div>` : `<div class="label">${big ? s.info : s.title}</div>`}
      <div class="pname">${big ? s.title : "próximo: " + s.next}</div>
      <div id="stage"></div>
      <div class="timer"><svg viewBox="0 0 120 120"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" id="ring" cx="60" cy="60" r="54" stroke-dasharray="${CIRC}" stroke-dashoffset="0"/></svg><div class="big" id="t"></div></div>
      <div class="pctl"><button class="ibtn" id="prev">${ic("prev")}</button><button class="ibtn main" id="pp">${ic(paused ? "play" : "pause")}</button><button class="ibtn" id="nxt">${ic("next")}</button></div>`;
    document.getElementById("stage").replaceWith(Object.assign(flipCard(s.id, "stage", false), { id: "stage" }));
    document.getElementById("x").onclick = quit;
    document.getElementById("prev").onclick = () => go(Math.max(0, idx - (left < s.dur - 2 ? 0 : 1)));
    document.getElementById("nxt").onclick = () => go(idx + 1);
    document.getElementById("pp").onclick = () => { paused = !paused; document.getElementById("pp").innerHTML = ic(paused ? "play" : "pause"); };
    lastShown = -1; update();
    say(s.type === "challenge" ? "desafio final: prancha! segura firme!" : s.type === "work" ? s.title : s.type === "prep" ? "prepare-se. primeiro: " + s.next : "pausa. próximo: " + s.next);
  }
  function go(i) { if (i >= steps.length) return finish(); idx = i; left = steps[i].dur; show(); beep(660, .2); }
  function update() {
    const c = Math.ceil(left), s = steps[idx];
    const ring = document.getElementById("ring"); if (ring) ring.setAttribute("stroke-dashoffset", (CIRC * (1 - left / s.dur)).toFixed(1));
    if (c !== lastShown) { lastShown = c; const t = document.getElementById("t"); if (t) t.textContent = c;
      if (c <= 3 && c > 0 && !paused) beep(880); }
  }
  const iv = setInterval(() => {
    const now = performance.now(), dt = (now - last) / 1000; last = now;
    if (paused) return;
    left -= dt; elapsed += dt;
    if (left <= 0) go(idx + 1); else update();
  }, 100);
  go(0);
}

home();
