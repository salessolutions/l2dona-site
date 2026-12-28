// Economia: um relógio só para todas as animações. Desenha apenas o que está na tela, para de vez quando
// nada se move, devolve a memória do que ficou para trás e baixa a resolução dos efeitos se o PC não acompanhar.
window.LEVE = (() => {
  const itens = [], passos = [], ESC = [.7, .56, .45], GL = [1, .82, .66];
  let nivel = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 2 ? 1 : 0, ligado = false, ant = 0, soma = 0, n = 0, lentos = 0, pausa = false, up = 0;
  function quadro(t) {
    const vivos = itens.filter(i => i.on); if (!vivos.length || document.hidden || pausa) { ligado = false; return; }
    requestAnimationFrame(quadro); medirRitmo(t - ant); ant = t;
    if (t - up >= 30) { up = t; for (const f of passos) f(); }
    const maior = Math.max(...vivos.map(i => i.area));
    for (const i of vivos) { if (i.area <= i.folga) continue; /* só carregado, ainda fora da tela */ const meta = i.area < maior * .6 ? 62 : 30; if (t - i.u < meta) continue; const d = Math.min(.07, (t - i.u) / 1000); i.u = t; i.pinta(t / 1000, d); }
  }
  // média de 45 quadros: duas seguidas abaixo de 30 por segundo e a resolução dos efeitos desce um degrau
  function medirRitmo(dt) { if (dt > 400 || dt <= 0) return; soma += dt; if (++n < 45) return; lentos = soma / n > 33 ? lentos + 1 : 0; soma = n = 0; if (lentos > 1 && nivel < 2) { nivel++; lentos = 0; for (const i of itens) if (i.on) i.medir?.(); } }
  function ligar() { if (ligado || pausa || document.hidden) return; ligado = true; ant = performance.now(); soma = n = 0; requestAnimationFrame(quadro); }
  // op: pinta(T, d), entra, sai, medir (ao mudar a resolução) e solta (4 s depois de sair da tela)
  function anima(el, op, margem = "0px") {
    const i = { on: false, u: 0, area: 0, folga: parseInt(margem) ? parseInt(margem) + 2 : 0, ...op }; let fim; itens.push(i);
    new IntersectionObserver(es => { const e = es[es.length - 1]; i.area = e.intersectionRect.height; if (e.isIntersecting === i.on) return; i.on = e.isIntersecting; clearTimeout(fim); if (i.on) { i.u = performance.now() - 40; i.entra?.(); ligar(); } else { i.sai?.(); if (i.solta) fim = setTimeout(i.solta, 4000); } }, { rootMargin: margem, threshold: [0, .05, .1, .15, .2, .25, .3, .4, .6, .8, 1] }).observe(el);
    return i;
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) ligar(); });
  // 2D com menos pontos por dentro e o mesmo tamanho na tela
  const tela = (c, g, w, h) => { const s = ESC[nivel]; c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s)); g.setTransform(s, 0, 0, s, 0, 0); return s; };
  // seções longe da tela: animações paradas e camadas soltas
  const longe = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("fora", !e.isIntersecting)), { rootMargin: "250px 0px" });
  document.querySelectorAll("#v-inicio>*,#fim").forEach(e => longe.observe(e));
  return { anima, tela, antes: f => passos.push(f), gl: () => GL[nivel], parar(v) { pausa = v; if (!v) ligar(); }, get nivel() { return nivel; } };
})();
