// Efeitos visuais: faíscas, pétalas, orbe, movimento com o mouse e com a rolagem.
{
const $$ = q => [...document.querySelectorAll(q)], calmo = matchMedia("(prefers-reduced-motion:reduce)").matches, fino = matchMedia("(hover:hover)").matches;
const lim = x => Math.max(0, Math.min(1, x)), al = (a, b) => a + Math.random() * (b - a);

// desenhos prontos, para não pesar
function sprite(t, f) { const c = document.createElement("canvas"); c.width = c.height = t; f(c.getContext("2d"), t); return c; }
const brilho = (c1, c2) => sprite(48, (g, t) => { const r = g.createRadialGradient(24, 24, 0, 24, 24, 24); r.addColorStop(0, "#fff"); r.addColorStop(.14, c1); r.addColorStop(.42, c2); r.addColorStop(1, "transparent"); g.fillStyle = r; g.fillRect(0, 0, t, t); });
const OURO = brilho("rgba(255,226,160,.95)", "rgba(240,170,70,.2)"), LILAS = brilho("rgba(222,190,255,.95)", "rgba(139,92,246,.28)");
const PETALA = sprite(64, g => { const r = g.createLinearGradient(8, 8, 56, 56); r.addColorStop(0, "#c79bff"); r.addColorStop(.5, "#8a55d8"); r.addColorStop(1, "#4a2590"); g.fillStyle = r; g.beginPath(); g.moveTo(4, 32); g.quadraticCurveTo(26, 6, 60, 28); g.quadraticCurveTo(34, 54, 4, 32); g.fill(); g.strokeStyle = "rgba(255,235,255,.4)"; g.beginPath(); g.moveTo(6, 32); g.quadraticCurveTo(30, 26, 56, 29); g.stroke(); });

let mx = 0, my = 0, ax = 0, ay = 0;
if (fino) addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; rastro(e); }, { passive: true });

// poeira dourada que acompanha o mouse
let ux = 0, uy = 0; function rastro(e) { if (calmo || Math.hypot(e.clientX - ux, e.clientY - uy) < 14) return; ux = e.clientX; uy = e.clientY; for (const o of telas) { if (!o.on) continue; const r = o.c.getBoundingClientRect(), x = ux - r.left, y = uy - r.top; if (x < 0 || y < 0 || x > r.width || y > r.height) continue; if (o.po.length < 60) o.po.push({ x, y, vx: al(-22, 22), vy: al(-34, 10), t: 1, s: al(5, 17), i: Math.random() < .75 ? OURO : LILAS }); } }
const telas = $$("canvas.fx").map(c => {
  const o = { c, g: c.getContext("2d"), on: false, ps: [], po: [], w: 0, h: 0, tipos: c.dataset.fx };
  o.medir = () => { const w = c.clientWidth, h = c.clientHeight; if (!w) return; o.s = LEVE.tela(c, o.g, w, h); if (w === o.w && h === o.h && o.ps.length) return; o.w = w; o.h = h; o.ps = [];
    const n = Math.min(70, w * h / 15000);
    if (o.tipos.includes("brasas")) for (let i = 0; i < n; i++) o.ps.push({ t: 0, x: al(0, w), y: al(0, h), z: al(.3, 1), s: Math.random() < .7 ? OURO : LILAS, f: al(0, 7), v: al(.25, 1) });
    if (o.tipos.includes("petalas")) for (let i = 0; i < Math.max(7, n / 4); i++) o.ps.push({ t: 1, x: al(0, w), y: al(0, h), z: Math.random() < .12 ? al(1.8, 2.6) : al(.35, 1), f: al(0, 7), v: al(.4, 1) }); };
  return o;
});
function pintar(o, T, d) {
  const { g, w, h, s: E } = o; g.clearRect(0, 0, w, h);
  for (const p of o.ps) {
    if (p.t) {
      p.x -= (22 + 26 * p.z) * p.v * d; p.y += (14 + 20 * p.z) * p.v * d;
      if (p.y > h + 60 || p.x < -60) { p.x = al(w * .2, w * 1.3); p.y = -50; }
      const a = T * p.v + p.f, s = 26 * p.z; g.globalAlpha = p.z > 1.5 ? .5 : .85;
      const k = E * s / 64; g.setTransform(Math.cos(a) * k, Math.sin(a) * k, -Math.sin(a) * k * Math.cos(a * 1.7), Math.cos(a) * k * Math.cos(a * 1.7), E * (p.x + Math.sin(a) * 14 - ax * 26 * p.z), E * p.y);
      g.drawImage(PETALA, -32, -32); g.setTransform(E, 0, 0, E, 0, 0);
    } else {
      p.y -= 26 * p.v * p.z * d; if (p.y < -20) { p.y = h + 20; p.x = al(0, w); }
      const s = 22 * p.z * p.z + 5; g.globalAlpha = .3 + .65 * Math.abs(Math.sin(T * p.v + p.f));
      g.drawImage(p.s, p.x + Math.sin(T * .5 + p.f) * 18 - ax * 18 * p.z - s / 2, p.y - s / 2, s, s);
    }
  }
  o.po = o.po.filter(p => (p.t -= d * 1.1) > 0); for (const p of o.po) { p.x += p.vx * d; p.y += p.vy * d; p.vy += 26 * d; g.globalAlpha = p.t; g.drawImage(p.i, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
  g.globalAlpha = 1;
}

// a elfa do topo pisca quando o mouse passa por ela; no celular, ao toque
{
  const olho = document.querySelector("#olhos i"), palco = document.querySelector(".palco"); let em = false, ate = 0;
  const quadro = n => { olho.style.opacity = n ? 1 : 0; if (n) olho.style.backgroundPositionY = (n - 1) * 25 + "%"; };
  function piscar() {
    const t0 = performance.now(); ate = t0 + 2600;
    const passo = t => { const d = t - t0, c = d < 95 ? d / 95 : d < 150 ? 1 : 1 - (d - 150) / 190; quadro(Math.max(0, Math.min(5, Math.round(c * 5)))); if (d < 345) requestAnimationFrame(passo); else quadro(0); };
    requestAnimationFrame(passo);
  }
  const sobre = e => { const r = olho.parentNode.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; return y > 0 && y < 1 && x > .02 && x < (y < .5 ? .31 : .42); };
  palco.addEventListener("pointermove", e => { if (e.pointerType === "touch") return; const s = sobre(e); if (s && (!em || performance.now() > ate) && performance.now() > ate - 2100) piscar(); em = s; });
  palco.addEventListener("pointerleave", () => em = false);
  palco.addEventListener("pointerdown", e => { if (e.pointerType === "touch" && sobre(e)) piscar(); });
}

// orbe de energia
const raio = document.getElementById("raio"), rg = raio.getContext("2d"); raio.width = raio.height = 460; let quente = 0;
const orb = document.getElementById("orb"), pts = Array.from({ length: 90 }, () => ({ a: al(0, 6.28), r: al(.5, 1.7), v: al(.3, 1.3), i: al(-1, 1), s: al(4, 15) }));
orb.onpointerenter = () => quente = 1; orb.onpointerleave = () => quente = 0; let cal = 0;
function orbe(T) {
  cal += (quente - cal) * .06; const c = 230, R = 74 + 4 * Math.sin(T * 2) + cal * 14; rg.clearRect(0, 0, 460, 460); rg.globalCompositeOperation = "lighter";
  rg.globalAlpha = .5 + .14 * Math.sin(T * 2.3) + cal * .3; rg.drawImage(LILAS, c - R * 2.6, c - R * 2.6, R * 5.2, R * 5.2);
  for (let k = 0; k < 5; k++) { rg.globalAlpha = .3 + cal * .3; rg.strokeStyle = k % 2 ? "#e9d5ff" : "#a875ff"; rg.lineWidth = 1.4; rg.beginPath(); const inc = .35 + k * .28;
    for (let i = 0; i <= 60; i++) { const a = i / 60 * 5 + T * (.7 + k * .17) * (k % 2 ? 1 : -1), r = R * (1 + .06 * Math.sin(i * .9 + T * 3 + k)); const x = Math.cos(a) * r, y = Math.sin(a) * r * Math.cos(inc * 2); const q = k * 1.25 + T * .1; rg[i ? "lineTo" : "moveTo"](c + x * Math.cos(q) - y * Math.sin(q), c + x * Math.sin(q) + y * Math.cos(q)); } rg.stroke(); }
  for (const p of pts) { const a = p.a + T * p.v, r = R * (p.r + cal * .3); rg.globalAlpha = .75 * Math.abs(Math.sin(T * p.v + p.a * 3)); rg.drawImage(LILAS, c + Math.cos(a) * r - p.s / 2, c + Math.sin(a) * r * (.55 + .4 * p.i) - p.s / 2, p.s, p.s); }
  if (Math.sin(T * 5.3) + Math.sin(T * 8.1) > 1.05 - cal) { rg.globalAlpha = .85; rg.strokeStyle = "#fff"; rg.lineWidth = 1.5; for (let n = 0; n < 2; n++) { let a = al(0, 6.28), r = 6; rg.beginPath(); rg.moveTo(c, c); while (r < R * 1.5) { r += al(9, 20); a += al(-.4, .4); rg.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } rg.stroke(); } }
  rg.globalAlpha = 1; rg.globalCompositeOperation = "source-over";
}

// só anima o que está na tela
if (!calmo) {
  telas.forEach(o => LEVE.anima(o.c, { entra() { o.on = true; o.medir(); }, sai() { o.on = false; }, medir: o.medir, pinta: (T, d) => pintar(o, T, d), solta() { o.c.width = o.c.height = 1; } }));
  LEVE.anima(raio, { pinta: orbe });
}
const surge = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("vis"); surge.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
$$(".rv").forEach(e => surge.observe(e));

const gal = document.getElementById("gal"), meio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("meio", e.isIntersecting)), { root: gal, rootMargin: "0px -42% 0px -42%" });
[...gal.children].forEach(b => meio.observe(b));
const cenas = $$("[data-cena]"), topo = document.querySelector(".top");
const vistas = new Set(), olhar = new IntersectionObserver(es => es.forEach(e => vistas[e.isIntersecting ? "add" : "delete"](e.target)), { rootMargin: "60px 0px" }); cenas.forEach(c => olhar.observe(c));
// lê todas as posições primeiro e só depois escreve, uma vez por quadro
let pede = false; const agenda = () => { if (!pede) { pede = true; requestAnimationFrame(rolar); } };
function rolar() {
  pede = false; const alto = scrollY < 30, V = innerHeight, m = calmo ? [] : [...cenas].map(c => [c, c.getBoundingClientRect()]); topo.classList.toggle("alto", alto);
  for (const [c, r] of m) { if (r.bottom < 0 || r.top > V || !r.height) continue;
    const p = lim(-r.top / Math.max(1, r.height - V)); if (c.matches(".cheio,.fim")) { c.style.setProperty("--v", lim((V - r.top) / (V + r.height)).toFixed(4)); continue; }
    c.style.setProperty("--p", p.toFixed(4));
    if (c.classList.contains("palco")) { c.style.setProperty("--z", (1 + p * .75).toFixed(4)); c.style.setProperty("--q", lim((p - .4) / .35).toFixed(3)); }
    else c.style.setProperty("--z", (1.02 + p * .22).toFixed(4)); }
}
addEventListener("scroll", agenda, { passive: true }); addEventListener("resize", () => { telas.forEach(o => o.on && o.medir()); agenda(); }); addEventListener("hashchange", agenda); rolar();
LEVE.antes(() => { if (Math.abs(mx - ax) + Math.abs(my - ay) < .002) return; ax += (mx - ax) * .09; ay += (my - ay) * .09; for (const c of vistas) { c.style.setProperty("--mx", ax.toFixed(3)); c.style.setProperty("--my", ay.toFixed(3)); } });

// luz da borda segue o mouse; o pódio inclina
if (fino && !calmo) document.addEventListener("pointermove", e => { const a = e.target.closest?.(".vd"); if (!a) return; const r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; a.style.setProperty("--x", x + "px"); a.style.setProperty("--y", y + "px"); if (a.closest(".podio")) { a.style.setProperty("--rx", (x / r.width - .5) * 16); a.style.setProperty("--ry", (.5 - y / r.height) * 12); } }, { passive: true });
document.addEventListener("pointerout", e => { const a = e.target.closest?.(".podio li"); if (a && !a.contains(e.relatedTarget)) { a.style.setProperty("--rx", 0); a.style.setProperty("--ry", 0); } });

const intro = document.getElementById("intro");
intro.onclick = () => intro.remove(); setTimeout(() => intro.remove(), 2900);
if (location.hash && location.hash !== "#inicio") intro.remove();
window.FX = { OURO, LILAS, brilho, al, calmo };
}
