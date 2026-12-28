{
const C = CONFIG, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const num = n => n.toLocaleString("pt-BR");
let tmr;
function avisar(t) { const a = $("aviso"); (document.querySelector("dialog[open]") || document.body).append(a); a.textContent = t; a.hidden = false; clearTimeout(tmr); tmr = setTimeout(() => a.hidden = true, 4500); }

// conteúdo
$("inf").innerHTML = C.info.map(([t, l]) => `<div><h2 class="ouro">${esc(t)}</h2><dl>${l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div>`).join("");
const lutas = C.recursos.filter(r => r[3]); let lt = 0, lrel;
$("lfundos").innerHTML = lutas.map(r => `<img src="img/${r[3]}.webp" alt="" loading="lazy" style="object-position:${r[4]}">`).join("");
$("labas").innerHTML = lutas.map((r, i) => `<button data-i="${i}">${esc(r[0])}${r[2] ? `<span class="tag">${esc(r[2])}</span>` : ""}</button>`).join("");
function luta(i) { lt = i; all("#lfundos img").forEach((x, k) => x.classList.toggle("on", k === i)); all("#labas button").forEach((x, k) => x.setAttribute("aria-pressed", k === i)); $("ltxt").textContent = lutas[i][1]; }
luta(0); $("labas").onclick = e => { const b = e.target.closest("button"); if (b) { clearInterval(lrel); luta(+b.dataset.i); } };
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) lrel = setInterval(() => { if (!$("luta").matches(":hover")) luta((lt + 1) % lutas.length); }, 6000);
const ic = ["M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z", "M20 12a8 8 0 1 1-3-6.200M20 3v4h-4M12 8v4l3 2", "M12 3c3 2 5 2 8 2 0 8-2 13-8 16C6 18 4 13 4 5c3 0 5 0 8-2z", "M4 10h16l-1-5H5zM5 10v10h14V10M10 20v-6h4v6"];
$("min").innerHTML = C.recursos.filter(r => !r[3]).map((r, i) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic[i % 4]}"/></svg><h3>${esc(r[0])}</h3><p>${esc(r[1])}</p></li>`).join("");
$("not").innerHTML = C.noticias.map(([d, t, x]) => `<article class="vd"><div><p>${esc(d)}</p><h3>${esc(t)}</h3><p>${esc(x)}</p></div></article>`).join("");
// galeria
const fotos = [["terraco", "Elfa na sacada ao pôr do sol"], ["dragao", "Elfa com o orbe e o dragão no céu"], ["maga", "Maga de cajado diante do castelo"], ["noite", "Elfa na varanda sobre as cachoeiras"], ["castelo", "Castelo sob a lua cheia"], ["petalas", "Elfa entre pétalas roxas"], ["rainha", "Elfa no terraço do castelo"], ["lago", "Elfa e o castelo do lago"]];
$("gal").innerHTML = fotos.map(([f, a]) => `<button data-f="${f}" aria-label="Ampliar: ${a}"><img src="img/${f}-p.webp" alt="${a}" loading="lazy"></button>`).join("");
$("gal").onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = $("lb").querySelector("img"); i.src = `img/${b.dataset.f}.webp`; i.alt = b.querySelector("img").alt; $("lb").showModal(); };

const pular = n => $("gal").scrollBy({ left: n * ($("gal").firstElementChild.offsetWidth + 18), behavior: "smooth" });
$("g-a").onclick = () => pular(-1); $("g-p").onclick = () => pular(1);

// agenda: hora de Brasília = UTC-3
const min = h => +h.slice(0, 2) * 60 + +h.slice(3);
const agora = () => { const d = new Date(Date.now() - 108e5); return d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds(); };
const dur = s => [s / 3600, s / 60 % 60, s % 60].map(x => String(Math.floor(x)).padStart(2, "0")).join(":");
$("ag").innerHTML = C.eventos.map(e => { const hs = e.nome === "Solo Boss" && innerWidth > 960 ? e.horas.slice(0, 1) : e.horas; return `<div class="l"><div><h3>${esc(e.nome)}</h3><small>${esc(e.texto)}</small></div><div class="t">${hs.map(h => `<span data-h="${esc(e.nome + h)}" style="left:${min(h) / 14.4}%">${esc(h)}</span>`).join("")}</div></div>`; }).join("");
const lista = C.eventos.flatMap(e => e.horas.map(h => ({ n: e.nome, h })));
function tique() {
  const s = agora(), p = lista.map(e => ({ ...e, f: (min(e.h) * 60 - s + 86400) % 86400 })).sort((a, b) => a.f - b.f)[0];
  $("falta").textContent = dur(p.f); $("qual").textContent = `${p.n}, ${p.h}`;
  const ant = Math.max(...lista.map(e => (min(e.h) * 60 - s - 1 + 86400) % 86400 - 86399)), vao = p.f - ant;
  $("arco").style.strokeDashoffset = 100 * p.f / Math.max(vao, 1);
  all(".ag [data-h]").forEach(x => x.classList.toggle("prx", x.dataset.h === p.n + p.h));
  const f = C.abertura ? Math.floor((new Date(C.abertura) - Date.now()) / 1000) : 0;
  $("conta").hidden = f <= 0;
  if (f > 0) { const v = [f / 86400, f / 3600 % 24, f / 60 % 60, f % 60].map(x => String(Math.floor(x)).padStart(2, "0")); if (!$("conta").firstChild) $("conta").innerHTML = ["dias", "horas", "minutos", "segundos"].map(n => `<div><b class="ouro"></b><span>${n}</span></div>`).join(""); $("conta").querySelectorAll("b").forEach((b, k) => { if (b.textContent !== v[k]) { b.textContent = v[k]; b.classList.remove("bate"); void b.offsetWidth; b.classList.add("bate"); } }); }
  $("ate").textContent = f > 0 ? "A guerra começa em" : C.abertura ? "O servidor está aberto" : "Data da abertura em breve";
  $("st").textContent = f > 0 ? ("Abre em " + new Date(C.abertura).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "long", timeStyle: "short" }).replace(/^1 /, "1º ") + ". ") + C.status + "." : C.status + ".";
}
tique(); setInterval(tique, 1000);

// janela do Discord: abre sozinha ao entrar e fecha depois da contagem
const dlg = $("dlg"), D = C.discord; let rel;
const icone = '<svg><use href="#dc"/></svg>';
$("dw").innerHTML = /^\d+$/.test(D.widgetId)
  ? `<iframe title="Discord do L2DONA" src="https://discord.com/widget?id=${D.widgetId}&theme=dark" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"></iframe>`
  : `<header>${icone}L2DONA</header><ul><li># avisos</li><li># procura-clã</li><li># suporte</li><li># vídeos-e-prints</li></ul>`;
function parar() { clearInterval(rel); $("cont").textContent = ""; $("barra").hidden = true; }
function abrirDiscord(auto) {
  if (dlg.open) return;
  parar(); dlg.showModal();
  if (!auto) return;
  let s = D.segundos; const i = $("barra").firstElementChild; $("barra").hidden = false; i.style.width = "100%";
  const passo = () => { $("cont").textContent = `Esta janela fecha sozinha em ${s} segundos.`; i.style.width = s / D.segundos * 100 + "%"; if (s-- <= 0) dlg.close(); };
  passo(); rel = setInterval(passo, 1000);
}
dlg.onclose = parar;
const temDc = /^https:\/\/(discord\.gg|discord\.com\/invite)\/./.test(D.convite);
if (!temDc) all("[data-dc]").forEach(b => { b.hidden = true; b.style.display = "none"; }), document.querySelector(".disc").style.display = "none";
all("[data-dc]").forEach(b => b.onclick = () => abrirDiscord(false));
all("[data-x]").forEach(b => b.onclick = () => b.closest("dialog").close());
all("dialog").forEach(d => d.onclick = e => { if (e.target === d) d.close(); });
if (/^https:\/\/(discord\.gg|discord\.com)\//.test(D.convite)) { const a = document.createElement("a"); a.className = "btn d"; a.href = D.convite; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = $("ir").innerHTML; $("ir").replaceWith(a); }
// com o trailer tocando, espera ele acabar
if (temDc) setTimeout(function abre() { if (document.querySelector(".cine.toca")) return setTimeout(abre, 1500); if (!document.querySelector("dialog[open]")) abrirDiscord(true); }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 1200 : 6500);

// páginas
const nav = $("nav"), menu = $("menu");
menu.onclick = () => menu.setAttribute("aria-expanded", nav.classList.toggle("on"));
function rota() {
  const id = location.hash.slice(1), v = $("v-" + id) ? id : "inicio", parte = v !== id && id && $("v-inicio").querySelector("#" + CSS.escape(id));
  all(".p").forEach(p => p.hidden = p.id !== "v-" + v);
  nav.querySelectorAll("a").forEach(a => a.hash === "#" + (parte ? id : v) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  nav.classList.remove("on"); menu.setAttribute("aria-expanded", false);
  scrollTo({ top: parte ? parte.getBoundingClientRect().top + scrollY : 0, behavior: "instant" });
}
addEventListener("hashchange", rota); rota(); window.SITE = { esc, avisar };
all('a[href^="#"]').forEach(a => a.addEventListener("click", () => { if (a.hash === location.hash) rota(); }));
}
