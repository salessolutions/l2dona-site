{
const C = CONFIG, $ = id => document.getElementById(id), all = q => document.querySelectorAll(q);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const num = n => n.toLocaleString("pt-BR");
let tmr;
function avisar(t) { const a = $("aviso"); (document.querySelector("dialog[open]") || document.body).append(a); a.textContent = t; a.hidden = false; clearTimeout(tmr); tmr = setTimeout(() => a.hidden = true, 4500); }

// conteúdo
$("inf").innerHTML = C.info.map(([t, l]) => `<div><h2 class="ouro">${esc(t)}</h2><dl>${l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div>`).join("");
$("rg").innerHTML = C.regras.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("");
$("dl").innerHTML = [["Cliente Interlude", "O jogo completo. Baixe se ainda não tem o Lineage 2 Interlude instalado.", C.downloads.cliente], ["Patch L2DONA com interface", "Sistema, texturas e interface do servidor. Extraia dentro da pasta do jogo.", C.downloads.patch], ["Patch L2DONA limpo", "Só o necessário para entrar, com a interface original do Interlude.", C.downloads.patchLimpo]]
  .map(([t, d, u]) => `<li><div><h3>${t}</h3><p>${d}</p></div>${u ? `<a class="btn o" href="${esc(u)}">Baixar</a>` : `<span class="tag" style="margin:0;justify-self:start">Disponível em breve</span>`}</li>`).join("");

const lutas = C.recursos.filter(r => r[3]); let lt = 0, lrel;
$("lfundos").innerHTML = lutas.map(r => `<img src="img/${r[3]}.webp" alt="" loading="lazy" style="object-position:${r[4]}">`).join("");
$("labas").innerHTML = lutas.map((r, i) => `<button data-i="${i}">${esc(r[0])}${r[2] ? `<span class="tag">${esc(r[2])}</span>` : ""}</button>`).join("");
function luta(i) { lt = i; all("#lfundos img").forEach((x, k) => x.classList.toggle("on", k === i)); all("#labas button").forEach((x, k) => x.setAttribute("aria-pressed", k === i)); $("ltxt").textContent = lutas[i][1]; }
luta(0); $("labas").onclick = e => { const b = e.target.closest("button"); if (b) { clearInterval(lrel); luta(+b.dataset.i); } };
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) lrel = setInterval(() => { if (!$("luta").matches(":hover")) luta((lt + 1) % lutas.length); }, 6000);
const ic = ["M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z", "M20 12a8 8 0 1 1-3-6.200M20 3v4h-4M12 8v4l3 2", "M12 3c3 2 5 2 8 2 0 8-2 13-8 16C6 18 4 13 4 5c3 0 5 0 8-2z", "M4 10h16l-1-5H5zM5 10v10h14V10M10 20v-6h4v6"];
$("min").innerHTML = C.recursos.filter(r => !r[3]).map((r, i) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic[i % 4]}"/></svg><h3>${esc(r[0])}</h3><p>${esc(r[1])}</p></li>`).join("");
$("not").innerHTML = C.noticias.map(([d, t, x]) => `<article class="vd"><div><p>${esc(d)}</p><h3>${esc(t)}</h3><p>${esc(x)}</p></div></article>`).join("");
const metal = ["--a:#ffe9ae;--b:#b07a2c;--c:rgba(240,190,90,.7)", "--a:#f3f1fa;--b:#8f8aa6;--c:rgba(200,195,235,.45)", "--a:#f0b68a;--b:#8a4a26;--c:rgba(220,130,80,.45)"];
const podio = k => $("podio").innerHTML = [...C.ranking].sort((a, b) => b[k] - a[k]).slice(0, 3).map((r, i) => `<li class="vd" style="${metal[i]}"><div class="med">${i + 1}</div><h3>${esc(r[0])}</h3><p class="mut">${esc(r[1])}</p><strong class="ouro">${num(r[k])} ${k === 2 ? "PvPs" : "PKs"}</strong></li>`).join("");
podio(2);
$("pabas").onclick = e => { const b = e.target.closest("button"); if (!b) return; all("#pabas button").forEach(x => x.setAttribute("aria-pressed", x === b)); podio(+b.dataset.k); };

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
  $("st").textContent = f > 0 ? (C.aberturaExemplo ? "Data de exemplo. " : "Abre em " + new Date(C.abertura).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "long", timeStyle: "short" }).replace(/^1 /, "1º ") + ". ") + C.status + "." : C.status + ".";
}
tique(); setInterval(tique, 1000);

// ranking
const abas = { "Top PvP": 2, "Top PK": 3, "Top online": 4, "Clãs": 0, "Heróis": 0, "Olimpíada": 0, "Castelos": 0 };
const vazio = { "Heróis": "Ainda não há heróis. O primeiro grupo sai no fim da primeira Olimpíada, que dura duas semanas.", "Olimpíada": "A Olimpíada ainda não começou. As lutas serão das 18:00 às 00:00." };
const hr = t => { const m = t.match(/(\d+)d (\d+)h/); return m[1] * 24 + +m[2]; };
function mostrar(a) {
  $("abas").innerHTML = Object.keys(abas).map(k => `<button aria-pressed="${k === a}">${k}</button>`).join("");
  const ex = `<p class="nota">Nomes e números de exemplo. O ranking real aparece quando o servidor abrir.</p>`;
  let h;
  if (vazio[a]) h = `<p class="lead">${vazio[a]}</p>`;
  else if (a === "Castelos") h = `<table><thead><tr><th></th><th>Castelo</th><th>Dono</th><th>Siege</th></tr></thead><tbody>${C.castelos.map((c, i) => `<tr><td>${i + 1}</td><td>${esc(c[0])}</td><td>${esc(c[3] || "Sem dono")}</td><td>Sábado, 16:00</td></tr>`).join("")}</tbody></table>` + (C.donosExemplo ? `<p class="nota">Donos de exemplo. O mapa real começa na primeira siege.</p>` : "");
  else if (a === "Clãs") {
    const m = {}; C.ranking.forEach(r => { const c = m[r[1]] ||= [0, 0]; c[0]++; c[1] += r[2]; });
    h = `<table><thead><tr><th></th><th>Clã</th><th class="n">No top 10</th><th class="n">PvPs</th></tr></thead><tbody>${Object.entries(m).sort((x, y) => y[1][1] - x[1][1]).map(([c, v], i) => `<tr><td>${i + 1}</td><td>${esc(c)}</td><td class="n">${v[0]}</td><td class="n">${num(v[1])}</td></tr>`).join("")}</tbody></table>` + ex;
  } else {
    const k = abas[a], v = r => k === 4 ? hr(r[4]) : r[k];
    h = `<table><thead><tr><th></th><th>Nome</th><th>Clã</th><th class="n">${["PvPs", "PKs", "Tempo"][k - 2]}</th></tr></thead><tbody>${[...C.ranking].sort((x, y) => v(y) - v(x)).map((r, i) => `<tr><td>${i + 1}</td><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td class="n">${k === 4 ? esc(r[4]) : num(r[k])}</td></tr>`).join("")}</tbody></table>` + ex;
  }
  $("tab").innerHTML = h;
}
$("abas").onclick = e => { if (e.target.matches("button")) { mostrar(e.target.textContent); $("abas").querySelector("[aria-pressed=true]").focus(); } };
mostrar("Top PvP");

// doação
function calc() {
  const v = Math.max(0, Math.floor(+$("d-valor").value || 0)), f = [...C.bonus].reverse().find(b => v >= b[0]), b = f ? Math.floor(v * f[1] / 100) : 0;
  $("d-tot").textContent = num(v + b) + " Donator Coin";
  $("d-det").textContent = b ? `${num(v)} da doação e ${num(b)} de bônus` : `Doe R$ ${C.bonus[0][0]} ou mais para ganhar bônus`;
  $("fx").innerHTML = C.bonus.map(x => `<li class="${x === f ? "on" : ""}"><span>A partir de R$ ${num(x[0])}</span><span>+${x[1]}%</span></li>`).join("");
}
$("d-valor").oninput = calc; calc();
$("fdoar").onsubmit = e => { e.preventDefault(); avisar("Em breve. As doações abrem junto com o servidor."); };
all("[data-demo]").forEach(f => f.onsubmit = e => { e.preventDefault(); avisar(f.dataset.demo); });

// janela do Discord: abre sozinha ao entrar e fecha depois da contagem
const dlg = $("dlg"), D = C.discord; let rel;
const icone = '<svg><use href="#dc"/></svg>';
$("dw").innerHTML = /^\d+$/.test(D.widgetId)
  ? `<iframe title="Discord do L2DONA" src="https://discord.com/widget?id=${D.widgetId}&theme=dark" sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"></iframe>`
  : `<header>${icone}L2DONA</header><ul><li># anúncios</li><li># recrutamento-de-clãs</li><li># dúvidas</li><li># prints-e-vídeos</li></ul>`;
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
// os botões vão direto ao servidor do Discord, em outra aba; sem convite, abrem a janela
const convite = /^https:\/\/discord\.gg\/\w+/.test(D.convite);
all("[data-dc]").forEach(b => b.onclick = () => convite ? window.open(D.convite, "_blank", "noopener") : abrirDiscord(false));
all("[data-x]").forEach(b => b.onclick = () => b.closest("dialog").close());
all("dialog").forEach(d => d.onclick = e => { if (e.target === d) d.close(); });
if (/^https:\/\/(discord\.gg|discord\.com)\//.test(D.convite)) { const a = document.createElement("a"); a.className = "btn d"; a.href = D.convite; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = $("ir").innerHTML; $("ir").replaceWith(a); }
else $("ir").onclick = () => avisar("Em breve. O convite do Discord sai antes da abertura.");
// com o trailer tocando, espera ele acabar; com a porta de entrada aberta, conta a partir da entrada
setTimeout(function abre() { if ($("porta")) return setTimeout(abre, 400); const falta = SITE.entrou + 6500 - performance.now(); if (falta > 0) return setTimeout(abre, falta); if (document.querySelector(".cine.toca")) return setTimeout(abre, 1500); if (!document.querySelector("dialog[open]") && !/^#(cadastro|entrar|painel|recuperar|redefinir)/.test(location.hash)) abrirDiscord(true); }, matchMedia("(prefers-reduced-motion:reduce)").matches ? 1200 : 6500);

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
addEventListener("hashchange", rota); rota(); window.SITE = { esc, avisar, entrou: -1e6 };
all('a[href^="#"]').forEach(a => a.addEventListener("click", () => { if (a.hash === location.hash) rota(); }));
}
