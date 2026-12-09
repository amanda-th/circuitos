const $app = document.getElementById("app");
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const store = {
  get: () => JSON.parse(localStorage.getItem("history") || "[]"),
  set(list) { localStorage.setItem("history", JSON.stringify(list)); },
  add(e) {
    const h = this.get(); h.push(e); this.set(h);
    window.cloud?.saveSession?.(e)?.catch?.(() => {});
  },
};
const entryKcal = (h) => {
  if (typeof h.kcal === "number") return h.kcal;
  const w = WORKOUTS.find((x) => x.id === h.id);
  return w ? estimateKcal(w, h.sec || totalSeconds(w)) : Math.round((h.sec || 0) / 60 * 6);
};
let curView = "home";
window.onCloudLogin = async () => {
  if (!window.cloud?.syncHistory) return;
  const merged = await window.cloud.syncHistory(store.get());
  store.set(merged);
  if (curView === "home") home();
};
setTimeout(() => { window.cloud?.onChange?.(() => { if (curView === "home") home(); }); }, 0);

// ---------- temas ----------
const THEMES = [
  { id: "lagoa", name: "lagoa", colors: ["#0e7c7b", "#17bebb", "#d4f4dd", "#d62246", "#4b1d3f"] },
  { id: "lime", name: "lime", colors: ["#05668d", "#427aa1", "#cee0f3", "#679436", "#a5be00"] },
  { id: "pessego", name: "pêssego", colors: ["#eef4d4", "#daefb3", "#ea9e8d", "#d64550", "#1c2826"] },
  { id: "chiclete", name: "chiclete", colors: ["#2274a5", "#f75c03", "#f1c40f", "#d90368", "#00cc66"] },
];
const setTheme = (id) => { document.documentElement.dataset.theme = id; localStorage.setItem("theme", id); };
function themeSheet() {
  const cur = document.documentElement.dataset.theme || "lagoa";
  const bg = document.createElement("div"); bg.className = "sheet-bg";
  bg.innerHTML = `<div class="sheet"><h2>${ic("palette")} temas</h2></div>`;
  const sheet = bg.firstChild;
  THEMES.forEach((t) => {
    const b = document.createElement("button"); b.className = "theme" + (t.id === cur ? " on" : "");
    b.innerHTML = `${t.name}<span class="sw">${t.colors.map((c) => `<i style="background:${c}"></i>`).join("")}</span>`;
    b.onclick = () => { setTheme(t.id); bg.remove(); };
    sheet.appendChild(b);
  });
  bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
  document.body.appendChild(bg);
}

// ---------- conta / firebase ----------
function accountSheet() {
  const c = window.cloud || { configured: false, user: null };
  const bg = document.createElement("div"); bg.className = "sheet-bg";
  const errMsg = (e) => ({
    "auth/invalid-credential": "e-mail ou senha incorretos.",
    "auth/email-already-in-use": "este e-mail já está cadastrado.",
    "auth/weak-password": "a senha precisa ter pelo menos 6 caracteres.",
    "auth/invalid-email": "digite um e-mail válido.",
    "auth/popup-closed-by-user": "login com google cancelado.",
    "auth/unauthorized-domain": "domínio não autorizado no console do firebase.",
  }[e?.code] || e?.message || "não foi possível conectar.");

  const render = () => {
    const u = c.user;
    if (u) {
      const hist = store.get();
      const week = hist.filter((h) => Date.now() - h.t < 7 * 864e5);
      const mins = Math.round(week.reduce((a, h) => a + h.sec, 0) / 60);
      const kcals = week.reduce((a, h) => a + entryKcal(h), 0);
      bg.innerHTML = `<div class="sheet"><h2>${ic("user")} sua conta</h2>
        <div class="acc-box">
          <div class="acc-av">${u.photoURL ? `<img src="${u.photoURL}" alt="">` : (u.displayName || u.email || "?")[0]}</div>
          <div><b>${u.displayName || "atleta"}</b><span>${u.email || ""}</span><em class="sync-ok">${c.syncing ? "sincronizando..." : "treinos salvos na nuvem"}</em></div>
        </div>
        <p class="acc-sum">${week.length} treinos · ${mins} min · ${kcals} kcal na semana · ${hist.length} no total</p>
        <button class="btn alt" id="out">sair da conta</button></div>`;
      bg.querySelector("#out").onclick = async () => { await c.logout(); bg.remove(); if (curView === "home") home(); };
    } else if (!c.configured) {
      bg.innerHTML = `<div class="sheet"><h2>${ic("user")} salvar na nuvem</h2>
        <p class="acc-note">para ativar o login e sincronizar seus treinos, minutos e calorias entre aparelhos, cole as credenciais do seu projeto firebase no arquivo <b>firebase-config.js</b>.</p>
        <p class="acc-note">enquanto isso, seu histórico continua salvo normalmente neste aparelho.</p>
        <button class="btn" id="ok">entendi</button></div>`;
      bg.querySelector("#ok").onclick = () => bg.remove();
    } else {
      let mode = "login";
      const drawForm = () => {
        bg.innerHTML = `<div class="sheet"><h2>${ic("user")} ${mode === "login" ? "entrar" : "criar conta"}</h2>
          <p class="acc-note">entre para guardar seus treinos da semana, minutos, calorias e total na nuvem.</p>
          <button class="btn alt" id="gg">entrar com google</button>
          <div class="acc-or">ou com e-mail</div>
          <form class="acc-form" id="af">
            ${mode === "signup" ? `<input type="text" id="aname" placeholder="seu nome" autocomplete="name">` : ""}
            <input type="email" id="aemail" placeholder="e-mail" required autocomplete="email">
            <input type="password" id="apass" placeholder="senha (mín. 6 caracteres)" required minlength="6" autocomplete="${mode === "login" ? "current-password" : "new-password"}">
            <p class="acc-err" id="aerr"></p>
            <button class="btn" type="submit">${mode === "login" ? "entrar" : "criar conta"}</button>
          </form>
          <button class="acc-sw" id="sw">${mode === "login" ? "não tem conta? criar agora" : "já tem conta? entrar"}</button></div>`;
        const showErr = (e) => { bg.querySelector("#aerr").textContent = errMsg(e); };
        bg.querySelector("#gg").onclick = async () => { try { await c.loginGoogle(); bg.remove(); } catch (e) { showErr(e); } };
        bg.querySelector("#sw").onclick = () => { mode = mode === "login" ? "signup" : "login"; drawForm(); };
        bg.querySelector("#af").onsubmit = async (ev) => {
          ev.preventDefault();
          const email = bg.querySelector("#aemail").value.trim(), pass = bg.querySelector("#apass").value;
          try {
            if (mode === "login") await c.loginEmail(email, pass);
            else await c.signupEmail(email, pass, bg.querySelector("#aname")?.value.trim());
            bg.remove();
          } catch (e) { showErr(e); }
        };
      };
      drawForm();
    }
  };
  render();
  bg.onclick = (e) => { if (e.target === bg) bg.remove(); };
  document.body.appendChild(bg);
}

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
  palette: '<circle cx="13.5" cy="6.5" r=".6"/><circle cx="17.5" cy="10.5" r=".6"/><circle cx="8.5" cy="7.5" r=".6"/><circle cx="6.5" cy="12.5" r=".6"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
};
const ic = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

// ---------- animação em código: IK de 2 ossos (mãos e pés presos nos alvos) ----------
const RAD = Math.PI / 180, NS = "http://www.w3.org/2000/svg";
const LEN = { torso: 26, head: 12, ua: 14, fa: 13, th: 18, sh: 18 };
const DEF_EP = [-1, 0.3], DEF_KP = [1, 0];
const ease = (t) => (1 - Math.cos(Math.PI * t)) / 2;
const hermite = (p0, p1, p2, p3, u) => {
  const d0 = p1 - p0, d1 = p2 - p1, d2 = p3 - p2;
  const tan = (a, b) => (a * b <= 0) ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.min(Math.abs(a), Math.abs(b)));
  const m1 = tan(d0, d1), m2 = tan(d1, d2), u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p1 + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2 + (u3 - u2) * m2;
};
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const dirDown = (a, l) => [Math.sin(a * RAD) * l, Math.cos(a * RAD) * l];

// resolve ossos a->b ligando a raiz R ao alvo T; "pref" escolhe o lado da dobra (cotovelo/joelho). Nunca desconecta.
function ik(R, T, a, b, pref) {
  const dx = T[0] - R[0], dy = T[1] - R[1];
  const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(a - b) + 0.01), a + b - 0.01);
  const base = Math.atan2(dy, dx);
  const A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))));
  const E = [R[0] + Math.cos(base) * d, R[1] + Math.sin(base) * d], mp = [(R[0] + E[0]) / 2, (R[1] + E[1]) / 2];
  const c1 = [R[0] + Math.cos(base + A) * a, R[1] + Math.sin(base + A) * a];
  const c2 = [R[0] + Math.cos(base - A) * a, R[1] + Math.sin(base - A) * a];
  const s1 = (c1[0] - mp[0]) * pref[0] + (c1[1] - mp[1]) * pref[1], s2 = (c2[0] - mp[0]) * pref[0] + (c2[1] - mp[1]) * pref[1];
  return [R, s1 >= s2 ? c1 : c2, E];
}
const fk = (R, ang, a, b) => { const M = add(R, dirDown(ang[0], a)); return [R, M, add(M, dirDown(ang[1], b))]; };
const unit = (v, def) => { const l = Math.hypot(v[0], v[1]); return l < 0.5 ? def : [v[0] / l, v[1] / l]; };

// transforma um frame escrito à mão em alvos numéricos interpoláveis
function prep(f) {
  const hip = f.hip;
  const t = f.sh ? Math.atan2(f.sh[0] - hip[0], -(f.sh[1] - hip[1])) / RAD : (f.t || 0);
  const S = [hip[0] + Math.sin(t * RAD) * LEN.torso, hip[1] - Math.cos(t * RAD) * LEN.torso];
  const arm = (hand, ang, ep) => hand
    ? { J: ik(S, hand, LEN.ua, LEN.fa, ep || DEF_EP) }
    : { J: fk(S, ang || [0, 0], LEN.ua, LEN.fa), ang: ang || [0, 0] };
  const leg = (foot, ang, kp) => foot
    ? { J: ik(hip, foot, LEN.th, LEN.sh, kp || DEF_KP) }
    : { J: fk(hip, ang || [0, 0], LEN.th, LEN.sh), ang: ang || [0, 0] };
  const na = arm(f.hand, f.a, f.ep);
  const fa = f.fhand ? arm(f.fhand, null, f.fep || f.ep) : f.fa ? arm(null, f.fa) : na;
  const nl = leg(f.foot, f.l, f.kp);
  const fl = f.ffoot ? leg(f.ffoot, null, f.fkp || f.kp) : f.fl ? leg(null, f.fl) : nl;
  const pack = (res, def) => {
    const J = res.J;
    return { T: J[2], ang: res.ang || null, pref: unit([J[1][0] - (J[0][0] + J[2][0]) / 2, J[1][1] - (J[0][1] + J[2][1]) / 2], def) };
  };
  return { hip, t, hd: f.hd || 0, na: pack(na, DEF_EP), fa: pack(fa, DEF_EP), nl: pack(nl, DEF_KP), fl: pack(fl, DEF_KP) };
}

const live = new Set();
function figure(id, fixedK) {
  const an = EXERCISES[id].anim, frames = an.frames.map(prep);
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 -24 100 124"); svg.setAttribute("class", "anim");
  const mk = (tag, cls) => { const e = document.createElementNS(NS, tag); if (cls) e.setAttribute("class", cls); svg.appendChild(e); return e; };
  const ground = mk("line", "ground"); ground.setAttribute("x1", 4); ground.setAttribute("x2", 96); ground.setAttribute("y1", 88); ground.setAttribute("y2", 88);
  const propBox = mk("rect", "prop"), wall = mk("line", "prop wall");
  const farArm = mk("polyline", "armF"), farHand = mk("circle", "handF"), farLeg = mk("polyline", "legF"), farFoot = mk("line", "footF"),
        torso = mk("line", "tor"), hip = mk("circle", "pelvis"),
        nearLeg = mk("polyline", "legN"), nearFoot = mk("line", "footN"), neck = mk("line", "neck"),
        bun = mk("circle", "hair"), head = mk("circle", "head"), nearArm = mk("polyline", "armN"), nearHand = mk("circle", "handN");
  head.setAttribute("r", 6.5); bun.setAttribute("r", 4.2); hip.setAttribute("r", 6.5);
  [farHand, nearHand].forEach((h) => h.setAttribute("r", 2.8));
  const fs = an.mirror ? -1 : 1;
  const pts = (poly, J) => poly.setAttribute("points", J.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" "));
  const setC = (c, p) => { c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); };
  const setFoot = (line, J, isFar) => {
    const E = J[2], u = unit([E[0] - J[1][0], E[1] - J[1][1]], [0, 1]);
    let v;
    if (an.heelLift) v = [fs * 6.5, 85.5 - E[1]];
    else if (isFar && an.backToePlant) v = [fs * Math.sqrt(Math.max(4, 42.25 - Math.pow(85.5 - E[1], 2))), 85.5 - E[1]];
    else if (isFar && an.farFootDir) v = an.farFootDir;
    else {
      const flat = [fs * 6.5, 0], perp = [u[1] * fs * 6.5, -u[0] * fs * 6.5];
      const w = Math.max(0, Math.min(1, (E[1] - 80) / 5));
      v = [perp[0] + (flat[0] - perp[0]) * w, perp[1] + (flat[1] - perp[1]) * w];
    }
    line.setAttribute("x1", E[0]); line.setAttribute("y1", E[1]); line.setAttribute("x2", E[0] + v[0]); line.setAttribute("y2", E[1] + v[1]);
  };
  const pr = an.prop;
  if (!pr || pr.type !== "box") propBox.style.display = "none";
  if (!pr || pr.type !== "wall") wall.style.display = "none";
  if (pr?.type === "box") { propBox.setAttribute("x", pr.x - pr.w / 2); propBox.setAttribute("y", 88 - pr.h); propBox.setAttribute("width", pr.w); propBox.setAttribute("height", pr.h); }
  if (pr?.type === "wall") { wall.setAttribute("x1", pr.x); wall.setAttribute("x2", pr.x); wall.setAttribute("y1", 88); wall.setAttribute("y2", 88 - pr.h); }
  const start = performance.now();
  const obj = { svg, tick(now) {
    try {
      const n = frames.length, k = fixedK ?? Math.max(0, now - start) / 1000 / an.speed;
      const i = Math.floor(k) % n, u = k - Math.floor(k), f = ease(u);
      const P0 = frames[(i - 1 + n) % n], A = frames[i], B = frames[(i + 1) % n], P3 = frames[(i + 2) % n];
      const L = (a, b) => a + (b - a) * f;
      const S1 = (fn) => n === 2 ? L(fn(A), fn(B)) : hermite(fn(P0), fn(A), fn(B), fn(P3), u);
      const S2 = (fn) => [S1((x) => fn(x)[0]), S1((x) => fn(x)[1])];
      const H = S2((x) => x.hip), t = S1((x) => x.t), hd = S1((x) => x.hd);
      const S = [H[0] + Math.sin(t * RAD) * LEN.torso, H[1] - Math.cos(t * RAD) * LEN.torso];
      const HD = [S[0] + Math.sin((t + hd) * RAD) * LEN.head, S[1] - Math.cos((t + hd) * RAD) * LEN.head];
      const lim = (key, root, a, b) => (A[key].ang && B[key].ang)
        ? fk(root, (n > 2 && P0[key].ang && P3[key].ang) ? S2((x) => x[key].ang) : [L(A[key].ang[0], B[key].ang[0]), L(A[key].ang[1], B[key].ang[1])], a, b)
        : ik(root, S2((x) => x[key].T), a, b, [L(A[key].pref[0], B[key].pref[0]), L(A[key].pref[1], B[key].pref[1])]);
      const na = lim("na", S, LEN.ua, LEN.fa), fa = lim("fa", S, LEN.ua, LEN.fa), nl = lim("nl", H, LEN.th, LEN.sh), fl = lim("fl", H, LEN.th, LEN.sh);
      pts(farArm, fa); pts(farLeg, fl); pts(nearLeg, nl); pts(nearArm, na);
      setC(farHand, fa[2]); setC(nearHand, na[2]); setC(hip, H); setC(head, HD);
      setFoot(farFoot, fl, true); setFoot(nearFoot, nl, false);
      torso.setAttribute("x1", H[0]); torso.setAttribute("y1", H[1]); torso.setAttribute("x2", S[0]); torso.setAttribute("y2", S[1]);
      neck.setAttribute("x1", S[0]); neck.setAttribute("y1", S[1]); neck.setAttribute("x2", HD[0]); neck.setAttribute("y2", HD[1]);
      const tr = (t + hd) * RAD, bx = -fs * 5.5, by = -3.5;
      setC(bun, [HD[0] + bx * Math.cos(tr) - by * Math.sin(tr), HD[1] + bx * Math.sin(tr) + by * Math.cos(tr)]);
    } catch (e) { /* uma animação com erro não derruba o app */ }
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
  curView = "home";
  const hist = store.get();
  const week = hist.filter((h) => Date.now() - h.t < 7 * 864e5);
  const mins = Math.round(week.reduce((a, h) => a + h.sec, 0) / 60);
  const kcals = week.reduce((a, h) => a + entryKcal(h), 0);
  const u = window.cloud?.user;
  const accBtn = u
    ? `<button class="iconbtn acc-on" id="acc" aria-label="conta">${u.photoURL ? `<img src="${u.photoURL}" alt="">` : (u.displayName || u.email || "u")[0]}</button>`
    : `<button class="iconbtn" id="acc" aria-label="entrar">${ic("user")}</button>`;
  $app.innerHTML = `<div class="top"><div class="brand"><div class="logo">${ic("repeat")}</div><div><h1>gira</h1><p class="sub">treinos em circuito, só com o peso do corpo</p></div></div>
  <div class="top-acts">${accBtn}<button class="iconbtn" id="themes" aria-label="temas">${ic("palette")}</button></div></div>
  <div class="stats"><div class="stat glass"><b>${week.length}</b><span>na semana</span></div>
  <div class="stat glass"><b>${mins}</b><span>minutos</span></div><div class="stat glass"><b>${kcals}</b><span>kcal</span></div><div class="stat glass"><b>${hist.length}</b><span>total</span></div></div>
  <div class="chips" id="chips"></div><h2>treinos</h2><div id="list"></div>`;
  document.getElementById("acc").onclick = accountSheet;
  document.getElementById("themes").onclick = themeSheet;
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
    t.innerHTML = `<h3>${w.title}</h3><p><span>${ic("clock")} ${Math.round(totalSeconds(w) / 60)} min</span><span>${ic("flame")} ~${workoutKcal(w)} kcal</span><span>${ic("list")} ${w.ex.length} ex.</span><span>${ic("dumbbell")} ${w.level}</span></p>${w.equip ? `<p class="eq">${ic("chair")} usa: ${w.equip}</p>` : ""}`;
    c.appendChild(t);
    const g = document.createElement("div"); g.className = "go"; g.innerHTML = ic("chevron"); c.appendChild(g);
    c.onclick = () => detail(w); list.appendChild(c);
  });
}

function detail(w) {
  curView = "detail";
  const ch = !w.pos;
  $app.innerHTML = `<button class="back">${ic("back")} voltar</button>
  <div class="hero" style="--h:${w.hue}"><h1>${w.title}</h1>
  <p><span>${ic("clock")} ${Math.round(totalSeconds(w) / 60)} min</span><span>${ic("flame")} ~${workoutKcal(w)} kcal</span><span>${ic("repeat")} ${w.rounds} ${w.rounds > 1 ? "voltas" : "volta"}</span><span>${w.work}s / pausa ${w.rest}s</span><span>${ic("dumbbell")} ${w.level}</span></p>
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
    s.push({ type: "rest", dur: 10, id: "plank", title: "respire! agora vem o desafio", next: "prancha" });
    s.push({ type: "challenge", dur: challengeSec(w), id: "plank", title: "prancha", info: "desafio final" });
  }
  return s;
}

function play(w) {
  const steps = buildSteps(w);
  let idx = 0, left = 0, paused = false, last = performance.now(), lastShown = -1, elapsed = 0, wake;
  let cueQueue = [];
  const cueCount = {};
  const nextCue = (id) => {
    const list = EXERCISES[id]?.cues;
    if (!list || !list.length) return null;
    const n = cueCount[id] || 0;
    cueCount[id] = n + 1;
    return list[n % list.length];
  };
  try { navigator.wakeLock?.request("screen").then((l) => (wake = l)); } catch (e) {}
  const el = document.createElement("div"); el.id = "player"; document.body.appendChild(el); document.body.style.overflow = "hidden";
  const total = steps.reduce((a, s) => a + s.dur, 0);
  const CIRC = 2 * Math.PI * 54;
  const close = () => { document.body.style.overflow = ""; clearInterval(iv); wake?.release?.(); speechSynthesis?.cancel(); el.remove(); };

  const quit = () => { close(); detail(w); };
  const finish = () => {
    clearInterval(iv); wake?.release?.();
    const sec = Math.round(elapsed), kcal = estimateKcal(w, sec);
    store.add({ id: w.id, t: Date.now(), sec, kcal });
    beep(1200, .4); say("treino concluído! parabéns!");
    el.className = "done-bg"; el.style.background = "";
    el.innerHTML = `<div class="done"><div class="trophy">${ic("trophy")}</div><h1>${w.pos ? "alongamento concluído!" : "treino concluído!"}</h1><p style="margin-top:6px">${w.title}</p>
      <div class="big">${fmt(sec)}</div><p>de treino · ~${kcal} kcal</p>
      ${w.post ? `<button class="btn alt" id="post">${ic("moon")} alongar agora</button>` : ""}
      <button class="btn" id="home">voltar ao início</button></div>`;
    el.querySelector("#home").onclick = () => { close(); home(); };
    if (w.post) el.querySelector("#post").onclick = () => { close(); play(WORKOUTS.find((x) => x.id === w.post)); };
  };
  function show() {
    const s = steps[idx], big = s.type === "work" || s.type === "challenge";
    el.className = s.type; el.style.background = "";
    el.innerHTML = `<div class="ptop"><button class="ibtn" id="x">${ic("x")}</button><span>${fmt(elapsed)} / ${fmt(total)}</span><span style="width:44px"></span></div>
      <div class="bar"><i style="width:${(idx / steps.length) * 100}%"></i></div>
      ${s.type === "challenge" ? `<div class="badge">${ic("flame")} desafio final</div>` : `<div class="label">${big ? s.info : s.title}</div>`}
      <div class="pname">${big ? s.title : "próximo: " + s.next}</div>
      <div id="stage"></div>
      <div class="timer"><svg viewBox="-10 -10 140 140"><circle class="rbg" cx="60" cy="60" r="54"/><circle class="rfg" id="ring" cx="60" cy="60" r="54" stroke-dasharray="${CIRC}" stroke-dashoffset="0"/></svg><div class="big" id="t"></div></div>
      <div class="pctl"><button class="ibtn" id="prev">${ic("prev")}</button><button class="ibtn main" id="pp">${ic(paused ? "play" : "pause")}</button><button class="ibtn" id="nxt">${ic("next")}</button></div>`;
    document.getElementById("stage").replaceWith(Object.assign(flipCard(s.id, "stage", false), { id: "stage" }));
    document.getElementById("x").onclick = quit;
    document.getElementById("prev").onclick = () => go(Math.max(0, idx - (left < s.dur - 2 ? 0 : 1)));
    document.getElementById("nxt").onclick = () => go(idx + 1);
    document.getElementById("pp").onclick = () => { paused = !paused; document.getElementById("pp").innerHTML = ic(paused ? "play" : "pause"); };
    cueQueue = [];
    if (big && s.dur >= 20) {
      const cues = EXERCISES[s.id]?.cues || [];
      if (s.dur >= 45 && cues.length >= 2) {
        const c1 = nextCue(s.id), c2 = nextCue(s.id);
        if (c1) cueQueue.push({ at: Math.round(s.dur * 0.65), text: c1 });
        if (c2) cueQueue.push({ at: Math.round(s.dur * 0.30), text: c2 });
      } else {
        const c1 = nextCue(s.id);
        if (c1) cueQueue.push({ at: Math.round(s.dur * 0.55), text: c1 });
      }
    }
    lastShown = -1; update();
    say(s.type === "challenge" ? "desafio final: prancha! segura firme!" : s.type === "work" ? s.title : s.type === "prep" ? "prepare-se. primeiro: " + s.next : "pausa. próximo: " + s.next);
  }
  function go(i) { if (i >= steps.length) return finish(); idx = i; left = steps[i].dur; show(); beep(660, .2); }
  function update() {
    const c = Math.ceil(left), s = steps[idx];
    const ring = document.getElementById("ring"); if (ring) ring.setAttribute("stroke-dashoffset", (CIRC * (1 - left / s.dur)).toFixed(1));
    if (c !== lastShown) { lastShown = c; const t = document.getElementById("t"); if (t) t.textContent = c;
      if (c <= 3 && c > 0 && !paused) beep(880);
      if (!paused && c > 5 && cueQueue.length && c <= cueQueue[0].at) say(cueQueue.shift().text);
    }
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
