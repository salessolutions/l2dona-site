// Palco das classes e dos pets: figura viva, luz, poder na tela inteira e a barra que desliza.
{
const { al, brilho, calmo } = window.FX, T = (t, x) => { const e = document.createElement(t); e.textContent = x; return e; };
const carregar = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });


function palco(sec, L, op) {
  const $ = q => sec.querySelector(q), cv = $(".cfx"), g = cv.getContext("2d"), nav = $(".fita"), fig = $(".cfig"), F = op.folga;
  let at = -1, vis = false, auto, W = 0, H = 0, ps = [], raios = [], cortes = [], vez = 0, cat;
  const ouroL = brilho("rgba(255,205,120,.95)", "rgba(255,150,50,.25)"), brancoL = brilho("rgba(255,255,255,1)", "rgba(255,255,255,.2)");
  const luz = L.map(c => { const n = parseInt(c.cor.slice(1), 16), r = [n >> 16, n >> 8 & 255, n & 255]; return brilho(`rgba(${r},.95)`, `rgba(${r},.25)`); });
  const fundos = op.fundos; $(".cfundo").append(...fundos.map(f => Object.assign(new Image(), { alt: "", loading: "lazy", src: `img/${f}.webp` })));
  const cf = document.createElement("canvas"); cf.className = "cfr"; fig.after(cf); const fg = cf.getContext("2d"); let nasceu = 0;
  const tela = fig.appendChild(document.createElement("canvas")); tela.setAttribute("role", "img"); let vivo = calmo ? null : Vivo(tela, F), foto = null;
  if (!vivo) { tela.remove(); foto = fig.appendChild(new Image()); }
  nav.append(...L.map((c, i) => { const b = document.createElement("button"), m = document.createElement("i"); b.style.setProperty("--c", c.cor); m.style.backgroundPosition = `${(c.mini ?? i) % op.col * 100 / (op.col - 1)}% ${Math.floor((c.mini ?? i) / op.col) * 100 / (op.lin - 1)}%`; b.append(m, T("span", c.nome)); b.onclick = () => { if (arrastou) return; parar(); trocar(i); }; return b; }));
  const parar = () => clearInterval(auto), alvo = $(".cat");
  function centro(i) { const b = nav.children[i]; nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: calmo ? "auto" : "smooth" }); }
  async function trocar(i) {
    if (i === at) return; at = i; const c = L[i], eu = ++vez; sec.style.setProperty("--cor", c.cor);
    [...$(".cfundo").children].forEach((x, k) => x.classList.toggle("on", k === i % fundos.length));
    [...nav.children].forEach((x, k) => x.setAttribute("aria-pressed", k === i)); centro(i);
    if (alvo) [...alvo.children].forEach(b => b.setAttribute("aria-pressed", b.textContent === c.grupo));
    $(".cn").textContent = c.nome; $(".cr").textContent = c.linha; $(".cd").textContent = c.texto;
    $(".cg").replaceChildren(...c.pares.map(([a, b]) => { const d = document.createElement("div"); d.append(T("dt", a), T("dd", b)); return d; }));
    const x = $(".ctx"); x.classList.remove("tr"); void x.offsetWidth; x.classList.add("tr"); semear(); fig.classList.remove("on");
    if (!vis) { pronto = false; return; } await por(c, eu);
  }
  let rosto = null, chao = [0, 0, 1], caixa = [0, 0, 1, 1], pronto = false, medida = [2 / 3, 1];
  async function por(c, eu) {
    pronto = true; const r = ROSTOS[c.id]; rosto = r;
    try {
      const [im, ti] = await Promise.all([carregar(`img/c-${c.id}.webp`), r?.b && vivo ? carregar(`img/p-${c.id}.webp`) : null, new Promise(k => setTimeout(k, 190))]); if (eu !== vez) return;
      medida = [im.naturalWidth / im.naturalHeight, 1]; tela.setAttribute("aria-label", c.nome);
      if (vivo) vivo.mostrar(im, ti, c.gesto, r?.b ? r : null); else { foto.src = im.src; foto.alt = c.nome; }
      encaixar(); if (op.poder) Auras.nova(im, c.cor); nasceu = performance.now() / 1000; if (vivo) vivo.pinta(nasceu); fig.classList.add("on");
      const p = L[(at + 1) % L.length]; carregar(`img/c-${p.id}.webp`).catch(() => {});
    } catch { pronto = false; }
  }
  function encaixar() {
    const w = fig.clientWidth, h = fig.clientHeight; if (!w) return; const a = medida[0]; let ih = h, iw = h * a; if (iw > w) { iw = w; ih = w / a; }
    let dx = 0; if (rosto?.c) { const max = Math.max(0, (w - iw) / 2 + (W > 760 ? w * .1 : 0)); dx = Math.max(-max, Math.min(max, (rosto.c - .5) * iw)); }
    const s = sec.getBoundingClientRect(), q = fig.getBoundingClientRect(), fx = fig.offsetLeft, fy = fig.offsetTop; chao = [fx + w / 2 - dx + ((rosto?.c ?? .5) - .5) * iw, fy + h - (op.meio ? (h - ih) * .4 : 0) - ih * .02, ih * (rosto?.a ?? .9)]; caixa = [fx + w / 2 - dx, fy + h - (op.meio ? (h - ih) * .4 : 0), iw, ih];
    // o plano da frente só cobre a volta da figura
    const m = Math.ceil(chao[2] * .42 * 2.4), x0 = Math.max(0, Math.floor(chao[0] - m)), lg = Math.min(W, Math.ceil(chao[0] + m)) - x0; if (lg > 0) { cf.style.left = x0 + "px"; cf.style.width = lg + "px"; LEVE.tela(cf, fg, lg, H); fg.translate(-x0, 0); }
    if (!vivo) { Object.assign(foto.style, { width: iw + "px", height: ih + "px" }); return; }
    const k = 1 + 2 * F, e = Math.min(1, 1050 / (ih * k)) * (W > 760 ? 1 : Math.min(devicePixelRatio, 1.6)) * LEVE.gl(); Object.assign(tela.style, { width: iw * k + "px", height: ih * k + "px", right: (w - iw) / 2 + dx - iw * F + "px", bottom: (op.meio ? (h - ih) * .4 : 0) - ih * F + "px" }); vivo.medir(Math.round(iw * k * e), Math.round(ih * k * e));
  }
  const cx = () => W > 760 ? W * op.x : W / 2, cy = () => W > 760 ? H * .46 : Math.min(W, 420) * .72;
  function semear() { raios = []; cortes = []; ps = Array.from({ length: W > 760 ? 90 : 40 }, () => ({ a: al(0, 6.28), r: al(.15, 1), v: al(.3, 1), y: al(0, 1), s: al(4, 20) })); }
  function medir() { W = cv.clientWidth; H = cv.clientHeight; LEVE.tela(cv, g, W, H); semear(); encaixar(); }
  function relampago() { let x = cx() + al(-.24, .24) * W, y = -10; const p = [[x, y]]; while (y < H * .8) { y += al(14, 38); x += al(-26, 26); p.push([x, y]); if (Math.random() < .08) { let a = x, b = y; const q = [[a, b]]; for (let k = 0; k < 7; k++) { a += al(6, 24) * (x > cx() ? 1 : -1); b += al(8, 24); q.push([a, b]); } raios.push({ p: q, t: .3, l: 1 }); } } raios.push({ p, t: .42, l: 2.6 }); }
  function pinta(T, d) {
    fg.clearRect(0, 0, W, H); const p = op.poder && Poderes[op.poder(L[at])] || op.poder && op.explode && null;
    if (op.poder) { const [X, B, A] = chao, o = { q: g, f: fg, W, H, X, B, Y: B - A * .52, R: A * .42, T: Math.max(0, T - nasceu), c: L[at].cor, L: luz[at], O: ouroL, F: brancoL, cx: caixa }; g.clearRect(0, 0, W, H); if (!pronto || !fig.classList.contains("on")) return; for (const k of [g, fg]) { k.globalCompositeOperation = "lighter"; k.lineCap = "round"; } Auras.tras(o, op.poder(L[at])); if (p) p(o); Poderes.troca(o); for (const k of [g, fg]) { k.globalAlpha = 1; k.globalCompositeOperation = "source-over"; } if (p) return; }
    const e = L[at].efeito, c = L[at].cor, S = luz[at], X = cx(), Y = cy(), R = Math.min(W * .3, H * .46); g.clearRect(0, 0, W, H); g.globalCompositeOperation = "lighter";
    if (e === "raio") { if (Math.random() < d * 1.5) relampago(); raios = raios.filter(r => (r.t -= d) > 0); for (const r of raios) { for (const [w, o, k] of [[r.l * 5, .16, c], [r.l, 1, "#fff"]]) { g.globalAlpha = o * Math.min(1, r.t * 4) * (Math.random() < .2 ? .4 : 1); g.strokeStyle = k; g.lineWidth = w; g.beginPath(); r.p.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0], q[1])); g.stroke(); } } if (raios.length) { g.globalAlpha = .12; g.drawImage(S, X - R * 2, Y - R * 2, R * 4, R * 4); } }
    if (e === "corte") { if (Math.random() < d * 1.3) cortes.push({ a: al(-1.1, .5), t: 0, x: X + al(-60, 60), y: Y + al(-40, 90) }); cortes = cortes.filter(k => (k.t += d * 2.3) < 1); for (const k of cortes) { g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.globalAlpha = Math.sin(k.t * 3.14); const z = R * 2.4 * Math.min(1, k.t * 2.4), q = g.createLinearGradient(-R * 1.2, 0, R * 1.2, 0); q.addColorStop(0, "transparent"); q.addColorStop(.5, "#fff"); q.addColorStop(.75, c); q.addColorStop(1, "transparent"); g.fillStyle = q; g.beginPath(); g.moveTo(-R * 1.2, 0); g.quadraticCurveTo(0, -26, -R * 1.2 + z, 0); g.quadraticCurveTo(0, -12, -R * 1.2, 0); g.fill(); g.restore(); } }
    if (e === "luz") for (let i = 0; i < 7; i++) { const a = -.5 + i * .17 + .05 * Math.sin(T * .4 + i * 2), q = g.createLinearGradient(X, -60, X + Math.sin(a) * H, H * .95); q.addColorStop(0, c); q.addColorStop(1, "transparent"); g.globalAlpha = .07 + .05 * Math.sin(T * .8 + i * 1.7); g.fillStyle = q; g.beginPath(); g.moveTo(X - 12, -60); g.lineTo(X + 12, -60); g.lineTo(X + Math.sin(a + .07) * H * 1.1, H); g.lineTo(X + Math.sin(a - .05) * H * 1.1, H); g.fill(); }
    if (e === "runa" || e === "escudo") for (let k = 0; k < 3; k++) { g.save(); g.translate(X, Y + (e === "runa" ? H * .36 : 0)); if (e === "runa") g.scale(1, .26); g.rotate(T * (.12 + k * .08) * (k % 2 ? -1 : 1)); const r = R * (.72 + k * .22); g.globalAlpha = .5 - k * .1; g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, r, 0, 6.29); g.stroke(); g.beginPath(); const n = [6, 8, 24][k]; if (k < 2) for (let i = 0; i <= n; i++) { const a = i * 6.2832 / n * (k ? 3 : 2); g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } else for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * r * (i % 3 ? 1.04 : 1.1), Math.sin(a) * r * (i % 3 ? 1.04 : 1.1)); } g.stroke(); g.restore(); }
    if (e === "agua") for (let k = 0; k < 3; k++) { for (const [w, o] of [[14, .07], [2, .6]]) { g.globalAlpha = o; g.strokeStyle = w > 5 ? c : "#dff5ff"; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 70; i++) { const u = i / 70, a = u * 9 + T * 1.3 + k * 2.1, r = R * (1.05 - u * .45) * (1 + .06 * Math.sin(u * 20 + T * 3)); g[i ? "lineTo" : "moveTo"](X + Math.cos(a) * r, Y + H * .42 - u * H * .8 + Math.sin(a) * r * .22); } g.stroke(); } }
    if (e === "vento") { g.strokeStyle = c; g.lineCap = "round"; for (let k = 0; k < 16; k++) { const u = (T * (.16 + k % 5 * .05) + k * .137) % 1, y = H * (.12 + k * .052), x = X - R * 2.2 + u * R * 4.4; g.globalAlpha = .38 * Math.sin(u * 3.14); g.lineWidth = 1 + k % 3; g.beginPath(); g.moveTo(x, y + 14 * Math.sin(u * 7 + k)); g.quadraticCurveTo(x + R * .3, y - 26 * Math.cos(u * 6 + k), x + R * (.45 + k % 4 * .15), y + 10 * Math.sin(u * 9 + k)); g.stroke(); } }
    const f = e === "fogo", o = e === "sombra", v = e === "vento";
    for (const p of ps) { p.y -= d * (f ? .3 : .11) * p.v * (e === "luz" ? -1 : 1); if (p.y < 0) p.y += 1; if (p.y > 1) p.y -= 1; const a = p.a + T * p.v * (o ? .9 : v ? 1.4 : .35), r = R * 1.25 * p.r * (f ? .55 + .45 * p.y : 1), s = o ? p.s * 7 : f ? p.s * (.35 + p.y) : p.s; g.globalAlpha = (o ? .13 : f ? .95 : .8) * Math.sin(p.y * 3.14); g.drawImage(S, X + Math.cos(a) * r - s / 2, H * p.y - s / 2, s, s); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }
  const entra = () => { vis = true; if (!W) medir(); if (!pronto) por(L[at], ++vez); }, M = "120px 0px";
  if (calmo) new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) entra(); }, { rootMargin: M }).observe(sec);
  else LEVE.anima(sec, { entra, medir, sai() { vis = false; }, pinta(T, d) { pinta(T, d); if (vivo) vivo.pinta(T); }, solta() { vez++; pronto = false; W = 0; fig.classList.remove("on"); cv.width = cv.height = cf.width = cf.height = 1; if (vivo) vivo.solta(); } }, M);
  addEventListener("resize", () => vis ? medir() : W = 0);

  // a barra: setas, arrastar com o mouse, dedo e teclado
  let arrastou = false, x0 = null, s0 = 0;
  nav.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") { x0 = e.clientX; s0 = nav.scrollLeft; } arrastou = false; });
  addEventListener("pointermove", e => { if (x0 === null) return; if (Math.abs(e.clientX - x0) > 6) { arrastou = true; nav.classList.add("arr"); } if (arrastou) nav.scrollLeft = s0 - (e.clientX - x0); });
  addEventListener("pointerup", () => { x0 = null; nav.classList.remove("arr"); setTimeout(() => arrastou = false, 0); }); nav.addEventListener("dragstart", e => e.preventDefault());
  const passo = n => { parar(); trocar((at + n + L.length) % L.length); }; $(".fa").onclick = () => passo(-1); $(".fp").onclick = () => passo(1);
  nav.addEventListener("keydown", e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); passo(n); nav.children[at].focus({ preventScroll: true }); } });
  let tx = null; fig.addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true }); fig.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 46) passo(d < 0 ? 1 : -1); }, { passive: true });
  if (alvo) { alvo.append(...[...new Set(L.map(c => c.grupo))].map(n => T("button", n))); alvo.onclick = e => { if (e.target.matches("button")) { parar(); trocar(L.findIndex(c => c.grupo === e.target.textContent)); } }; }
  trocar(op.inicio || 0); if (!calmo) { auto = setInterval(() => { if (vis && !document.hidden && !sec.matches(":hover")) trocar((at + 1) % L.length); }, op.tempo); }
}
palco(document.getElementById("classes"), CLASSES.map(c => ({ id: c[0], nome: c[1], grupo: c[2], linha: `${c[2]}, ${c[3].toLowerCase()}`, texto: c[5], pares: [["Arma", c[4]], ["Golpes", c[6].join(" e ")]], cor: c[7], efeito: c[8], gesto: c[9] })), { fundos: ["rainha-fundo", "castelo-fundo"], col: 11, lin: 3, folga: .14, x: .71, tempo: 8000, inicio: 8, poder: c => c.id });
// pets que aparecem no fim da faixa; "mini" guarda a posição da figura em mini-pets.webp
const PETS_FIM = ["strider", "hatchling", "lobo", "bufalo", "kooka", "cougar"];
palco(document.getElementById("pets"), PETS.map((c, i) => ({ mini: i, id: c[0], nome: c[1], linha: c[2], texto: c[3], pares: c[4], cor: c[5], efeito: c[6], gesto: c[7] })).sort((a, b) => PETS_FIM.includes(a.id) - PETS_FIM.includes(b.id)), { fundos: ["castelo-fundo", "rainha-fundo"], col: 6, lin: 5, folga: .1, x: .67, tempo: 8000, meio: true });
}
