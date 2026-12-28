// A aura atrás de cada classe: a silhueta que se desprende em luz, a fumaça que sobe e o que voa dentro dela.
// Tudo fica no plano de trás; a figura não é deformada. o = o mesmo palco usado em poderes.js, mais o.cx = [x, base, largura, altura] da figura.
window.Auras = (() => {
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const h = n => { const s = sin(n * 91.7 + 4.1) * 43758.5453; return s - Math.floor(s); };
  const some = (u, a = .16, b = .4) => lim(u / a) * lim((1 - u) / b);
  const tela = (w, h2) => Object.assign(document.createElement("canvas"), { width: w, height: h2 });
  // classe: [o que sobe, segunda cor, fumaça escura 0-1, velocidade]
  const CLASSE = {
    duelist: ["lamina", "#dff0ff", 0, 1.1], dread: ["pedra", "#c98a3a", .5, .7], phoenix: ["penafogo", "#ffd257", .1, 1], hell: ["brasa", "#7a0a0a", .75, .9],
    sagit: ["faisca", "#ffb03c", .15, 1.3], advent: ["lamina", "#7b3ad0", .7, 1], archmage: ["brasa", "#ffc23c", .3, 1.35], soul: ["alma", "#58e08a", .7, .8],
    arcana: ["runa", "#ff9adf", .2, .8], cardinal: ["pena", "#ffffff", 0, .7], hiero: ["runa", "#ff7a2c", .15, .9], templar: ["gota", "#d8f3ff", 0, .8],
    smuse: ["nota", "#fff2c0", 0, .8], wind: ["folha", "#d6fff0", 0, 1.8], moon: ["estrela", "#ffffff", .1, .9], muse: ["gelo", "#e6fbff", 0, .9],
    element: ["estrela", "#ffffff", 0, .8], saint: ["gota", "#ffffff", 0, .7], shilt: ["raio", "#ff3b6a", .7, 1], dancer: ["brasa", "#ff2c5c", .35, 1.3],
    hunter: ["lamina", "#ff3b4a", .8, 1.2], gsent: ["alma", "#d04cff", .75, .9], screamer: ["raio", "#6fe6ff", .5, 1.6], spectral: ["alma", "#4a2cff", .85, .75],
    shils: ["runa", "#9fffe6", .2, 1.2], titan: ["pedra", "#ff8a2c", .6, 1.1], khava: ["faisca", "#6fc0ff", .2, 1.5], domin: ["alma", "#7dff8a", .65, .9],
    doom: ["runa", "#ffd23c", .3, 1], fortune: ["moeda", "#fff0b0", .1, .8], maestro: ["faisca", "#ffd98a", .6, 1]
  };
  // três nuvens de fumaça de verdade: ruído em camadas com a borda se desfazendo
  const nuvem = [1, 2, 3].map(z => {
    const t = 128, c = tela(t, t), g = c.getContext("2d"), d = g.createImageData(t, t);
    const v = (x, y, s) => { const X = Math.floor(x), Y = Math.floor(y), f = x - X, q = y - Y, a = f * f * (3 - 2 * f), b = q * q * (3 - 2 * q), n = (i, j) => h(i * 7.13 + j * 31.7 + s * 3.3 + z * 17); return (n(X, Y) * (1 - a) + n(X + 1, Y) * a) * (1 - b) + (n(X, Y + 1) * (1 - a) + n(X + 1, Y + 1) * a) * b; };
    for (let y = 0; y < t; y++) for (let x = 0; x < t; x++) { let s = 0, k = .5, f = 4 / t; for (let i = 0; i < 4; i++) { s += v(x * f, y * f, i) * k; k /= 2; f *= 2.1; } const r = Math.hypot(x - 64, y - 64) / 64, a = lim((s - .34) * 3.1) * lim(1 - r) ** 1.1, p = (y * t + x) * 4; d.data[p] = d.data[p + 1] = d.data[p + 2] = 255; d.data[p + 3] = a * 255; }
    g.putImageData(d, 0, 0); return c;
  });
  const cor = {}; // nuvem já pintada, guardada por cor
  const pintar = (img, c) => { const t = tela(img.width, img.height), g = t.getContext("2d"); g.drawImage(img, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = c; g.fillRect(0, 0, t.width, t.height); return t; };
  const fumo = c => cor[c] ??= nuvem.map(n => pintar(n, c));
  let vulto = null;
  // guarda o contorno da figura em luz, desfocado, uma vez por troca
  function nova(im, c) {
    const H = 200, m = 46, W = Math.round(H * im.naturalWidth / im.naturalHeight), a = tela(W + m * 2, H + m * 2), g = a.getContext("2d"); g.drawImage(im, m, m, W, H);
    const s = pintar(a, c), b = tela(a.width, a.height), q = b.getContext("2d"); q.globalAlpha = .042;
    for (const r of [4, 10, 18, 27, 37]) for (let i = 0; i < 16; i++) q.drawImage(s, cos((i + r) * TAU / 16) * r, sin((i + r) * TAU / 16) * r);
    vulto = { b, px: (W + m * 2) / W, py: (H + m * 2) / H, m: m / H };
  }
  const linha = (g, p) => { g.beginPath(); p.forEach((q, i) => g[i ? "lineTo" : "moveTo"](q[0], q[1])); };
  const COISA = {
    brasa(g, s, o) { g.drawImage(o.L, -s * .5, -s * .5, s, s); },
    faisca(g, s, o, i, c2) { g.strokeStyle = i % 3 ? c2 : "#fff"; g.lineWidth = 1.6; linha(g, [[0, -s * 1.6], [0, s * .8]]); g.stroke(); g.drawImage(o.L, -s * .4, -s * 2, s * .8, s * .8); },
    lamina(g, s, o, i, c2) { g.rotate(.5); g.fillStyle = i % 2 ? c2 : o.c; linha(g, [[0, -s * 1.7], [s * .16, 0], [0, s * 1.1], [-s * .16, 0]]); g.fill(); },
    pedra(g, s, o, i) { g.globalCompositeOperation = "source-over"; const p = []; for (let k = 0; k < 7; k++) { const a = k * TAU / 7, r = s * (.45 + h(i * 9 + k) * .4); p.push([cos(a) * r, sin(a) * r]); } g.fillStyle = "#3b2a22"; linha(g, p); g.fill(); g.strokeStyle = o.c; g.lineWidth = 1.4; g.stroke(); g.globalCompositeOperation = "lighter"; g.drawImage(o.L, -s, -s, s * 2, s * 2); },
    pena(g, s, o, i, c2) { g.strokeStyle = g.fillStyle = c2; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -s * 1.5); g.quadraticCurveTo(s * .7, -s * .3, 0, s * 1.2); g.quadraticCurveTo(-s * .45, -s * .3, 0, -s * 1.5); g.fill(); linha(g, [[0, s * 1.2], [0, s * 1.7]]); g.stroke(); },
    penafogo(g, s, o, i, c2) { COISA.pena(g, s, o, i, i % 2 ? c2 : o.c); g.drawImage(o.L, -s * 1.3, -s * 1.5, s * 2.6, s * 3); },
    runa(g, s, o, i, c2) { g.rotate(-g.giro); g.strokeStyle = i % 3 ? o.c : c2; g.lineWidth = 1.8; const p = [[-.4, -.9], [.4, -.4], [-.4, 0], [.4, .9], [0, -.9], [0, .9], [-.4, .5]]; linha(g, [0, 1, 2, 3].map(k => p[Math.floor(h(i * 5 + k) * 7)].map(v => v * s))); g.stroke(); linha(g, [[0, -s], [0, s]]); g.stroke(); g.globalAlpha *= .5; g.drawImage(o.L, -s * 1.5, -s * 1.5, s * 3, s * 3); },
    alma(g, s, o, i, c2) { g.rotate(-g.giro); const im = fumo(i % 2 ? c2 : o.c)[i % 3]; for (let k = 5; k--;) { const r = s * (2.1 - k * .3), a = g.globalAlpha; g.globalAlpha = a * (1 - k * .15); g.drawImage(im, sin(o.T * 3 + i + k * .7) * s * .5 * k * .4 - r / 2, k * s * .75 - r / 2, r, r); g.globalAlpha = a; } g.drawImage(o.F, -s * .45, -s * .45, s * .9, s * .9); },
    estrela(g, s, o, i, c2) { g.fillStyle = c2; linha(g, [0, 1, 2, 3, 4, 5, 6, 7].map(k => [cos(k * TAU / 8) * s * (k % 2 ? .13 : 1), sin(k * TAU / 8) * s * (k % 2 ? .13 : 1)])); g.fill(); g.drawImage(o.L, -s, -s, s * 2, s * 2); },
    gota(g, s, o, i, c2) { g.rotate(-g.giro); g.strokeStyle = o.c; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, s * .6, 0, TAU); g.stroke(); g.fillStyle = c2; g.beginPath(); g.ellipse(-s * .22, -s * .24, s * .14, s * .09, -.7, 0, TAU); g.fill(); g.globalAlpha *= .4; g.drawImage(o.L, -s, -s, s * 2, s * 2); },
    gelo(g, s, o, i, c2) { linha(g, [[0, -s * 1.5], [s * .42, -s * .4], [s * .3, s], [-s * .3, s], [-s * .42, -s * .4]]); g.closePath(); g.save(); g.globalAlpha *= .45; g.fillStyle = o.c; g.fill(); g.restore(); g.strokeStyle = c2; g.lineWidth = 1.3; g.stroke(); linha(g, [[0, -s * 1.5], [0, s]]); g.stroke(); },
    folha(g, s, o, i, c2) { g.strokeStyle = i % 2 ? c2 : o.c; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, s * 2.2, -.2, 1.5); g.stroke(); g.fillStyle = "#b9f7a8"; g.beginPath(); g.ellipse(0, 0, s * .8, s * .26, 0, 0, TAU); g.fill(); },
    moeda(g, s, o, i, c2) { const k = Math.abs(cos(o.T * 4 + i)); g.globalCompositeOperation = "source-over"; g.fillStyle = "#e8a92c"; g.strokeStyle = c2; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, s * .62 * k + 1, s * .62, 0, 0, TAU); g.fill(); g.stroke(); g.globalCompositeOperation = "lighter"; },
    nota(g, s, o, i, c2) { g.rotate(-g.giro); g.fillStyle = i % 2 ? c2 : o.c; g.font = `${s * 2}px serif`; g.fillText("♪♫♬"[i % 3], -s * .5, s * .5); g.globalAlpha *= .5; g.drawImage(o.L, -s * 1.3, -s * 1.3, s * 2.6, s * 2.6); },
    raio(g, s, o, i, c2) { const t = Math.floor(o.T * 9) + i; g.strokeStyle = i % 2 ? c2 : o.c; for (const [w, a] of [[5, .25], [1.5, 1]]) { const k = g.globalAlpha; g.globalAlpha = k * a; g.lineWidth = w; linha(g, [0, 1, 2, 3, 4].map(q => [(h(t * 3 + q) - .5) * s * 1.4, (q - 2) * s * .9])); g.stroke(); g.globalAlpha = k; } }
  };
  const TAM = { brasa: 15, faisca: 11, lamina: 17, pedra: 13, pena: 13, penafogo: 14, runa: 14, alma: 26, estrela: 12, gota: 11, gelo: 13, folha: 10, moeda: 14, nota: 13, raio: 22 };
  function sopro(g, im, x, y, r, giro, a) { if (a <= .004) return; g.save(); g.globalAlpha = lim(a); g.translate(x, y); g.rotate(giro); g.drawImage(im, -r, -r, r * 2, r * 2); g.restore(); }
  function tras(o, id) {
    const k = CLASSE[id]; if (!k) return; const [tipo, c2, escuro, vel] = k, { q: g, X, B, R, T } = o, sol = lim(T / .9), fino = o.W < 760, e = fino ? .8 : 1, A = fumo(o.c), Z = fumo(c2);
    if (escuro) { g.globalCompositeOperation = "source-over"; const N = fumo("#07030f"); for (let i = 0; i < (fino ? 7 : 13); i++) { const u = (h(i + 3) + T * .07 * vel) % 1; sopro(g, N[i % 3], X + (h(i + 60) - .5) * R * 2.5 + sin(T * .5 + i) * 18, B - u * R * 2.2, R * (.6 + u * .65), i + T * .12, some(u) * escuro * sol); } g.globalCompositeOperation = "lighter"; }
    // luz de fundo que respira
    const r0 = R * (1.5 + sin(T * 1.7) * .06); g.globalAlpha = .26 * sol; g.drawImage(o.L, X - r0, o.Y - r0, r0 * 2, r0 * 2);
    // a silhueta se solta do corpo em ondas e sobe
    if (vulto) { const [x, y, w, a] = o.cx, w2 = w * vulto.px, a2 = a * vulto.py, pe = y + a * vulto.m; g.globalAlpha = (.34 + sin(T * 2.3) * .08) * sol; g.drawImage(vulto.b, x - w2 / 2, pe - a2, w2, a2);
      for (let i = 0; i < 4; i++) { const u = (i / 4 + T * .3 * vel) % 1, s = 1 + u * .1; g.globalAlpha = lim(u * 5) * (1 - u) ** 1.3 * .3 * sol; g.drawImage(vulto.b, x - w2 * s / 2 + sin(T * 2 + i * 2) * 7 * u, pe - a2 * (1 + u * .34), w2 * s, a2 * (1 + u * .2)); } }
    // fumaça de luz subindo dos dois lados
    for (let i = 0, n = fino ? 18 : 34; i < n; i++) { const u = (h(i) + T * (.09 + h(i + 30) * .08) * vel) % 1, l = i % 2 ? 1 : -1, x = X + l * R * (.3 + h(i + 11) * 1.05) * (1 - u * .3) + sin(T * .8 + i * 1.7) * R * .09; sopro(g, (i % 3 ? A : Z)[i % 3], x, B - u * R * 2.35, R * (.38 + u * .62) * e, i * 2 + T * .25 * l, some(u, .16, .5) * .44 * sol); }
    // névoa no chão, um pouco dela na frente para a figura entrar na cena
    for (let i = 0; i < 9; i++) { const u = (h(i + 80) + T * .045) % 1; sopro(i % 4 ? g : o.f, (i % 2 ? A : Z)[i % 3], X + (u - .5) * R * 3.4, B - R * .02, R * .55, i, some(u, .3, .3) * (i % 4 ? .5 : .22) * sol); }
    // o que voa dentro da aura, próprio de cada skill
    const t = TAM[tipo] * R / 260, fn = COISA[tipo];
    for (let i = 0, n = fino ? 15 : tipo === "alma" || tipo === "raio" ? 18 : 30; i < n; i++) {
      const u = (h(i + 200) + T * (.1 + h(i + 230) * .12) * vel) % 1, l = i % 2 ? 1 : -1, x = X + l * R * (.34 + h(i + 260) * .95) + sin(T * 1.3 + i * 2.1) * R * .1, y = B + 6 - u * R * 2.4, gg = i % 8 === 7 ? o.f : g, s = t * (.55 + h(i + 290) * .9) * e;
      gg.save(); gg.translate(x, y); gg.giro = (h(i + 320) - .5) * 2 + T * (h(i + 350) - .5) * 1.6; gg.rotate(gg.giro); gg.globalAlpha = some(u, .12, .35) * .95 * sol; fn(gg, s, o, i, c2); gg.restore();
    }
    g.globalAlpha = 1;
  }
  return { nova, tras, CLASSE };
})();
