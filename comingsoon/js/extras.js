// Trailer, música, kits, mapa dos castelos, Hall dos Heróis e streamers.
{
const C = CONFIG, { esc, avisar } = SITE, { al, brilho, calmo, OURO, LILAS } = window.FX, $ = i => document.getElementById(i), seg = matchMedia("(max-width:760px)").matches;
const real = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
const ver = (el, f, m = "0px") => new IntersectionObserver(e => f(e[0].isIntersecting), { rootMargin: m }).observe(el);

// ---- trailer e música: um nunca toca por cima do outro
const cena = $("cvid"), filme = $("tvid"), som = $("som"); let musica = null, ligada = false, alvo = 0, fade;
if (!calmo && !seg) ver(cena, on => { if (on) { if (!cena.src) cena.src = cena.dataset.src; cena.play().catch(() => {}); } else cena.pause(); });
function volume(v) { alvo = v; clearInterval(fade); if (!musica) return; if (v) musica.play().catch(e => { if (e.name === "NotSupportedError") marca(false); }); const passo = (v && musica.currentTime < 1) ? .04 : .012; fade = setInterval(() => { const d = alvo - musica.volume; musica.volume = Math.max(0, Math.min(1, musica.volume + Math.sign(d) * Math.min(passo, Math.abs(d)))); if (Math.abs(alvo - musica.volume) < .002) { clearInterval(fade); if (!alvo) musica.pause(); } }, 60); }
function marca(on) { ligada = on; som.setAttribute("aria-pressed", on); som.setAttribute("aria-label", on ? "Desligar a música" : "Ligar a música"); }
function tocar(on) { if (on && !musica) { musica = new Audio("som/elfica.mp3?v=flauta"); musica.loop = true; musica.volume = 0; musica.preload = "auto"; musica.currentTime = 0; } marca(on); volume(on ? .22 : 0); }
som.onclick = () => tocar(!(ligada && musica && !musica.paused));
// o site abre sempre com o som ligado. Se o navegador barrar o som antes do primeiro toque, a porta de entrada libera
function porta() {
  const d = document.createElement("dialog"); d.id = "porta"; d.setAttribute("aria-label", "Entrada do L2DONA");
  d.innerHTML = `<div><b class="ouro">L2DONA</b><p>INTERLUDE 200x</p><button class="btn o" autofocus>Entrar</button></div>`;
  document.body.append(d); d.showModal();
  const abre = () => { if (d.classList.contains("sai")) return; tocar(true); SITE.entrou = performance.now(); d.classList.add("sai"); setTimeout(() => { d.close(); d.remove(); }, calmo ? 0 : 900); };
  d.onclick = abre; d.addEventListener("cancel", e => { e.preventDefault(); abre(); });
}
function abreSom() {
  if (document.hidden) return document.addEventListener("visibilitychange", abreSom, { once: true });
  tocar(true); musica.play().catch(e => { if (e.name === "NotAllowedError" && !tocando) porta(); });
  // reserva: se ainda assim estiver barrado (saída pela tecla Esc), o primeiro toque na página liga
  const toque = e => { if (e.key === "Escape") return; if (ligada && !tocando && musica.paused && !e.target.closest?.("#som,[data-tr],#trailer")) volume(.22); if (!musica.paused) for (const n of ["click", "keydown"]) removeEventListener(n, toque); };
  for (const n of ["click", "keydown"]) addEventListener(n, toque);
}
const cine = $("trailer"), ctl = { p: $("tp"), t: $("tt"), m: $("tm"), v: $("tv") }; let tocando = false, some, arrasta = false; abreSom();
document.addEventListener("visibilitychange", () => { if (document.hidden && tocando) filme.pause(); if (ligada && !tocando) volume(document.hidden ? 0 : .22); });
// o trailer toca na própria seção: preenche a tela e nunca corta mais que as beiradas, para legenda e logo caberem
function encaixa() { const w = cine.clientWidth, h = cine.clientHeight, k = 1920 / 804, l = Math.min(Math.max(w, h * k), w / .84); filme.style.width = Math.ceil(l) + "px"; filme.style.height = Math.ceil(l / k) + "px"; cine.style.setProperty("--fh", Math.ceil(l / k) + "px"); }
function mostra() { cine.classList.add("mexeu"); clearTimeout(some); some = setTimeout(() => { if (!filme.paused && !ctl.v.matches(":focus-visible") && !ctl.t.matches(":focus-visible")) cine.classList.remove("mexeu"); }, 2200); }
function comeca() {
  document.querySelectorAll("dialog[open]").forEach(d => d.close()); if (!filme.src) filme.src = filme.dataset.src;
  clearInterval(fade); if (musica) musica.pause(); tocando = true; LEVE.parar(true); encaixa(); cine.classList.add("toca"); filme.currentTime = 0; filme.play().catch(() => {}); mostra();
  const r = cine.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - Math.max(0, (innerHeight - r.height) / 2), behavior: calmo ? "auto" : "smooth" }); setTimeout(() => ctl.p.focus({ preventScroll: true }), 60);
}
function termina() { if (!tocando) return; tocando = false; LEVE.parar(false); filme.pause(); cine.classList.remove("toca", "mexeu"); if (ligada) volume(.22); }
document.querySelectorAll("[data-tr]").forEach(b => b.onclick = comeca);
const alterna = () => { filme.paused ? filme.play().catch(() => {}) : filme.pause(); mostra(); };
ctl.p.onclick = filme.onclick = alterna; $("tx").onclick = termina; filme.addEventListener("ended", termina);
ctl.m.onclick = () => { filme.muted = !filme.muted; mostra(); }; ctl.v.oninput = () => { filme.volume = ctl.v.value / 100; filme.muted = !+ctl.v.value; mostra(); };
ctl.t.oninput = () => { arrasta = true; if (filme.duration) filme.currentTime = ctl.t.value / 1000 * filme.duration; mostra(); }; ctl.t.onchange = () => arrasta = false;
filme.addEventListener("volumechange", () => { cine.classList.toggle("mudo", filme.muted || !filme.volume); ctl.m.setAttribute("aria-label", filme.muted ? "Ligar o som" : "Tirar o som"); });
for (const e of ["play", "pause"]) filme.addEventListener(e, () => { cine.classList.toggle("parado", filme.paused); ctl.p.setAttribute("aria-label", filme.paused ? "Continuar" : "Pausar"); mostra(); });
filme.addEventListener("timeupdate", () => { if (!arrasta && filme.duration) { ctl.t.value = filme.currentTime / filme.duration * 1000; ctl.t.style.setProperty("--p", ctl.t.value / 10 + "%"); } });
cine.addEventListener("pointermove", () => tocando && mostra()); addEventListener("resize", () => tocando && encaixa());
addEventListener("keydown", e => { if (!tocando) return; if (e.key === "Escape") termina(); if (e.key === " " && !e.target.closest("button,input")) { e.preventDefault(); alterna(); } });
new IntersectionObserver(e => { if (tocando && !e[0].isIntersecting) filme.pause(); }, { threshold: .15 }).observe(cine);

// ---- armas de partículas dos kits: cada nível soma efeitos ao anterior
const K = C.kits;
const item = (nome, v, j) => {
  const q = Array.isArray(v) ? v[0] + " " : "", d = Array.isArray(v) ? v[1] : v;
  return `<li class="${v ? "" : "nao"}"><b style="background-position:${j * 100 / (K.itens.length - 1)}% 0" aria-hidden="true"></b><span>${esc(q + nome)}${v ? "" : `<i class="so"> (não incluído)</i>`}</span>${v ? d === 1 ? `<em class="ok"><i class="so">incluído</i></em>` : `<em>${esc(d)}</em>` : ""}</li>`;
};
const fim = new Date(K.ate), promo = fim > Date.now() ? `<p class="pz">Promoção até ${fim.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit" })} às ${fim.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit" })}</p>` : "";
$("kg").innerHTML = K.lista.map((k, i) => `<article class="kit k${i + 1}" data-n="${i + 1}"><canvas aria-hidden="true"></canvas><div class="bau"><i role="img" aria-label="Baú do kit ${esc(k.nome)}"></i></div>${k.selo ? `<span class="selo">${esc(k.selo)}</span>` : ""}<h3 class="ouro">${esc(k.nome)}</h3><p class="fr">${esc(k.frase)}</p><ul>${K.itens.map((t, j) => item(t, k.tem[j], j)).join("")}</ul><div class="pr"><s>${real(k.de)}</s><em>-${Math.round((1 - k.por / k.de) * 100)}%</em><strong><small>R$</small>${k.por.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</strong></div>${promo}<button class="btn ${i > 1 ? "o" : ""}">Comprar ${esc(k.nome)}</button></article>`).join("");
$("kn").textContent = K.exemplo ? "Itens, preços e prazo de exemplo. A compra está desligada nesta prévia." : "A compra está desligada nesta prévia.";
$("kg").onclick = e => { if (e.target.closest(".btn")) avisar("Em breve. As compras abrem junto com o servidor."); };
const VERM = brilho("rgba(255,190,140,.95)", "rgba(255,70,50,.3)");
let mira = -1; const vezes = { t: 0, i: 0 };
const kits = [...$("kg").children].map((el, i) => {
  const n = i + 1, cv = el.querySelector("canvas"), g = cv.getContext("2d"), o = { on: false, w: 0, h: 0, k: 0, ab: 0, vv: 0, ps: [], rs: [], bs: [], ms: [], onda: 1 }, bau = el.querySelector(".bau"), im = bau.firstChild; let qd = -1;
  o.medir = () => { o.w = cv.clientWidth; o.h = cv.clientHeight; o.s = LEVE.tela(cv, g, o.w, o.h); const m = g.createRadialGradient(0, 0, .58, 0, 0, 1); m.addColorStop(0, "#000"); m.addColorStop(1, "transparent"); o.borda = m; o.ps = Array.from({ length: [12, 28, 46, 74][i] * (seg ? .7 : 1) }, () => ({ a: al(0, 6.28), r: al(.1, 1), v: al(.35, 1), y: al(0, 1), s: al(4, 9 + n * 4) })); };
  ver(el, on => { o.on = on; if (on && !o.w) o.medir(); }, "80px"); new IntersectionObserver((e, w) => { if (e[0].isIntersecting) { im.style.backgroundImage = `url(img/bau-${n}.webp)`; w.disconnect(); } }, { rootMargin: "700px 0px" }).observe(el);
  el.onpointerenter = e => { mira = i; }; el.onpointerleave = () => { if (mira === i) mira = -1; };
  // o que salta quando a tampa abre: moedas e fagulhas, mais a cada nível
  o.solta = (X, Y, R) => { const q = seg ? .6 : 1; for (let j = 0; j < [8, 16, 30, 54][i] * q; j++) o.ms.push({ x: X + al(-.5, .5) * R, y: Y, vx: al(-1, 1) * R * (.5 + n * .16), vy: -R * al(1.5, 2.2 + n * .28), a: al(0, 6), w: al(5, 14), s: al(3.5, 5 + n), t: al(1.1, 1.9) }); for (let j = 0; j < [18, 34, 60, 110][i] * q; j++) { const a = al(-2.9, -.24), v = R * al(.6, 1.5 + n * .4); o.bs.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: al(5, 12 + n * 4), t: al(.5, 1.5), l: Math.random() < .5 }); } o.onda = 0; };
  o.pinta = (T, d) => {
    const X = o.w / 2, Y = 120 + bau.offsetTop + bau.offsetHeight * .66, R = Math.min(o.w * .3, 170), abre = mira === i || (mira < 0 && vezes.i === i && vezes.t > .5 && vezes.t < 3.4);
    o.k += ((abre ? 1 : 0) - o.k) * Math.min(1, d * 4); const antes = o.ab; o.vv += ((abre ? 1 : 0) - o.ab) * d * 70 - o.vv * d * 11; o.ab = Math.max(0, Math.min(1.02, o.ab + o.vv * d)); const fq = Math.max(0, Math.min(7, Math.round(o.ab * 7))); if (fq !== qd) { qd = fq; im.style.backgroundPositionY = fq * 100 / 7 + "%"; }
    if (antes < .45 && o.ab >= .45 && abre) { o.solta(X, Y - R * .1, R); if (n === 4) { el.classList.remove("abriu"); void el.offsetWidth; el.classList.add("abriu"); } }
    const f = 1 + o.k * .6, S = n === 4 ? VERM : n === 3 ? OURO : LILAS;
    g.clearRect(0, 0, o.w, o.h); g.globalCompositeOperation = "lighter";
    if (n > 1) { const z = R * (1.7 + n * .32) * (1 + .06 * Math.sin(T * 1.8)) * f; g.globalAlpha = (.16 + n * .07) * (1 + .3 * Math.sin(T * 1.8)); g.drawImage(S, X - z, Y - z, z * 2, z * 2); }
    if (n > 2) for (let k = 0; k < n * 4; k++) { const a = k * 6.2832 / (n * 4) + T * .13 * (k % 2 ? 1 : -.6), L = R * (1.5 + .3 * Math.sin(T + k * 2)) * f, q = g.createLinearGradient(X, Y, X + Math.cos(a) * L, Y + Math.sin(a) * L); q.addColorStop(0, n === 4 ? "rgba(255,150,90,.5)" : "rgba(255,214,130,.42)"); q.addColorStop(1, "transparent"); g.globalAlpha = .55 + .35 * Math.sin(T * 1.3 + k); g.fillStyle = q; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a - .075) * L, Y + Math.sin(a - .075) * L); g.lineTo(X + Math.cos(a + .075) * L, Y + Math.sin(a + .075) * L); g.fill(); }
    if (n > 2) for (let k = 0; k < n - 2; k++) { g.save(); g.translate(X, Y + R * .52); g.scale(1, .24); g.rotate(T * (k ? -.4 : .3)); g.globalAlpha = .75; g.strokeStyle = n === 4 && k ? "#ff7a4a" : "#f3d490"; g.lineWidth = 2; const r = R * (1.02 + k * .2); g.setLineDash([r * .5, r * .12]); g.beginPath(); g.arc(0, 0, r, 0, 6.29); g.stroke(); g.restore(); }
    if (n === 4) {
      const q = g.createLinearGradient(0, Y + 20, 0, 0); q.addColorStop(0, "rgba(255,170,90,.42)"); q.addColorStop(1, "transparent"); g.globalAlpha = .75 + .25 * Math.sin(T * 3); g.fillStyle = q; const l = R * .46 * f; g.beginPath(); g.moveTo(X - l * .7, Y); g.lineTo(X - l * 1.3, 0); g.lineTo(X + l * 1.3, 0); g.lineTo(X + l * .7, Y); g.fill();
      for (let k = 0; k < 7; k++) { const a = T * .7 + k * .8976, z = Math.sin(a), x = X + Math.cos(a) * R * 1.12, y = Y + z * R * .3 - 12 + 7 * Math.sin(T * 2 + k), e = 8 + 3 * z; g.save(); g.translate(x, y); g.rotate(a * 1.4); g.globalAlpha = .6 + .35 * z; g.fillStyle = k % 2 ? "#ffd98a" : "#ff6a5a"; g.beginPath(); g.moveTo(0, -e * 1.7); g.lineTo(e * .6, 0); g.lineTo(0, e * 1.7); g.lineTo(-e * .6, 0); g.fill(); g.restore(); }
      if (Math.random() < d * (1.1 + o.k * 5)) { let a = al(0, 6.28), r = R * .35; const p = [[X + Math.cos(a) * r, Y + Math.sin(a) * r * .7]]; while (r < R * 1.5) { r += al(10, 24); a += al(-.3, .3); p.push([X + Math.cos(a) * r, Y + Math.sin(a) * r * .8]); } o.rs.push({ p, t: .3 }); }
      o.rs = o.rs.filter(r => (r.t -= d) > 0); for (const r of o.rs) for (const [w, c, b] of [[7, "#ff6a3c", .25], [1.6, "#fff", 1]]) { g.globalAlpha = b * r.t * 3.3; g.lineWidth = w; g.strokeStyle = c; g.beginPath(); r.p.forEach((q, j) => g[j ? "lineTo" : "moveTo"](...q)); g.stroke(); }
    }
    if (o.ab > .1) { // coluna de luz saindo do baú
      const L = R * (1.5 + n * .32) * o.ab, B = R * .62, C1 = ["255,205,130", "165,120,255", "255,214,130", "255,150,90"][i], q = g.createLinearGradient(0, Y, 0, Y - L); q.addColorStop(0, `rgba(${C1},${.4 + n * .1})`); q.addColorStop(.4, `rgba(${C1},${.13 + n * .035})`); q.addColorStop(1, `rgba(${C1},0)`); g.fillStyle = q;
      for (let k = 0; k < 2 + n; k++) { const c = Math.sin(T * (.7 + k * .23) + k * 1.9) * .5, w = .32 + .2 * Math.sin(T * 1.3 + k); g.globalAlpha = o.ab * (.42 + .2 * Math.sin(T * 2.1 + k * 2.3)); g.beginPath(); g.moveTo(X + (c - w) * B, Y); g.lineTo(X + (c * 1.9 - w * 2) * B * 1.25, Y - L); g.lineTo(X + (c * 1.9 + w * 2) * B * 1.25, Y - L); g.lineTo(X + (c + w) * B, Y); g.fill(); }
      const z = R * (1 + n * .16) * o.ab * (1 + .07 * Math.sin(T * 5)); g.globalAlpha = .5 * o.ab; g.drawImage(S, X - z, Y - z * .8, z * 2, z * 1.3); }
    if (o.onda < 1) { o.onda += d * 1.5; const r = R * (.3 + o.onda * (1 + n * .22)); g.globalAlpha = Math.max(0, 1 - o.onda) * (.3 + n * .15); g.strokeStyle = ["#ffdf9a", "#c5a5ff", "#ffe29a", "#ff9a6a"][i]; g.lineWidth = 1 + n * (1 - o.onda) * 1.6; g.beginPath(); g.ellipse(X, Y, r, r * .42, 0, 0, 6.29); g.stroke(); }
    o.bs = o.bs.filter(b => (b.t -= d) > 0); for (const b of o.bs) { b.x += b.vx * d; b.y += b.vy * d; b.vx *= 1 - d * 1.6; b.vy = b.vy * (1 - d * 1.6) + 30 * d; const s = b.s * Math.min(1, b.t * 1.6); g.globalAlpha = Math.min(1, b.t * 1.8); g.drawImage(b.l ? S : OURO, b.x - s / 2, b.y - s / 2, s, s); }
    g.globalCompositeOperation = "source-over"; o.ms = o.ms.filter(m => (m.t -= d) > 0); for (const m of o.ms) { m.x += m.vx * d; m.y += m.vy * d; m.vy += R * 3.9 * d; m.a += m.w * d; const c = Math.cos(m.a), s = m.s; g.globalAlpha = Math.min(1, m.t * 3); g.fillStyle = c > 0 ? "#ffd772" : "#c98a2e"; g.beginPath(); g.ellipse(m.x, m.y, s, Math.max(1, s * Math.abs(c)), m.a * .3, 0, 6.29); g.fill(); g.strokeStyle = "#fff1c4"; g.lineWidth = .8; g.stroke(); } g.globalCompositeOperation = "lighter";
    for (const [j, p] of o.ps.entries()) { p.y -= d * (.12 + n * .05) * p.v * f; if (p.y < 0) p.y += 1; const t = Math.sin(p.y * 3.14), r = R * 1.15 * p.r * (n === 4 ? .35 + .65 * p.y : 1), s = p.s * (n === 4 ? .4 + p.y : 1); g.globalAlpha = t * (.45 + n * .13); g.drawImage(n > 2 && j % 3 ? (n === 4 ? VERM : OURO) : n < 2 ? OURO : LILAS, X + Math.cos(p.a + T * p.v * .5) * r - s / 2, Y + R * .7 - (1 - p.y) * R * (1.3 + n * .22) - s / 2, s, s); }
    // a borda some aqui dentro, sem máscara por cima da página
    g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; g.setTransform(o.s * o.w / 2, 0, 0, o.s * o.h / 2, o.s * o.w / 2, o.s * o.h / 2); g.fillStyle = o.borda; g.fillRect(-1, -1, 2, 2); g.setTransform(o.s, 0, 0, o.s, 0, 0); g.globalCompositeOperation = "source-over";
  };
  return o;
});
if (!calmo) {
  // o baú da vez anda a 30 quadros por segundo; os que esperam, à metade
  LEVE.anima($("kg"), { medir() { kits.forEach(o => o.on && o.medir()); }, solta() { kits.forEach((o, i) => { o.w = 0; $("kg").children[i].querySelector("canvas").width = 1; }); }, pinta(T, d) {
    vezes.t += d; if (vezes.t > 3.9) { vezes.t = 0; let k = 4; do vezes.i = (vezes.i + 1) % kits.length; while (!kits[vezes.i].on && --k); }
    kits.forEach((o, i) => { if (!o.on || !o.w) return; o.d = (o.d || 0) + d; if (o.d < .05 && mira !== i && vezes.i !== i && o.k < .05 && !o.ms.length) return; const s = Math.min(.07, o.d); o.d = 0; o.pinta(T, s); });
  } }, "80px 0px");
  addEventListener("resize", () => kits.forEach(o => o.on ? o.medir() : o.w = 0));
}

// ---- mapa vivo
const brasao = c => { const k = C.clas[c] || "#cfc5e0"; return `<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2l16 5v15c0 11-7 18-16 22C11 40 4 33 4 22V7z" fill="${k}" fill-opacity=".22" stroke="${k}" stroke-width="2"/><text x="20" y="28" text-anchor="middle" font-family="Cinzel,serif" font-size="18" font-weight="600" fill="${k}">${esc((c || "?")[0])}</text></svg>`; };
function proximaSiege() { const s = C.siege, [h, m] = s.hora.split(":").map(Number), ab = C.abertura ? new Date(C.abertura) : new Date(), d = new Date(ab - 108e5), a = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h + 3, m)); while (new Date(a - 108e5).getUTCDay() !== s.dia || a <= ab) a.setUTCDate(a.getUTCDate() + 1); while (a < Date.now()) a.setUTCDate(a.getUTCDate() + 7 * s.semanas); return a; }
const sg = proximaSiege(); let cs = 4;
$("pinos").innerHTML = C.castelos.map((c, i) => `<button data-i="${i}" style="left:${c[1]}%;top:${c[2]}%;--k:${C.clas[c[3]] || "#cfc5e0"}"><i></i><span>${esc(c[0])}</span></button>`).join("");
function castelo(i) { cs = i; const c = C.castelos[i], n = C.castelos.filter(x => x[3] === c[3]).length; [...$("pinos").children].forEach((b, k) => b.setAttribute("aria-pressed", k === i));
  $("mp").innerHTML = `<h3 class="ouro">${esc(c[0])}</h3><div class="dn">${brasao(c[3])}<div><small>Dono</small><b style="color:${C.clas[c[3]] || "#fff"}">${esc(c[3] || "Sem dono")}</b><span>${c[3] ? n + (n > 1 ? " castelos no mapa" : " castelo no mapa") : "Esperando o primeiro clã"}</span></div></div><p class="sg">Próxima siege</p><p class="sd"><b>${sg.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</b><span id="sfal"></span></p>${C.donosExemplo ? `<p class="nota">Donos de exemplo até a primeira siege.</p>` : ""}`; falta(); }
function falta() { const s = Math.max(0, (sg - Date.now()) / 1000), e = $("sfal"); if (e) e.textContent = `Faltam ${Math.floor(s / 86400)} dias, ${Math.floor(s / 3600 % 24)} h e ${Math.floor(s / 60 % 60)} min`; }
$("pinos").onclick = e => { const b = e.target.closest("button"); if (b) castelo(+b.dataset.i); }; castelo(cs); setInterval(falta, 30000);

// ---- Hall dos Heróis
let hr = 2; const N = C.herois.length;
$("est").innerHTML = C.herois.map((h, i) => `<button data-i="${i}" aria-label="Ver ${esc(h[1])}"><i class="fx1"></i><img src="img/h-${h[0]}.webp" alt="Estátua de ${esc(h[2])}" loading="lazy"><b class="ped">${esc(h[1])}</b></button>`).join("");
function heroi(i) { hr = i; const h = C.herois[i]; [...$("est").children].forEach((b, k) => { let d = (k - i + N) % N; if (d > N / 2) d -= N; b.style.setProperty("--d", d); b.style.setProperty("--a", Math.abs(d)); b.classList.toggle("on", !d); }); $("hq").innerHTML = `<h3>${esc(h[1])}</h3><p>${esc(h[2])}, clã ${esc(h[3])}</p><strong class="ouro">${h[4]} vitórias na Olimpíada</strong>`; }
heroi(hr); $("est").onclick = e => { const b = e.target.closest("button"); if (b) { clearInterval(hrel); heroi(+b.dataset.i); } };
let hrel, hv = false; ver($("hall"), on => hv = on); if (!calmo) hrel = setInterval(() => { if (hv && !$("hall").matches(":hover")) heroi((hr + 1) % N); }, 6000);
$("hn").textContent = C.heroisExemplo ? "Heróis de exemplo. Os primeiros de verdade saem no fim da primeira Olimpíada." : "";

// ---- streamers
const M = C.streamers;
$("smt").innerHTML = `<h3>Metas da live${M.exemplo ? ` <span class="tag">Exemplo</span>` : ""}</h3>` + M.metas.map(m => `<div class="me"><p><span>${esc(m[0])}</span><b>${esc(m[1])}</b></p><i><u style="--w:${m[2]}%"></u></i></div>`).join("");
$("scn").innerHTML = M.canais.map(c => `<div class="cn1"><span class="mi" style="background-image:url(img/${c[4]}-p.webp)"></span><div><b>${esc(c[0])}</b><small>${esc(c[2])}</small></div><p><em>Ao vivo</em>${c[3]} no ${esc(c[1])}</p></div>`).join("");
$("sn").textContent = M.exemplo ? "Canais, público e metas de exemplo." : ""; $("sins").onclick = () => avisar("Em breve. A inscrição de streamers abre junto com o servidor.");
const pz = () => { const s = (new Date(K.ate) - Date.now()) / 1000; $("kpz").textContent = s > 0 ? `Preço de lançamento até ${new Date(K.ate).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo", day: "numeric", month: "long" })}. Faltam ${Math.floor(s / 86400)} dias.` : "Escolha como você quer começar."; }; pz();
}
