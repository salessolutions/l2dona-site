// Cadastro, login, recuperação de senha e painel do player. Fala com o serviço na VPS (CONFIG.api).
// Com CONFIG.api vazio, os formulários avisam "Em breve", menos para quem abriu o site com ?painel=teste.
{
const $ = id => document.getElementById(id), { esc, avisar } = SITE, TESTE = (() => { try { if (/[?&]painel=teste\b/.test(location.search)) localStorage.setItem("l2dona_teste", "1"); return !!localStorage.getItem("l2dona_teste"); } catch { return false; } })(), API = CONFIG.api || (TESTE ? CONFIG.apiTeste : ""), DOA = CONFIG.doacao || TESTE, MOEDA = "Donator Coin";
const num = n => Number(n).toLocaleString("pt-BR"), real = n => Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const marca = v => { try { v === undefined || (v ? localStorage.setItem("l2dona_conta", "1") : localStorage.removeItem("l2dona_conta")); return localStorage.getItem("l2dona_conta"); } catch { return null; } };
let eu = null, aba = "inicio", relogio, reset = "";

async function api(caminho, dados) {
  let r, j;
  try { r = await fetch(API + "/api/" + caminho, { method: dados ? "POST" : "GET", credentials: "include", headers: dados ? { "Content-Type": "application/json" } : {}, body: dados && JSON.stringify(dados) }); j = await r.json(); }
  catch { throw new Error("Não consegui falar com o servidor. Confira sua internet e tente de novo."); }
  if (!r.ok) { const e = new Error(j.erro || "Não deu certo. Tente de novo."); e.codigo = r.status; throw e; }
  return j;
}

// ---- verificação contra robôs: o navegador resolve uma conta curta antes de criar a conta
const K = Uint32Array.from({ length: 64 }, (_, i) => { let p = 2, n = i; for (;; p++) { let primo = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { primo = false; break; } if (primo && n-- === 0) break; } const c = Math.cbrt(p); return (c - Math.floor(c)) * 2 ** 32; });
const H0 = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], W = new Uint32Array(64);
function sha0(t) { // primeira palavra do SHA-256
  const l = t.length, n = (l + 9 + 63) >> 6, m = new Uint32Array(n * 16), h = Uint32Array.from(H0);
  for (let i = 0; i < l; i++) m[i >> 2] |= t.charCodeAt(i) << (24 - (i & 3) * 8);
  m[l >> 2] |= 0x80 << (24 - (l & 3) * 8); m[n * 16 - 1] = l * 8;
  for (let b = 0; b < n; b++) {
    for (let i = 0; i < 64; i++) { if (i < 16) { W[i] = m[b * 16 + i]; continue; } const x = W[i - 15], y = W[i - 2]; W[i] = W[i - 16] + ((x >>> 7 | x << 25) ^ (x >>> 18 | x << 14) ^ x >>> 3) + W[i - 7] + ((y >>> 17 | y << 15) ^ (y >>> 19 | y << 13) ^ y >>> 10); }
    let [a, c, d, e, f, g, i2, j] = h;
    for (let i = 0; i < 64; i++) { const t1 = j + ((f >>> 6 | f << 26) ^ (f >>> 11 | f << 21) ^ (f >>> 25 | f << 7)) + (f & g ^ ~f & i2) + K[i] + W[i] | 0, t2 = ((a >>> 2 | a << 30) ^ (a >>> 13 | a << 19) ^ (a >>> 22 | a << 10)) + (a & c ^ a & d ^ c & d) | 0; j = i2; i2 = g; g = f; f = e + t1 | 0; e = d; d = c; c = a; a = t1 + t2 | 0; }
    h[0] += a; h[1] += c; h[2] += d; h[3] += e; h[4] += f; h[5] += g; h[6] += i2; h[7] += j;
  }
  return h[0];
}
async function prova() {
  const { c, bits } = await api("desafio"); let n = 0;
  for (;;) { for (let i = 0; i < 4000; i++, n++) if (sha0(c + ":" + n) >>> (32 - bits) === 0) return { c, n: String(n) }; await new Promise(r => setTimeout(r)); }
}

// ---- formulários
function form(id, texto, envia) {
  const f = $(id); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault();
    if (!API) return avisar(f.dataset.demo);
    const b = f.querySelector("button:not([type=button])"), antes = b.textContent, er = f.querySelector(".erro") || b.parentNode.insertBefore(Object.assign(document.createElement("p"), { className: "erro" }), b);
    er.setAttribute("role", "alert"); er.textContent = ""; b.disabled = true; b.textContent = texto;
    try { await envia(f); } catch (x) { if (x.codigo === 401) { saiu(); location.hash = "entrar"; avisar("Sua sessão terminou. Entre de novo."); } else er.textContent = x.message; }
    b.disabled = false; b.textContent = antes;
  };
}
const iguais = (a, b) => { if ($(a).value !== $(b).value) throw new Error("As duas senhas estão diferentes."); return $(a).value; };
const temEspaco = s => { if (!/^[!-~]{8,16}$/.test(s)) throw new Error("A senha precisa de 8 a 16 letras, números ou símbolos, sem espaço e sem acento."); return s; };
if (API) ["c-s1", "c-s2", "e-s"].forEach(i => { $(i).disabled = false; $(i).placeholder = ""; $(i).required = true; });
// Bloco de notas de boas-vindas. É montado aqui no navegador: a senha não vai para nenhum outro lugar e some da memória ao sair ou recarregar.
let carta = null;
function boasVindas(login, senha) {
  const site = "https://l2dona.com.br/comingsoon/";
  return ["BEM-VINDO AO L2DONA!", "Lineage 2 Interlude 200x", "", `Olá, ${login}! Sua conta foi criada. Guarde este arquivo.`, "", `Usuário: ${login}`, `Senha:   ${senha}`, "", "O mesmo usuário e senha valem no site e no jogo.", "",
    "COMO COMEÇAR", `1. Baixe o jogo: ${site}#downloads`, "2. Abra o jogo e entre com o usuário e a senha acima.", "3. Crie seu personagem e boa sorte!", "",
    "LINKS", `Site:    ${site}`, `Painel:  ${site}#painel`, `Discord: ${CONFIG.discord.convite}`, "",
    "SEGURANÇA", "Este arquivo tem a sua senha. Não envie para ninguém.", "A equipe do L2DONA nunca pede a sua senha.", "Se trocar a senha no painel, este arquivo fica desatualizado.", "", "Nos vemos em Aden!", "Equipe L2DONA", ""].join("\r\n");
}
function baixaCarta() {
  const a = document.createElement("a"), u = URL.createObjectURL(new Blob(["\ufeff" + carta.texto], { type: "text/plain;charset=utf-8" }));
  a.href = u; a.download = `L2DONA - conta ${carta.login}.txt`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000);
}
form("f-cadastro", "Criando sua conta...", async f => {
  const senha = temEspaco(iguais("c-s1", "c-s2"));
  await api("cadastro", { login: $("c-login").value, email: $("c-mail").value, senha, regras: $("c-ok").checked, site: $("c-site").value, ...await prova() });
  const login = $("c-login").value.toLowerCase(); carta = { login, texto: boasVindas(login, senha) };
  f.reset(); marca(true); baixaCarta(); await abrir("inicio"); avisar("Conta criada. Baixamos um bloco de notas com seu usuário e senha.");
});
form("f-entrar", "Entrando...", async f => { await api("entrar", { login: $("e-login").value, senha: $("e-s").value }); f.reset(); marca(true); await abrir("inicio"); });
form("f-recuperar", "Enviando...", async f => { await api("recuperar", { login: $("r-login").value, email: $("r-mail").value, ...await prova() }); f.reset(); avisar("Se o login e o e-mail forem da mesma conta, o link chega em alguns minutos. Olhe também o spam."); });
form("f-redefinir", "Trocando...", async f => { await api("redefinir", { t: reset, senha: temEspaco(iguais("n-s1", "n-s2")) }); f.reset(); reset = ""; location.hash = "entrar"; avisar("Senha trocada. Ela já vale no site e no jogo."); });

// ---- página Doar: leva ao painel
if (API) $("fdoar").onsubmit = e => { e.preventDefault(); if (!DOA) return avisar("Em breve. A doação ainda não está aberta."); const v = Math.floor(+$("d-valor").value || 0); if (eu) abrir("doar", v); else { doarDepois = v; location.hash = "entrar"; avisar("Entre na sua conta para doar."); } };
let doarDepois = 0;

// ---- painel
const CL = "Human Fighter,0;Warrior,0;Gladiator,0;Warlord,1;Human Knight,2;Paladin,2;Dark Avenger,3;Rogue,5;Treasure Hunter,5;Hawkeye,4;Human Mystic,6;Human Wizard,6;Sorcerer,6;Necromancer,7;Warlock,8;Cleric,9;Bishop,9;Prophet,10;Elven Fighter,11;Elven Knight,11;Temple Knight,11;Swordsinger,12;Elven Scout,13;Plainswalker,13;Silver Ranger,14;Elven Mystic,15;Elven Wizard,15;Spellsinger,15;Elemental Summoner,16;Elven Oracle,17;Elven Elder,17;Dark Fighter,18;Palus Knight,18;Shillien Knight,18;Bladedancer,19;Assassin,20;Abyss Walker,20;Phantom Ranger,21;Dark Mystic,22;Dark Wizard,22;Spellhowler,22;Phantom Summoner,23;Shillien Oracle,24;Shillien Elder,24;Orc Fighter,25;Orc Raider,25;Destroyer,25;Orc Monk,26;Tyrant,26;Orc Mystic,27;Orc Shaman,27;Overlord,27;Warcryer,28;Dwarven Fighter,30;Scavenger,29;Bounty Hunter,29;Artisan,30;Warsmith,30".split(";").map(x => x.split(","));
const classe = i => i >= 88 && i <= 118 ? [CLASSES[i - 88][1], i - 88] : CL[i] || ["", 0];
const rosto = i => { const k = +classe(i)[1]; return `<i class="rosto" style="background-position:${k % 11 * 10}% ${Math.floor(k / 11) * 50}%" aria-hidden="true"></i>`; };
const tempo = s => { const h = Math.floor((s || 0) / 3600), d = Math.floor(h / 24); const m = Math.floor((s || 0) / 60) % 60; return [d && `${d} ${d > 1 ? "dias" : "dia"}`, h % 24 && `${h % 24} h`, (m || !h) && `${m} min`].filter(Boolean).join(", "); };
const ST = { teste: "Teste, sem cobrança", jogo: "Gerando o Pix", criando: "Gerando", aguardando: "Aguardando pagamento", pago: "Pago", vencido: "Vencido", falhou: "Não foi gerado", contestado: "Contestado", devolvido: "Devolvido" };
const EN = ["Aguardando o personagem entrar", "Entregando", "Entregue", "Cancelado"];
const vazio = t => `<p class="lead">${t}</p>`;
const tabela = (cab, linhas) => `<div class="rolar"><table><thead><tr>${cab.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${linhas.join("")}</tbody></table></div>`;
const bonus = v => (eu.doacao.bonus.filter(b => v >= b[0]).pop() || [0, 0])[1];

const TELAS = {
  inicio() {
    const ficha = [["Personagens", eu.personagens.length], ["Último login", eu.ultimo_login], ["Último IP no painel", eu.ultimo_ip], ["Criada em", eu.criada]];
    return `${carta && carta.login === eu.login ? `<p class="av" style="margin-bottom:18px">Seu bloco de notas com o usuário, a senha e os links foi baixado. Guarde bem e não envie para ninguém. <button class="lk" data-carta="1">Baixar de novo</button></p>` : ""}<section class="p-conta" aria-label="Informações da conta"><p class="mut">Informações da conta</p><h2>${esc(eu.login)}</h2><p class="mail">${eu.email ? esc(eu.email) : `Sem e-mail. <button class="lk" data-aba="seguranca">Cadastrar</button>`}</p><dl class="p-ficha">${ficha.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(String(b || (a === "Personagens" ? 0 : "-")))}</dd></div>`).join("")}</dl></section>
    <div class="p-ini"><section><h3 class="sub3">Personagens</h3>${eu.personagens.length ? `<ul class="pers">${eu.personagens.map(p => `<li>${rosto(p.classe)}<div><h3>${esc(p.nome)}</h3><p>${esc(classe(p.classe)[0])}, nível ${p.nivel}</p><p class="cla">${p.cla ? `Clã ${esc(p.cla)}` : "Sem clã"}</p><dl><div><dt>Tempo online</dt><dd>${tempo(p.tempo)}</dd></div><div><dt>Criado em</dt><dd>${esc(p.criado || "-")}</dd></div><div><dt>PvP</dt><dd>${num(p.pvp || 0)}</dd></div><div><dt>PK</dt><dd>${num(p.pk || 0)}</dd></div></dl></div><div class="ac">${p.online ? `<span class="tag on">No jogo agora</span>` : `<button class="btn" data-destravar="${p.id}" title="Leva o personagem para Giran">Destravar</button>`}</div></li>`).join("")}</ul><p class="nota">Destravar leva o personagem para Giran. Ele precisa estar fora do jogo, e dá para usar a cada 30 minutos.</p>` : `<div class="p-caixa">${vazio("Você ainda não tem personagem. Baixe o jogo, entre com este mesmo login e senha e crie o primeiro.")}<p style="margin-top:20px"><a class="btn o" href="#downloads">Baixar o jogo</a></p></div>`}</section>
    <section><h3 class="sub3">Últimos acessos ao painel</h3>${eu.acessos.length ? `<ol class="p-aces">${eu.acessos.map(a => `<li><b>${a.quando}</b><span>${esc(a.ip)}</span></li>`).join("")}</ol><p class="nota">Viu um acesso que não é seu? Troque a senha em Segurança.</p>` : `<div class="p-caixa">${vazio("Ainda não houve.")}</div>`}</section></div>`;
  },
  doar(v) {
    if (!DOA) return `<h2>Adquirir ${MOEDA}</h2>${vazio(`Em breve. A doação ainda não está aberta, e nada é cobrado no site. Quando abrir, as ${MOEDA} entram no seu saldo aqui no painel.`)}`;
    const d = eu.doacao, op = [50, 100, 200, 500, 1000, 2000].filter(x => x >= d.minimo && x <= d.maximo); v = v >= d.minimo && v <= d.maximo ? v : 100;
    return `<h2>Adquirir ${MOEDA}</h2><p class="lead">A doação ajuda a manter o servidor no ar e vira ${MOEDA} no seu saldo. Depois você envia as moedas para o personagem que quiser.</p>
    ${d.modo === "teste" ? `<p class="av">Modo de teste: o pedido é registrado, mas nada é cobrado e nenhuma moeda é creditada.</p>` : ""}
    <form id="f-doar" class="doa"><div class="esco"><fieldset><legend>Quanto você quer doar?</legend><div class="chips">${op.map(x => `<button type="button" data-v="${x}">R$ ${num(x)}</button>`).join("")}</div><label>Outro valor, em reais<input type="number" id="p-v" min="${d.minimo}" max="${d.maximo}" step="1" value="${v}" required></label></fieldset>
    <fieldset><legend>Forma de pagamento</legend>${d.cartao ? `<div class="formas"><label class="forma"><input type="radio" name="forma" value="pix" checked><b>Pix</b><span>Mercado Pago, cai na hora</span></label><label class="forma"><input type="radio" name="forma" value="cartao"><b>Cartão de crédito</b><span>Em até 12x, com juros do Mercado Pago. Até R$ ${num(d.cartao_dia)} por dia</span></label></div><p class="nota">O cartão é digitado na página do Mercado Pago. O L2DONA não vê nem guarda os dados dele. Use só cartão em seu nome.</p>` : `<p class="forma"><b>Pix</b><span>Mercado Pago, cai na hora</span></p>`}</fieldset>
    <details><summary>Termos da doação</summary><ul><li>A doação é voluntária. O servidor é gratuito, e ninguém precisa doar para jogar.</li><li>${MOEDA} é um item do jogo. Não vale dinheiro e não pode ser trocada por dinheiro.</li><li><b>Não há devolução dos valores doados.</b> Confira a conta e o valor antes de pagar.</li><li>O L2DONA não se responsabiliza por doação feita por engano, por conta emprestada, vendida ou acessada por outra pessoa, nem por moedas perdidas por quebra das regras.</li><li>Moedas já recebidas não voltam a virar dinheiro, mesmo se a conta for punida ou se você parar de jogar.</li><li>As moedas entram no saldo depois que o Mercado Pago confirma o pagamento.</li>${d.cartao ? "<li>Se a compra no cartão for contestada, as moedas saem da conta, e ela fica sem doar e sem transferir até o caso ser resolvido.</li>" : ""}<li>Quem doa segue as mesmas regras de todos.</li><li>Pagou e a moeda não caiu? Fale com o suporte no Discord.</li><li>Estes termos não tiram direitos garantidos por lei.</li></ul></details>
    <p class="av">Doação voluntária e sem devolução. Ao pagar, você confirma que conferiu a conta e o valor.</p>
    <label class="ck"><input type="checkbox" id="p-ok" required><span>Li e aceito os termos. Sei que a doação é voluntária e não tem devolução.</span></label></div>
    <aside class="res"><p class="mut">Você recebe</p><p class="tot ouro" id="p-t"></p><p id="p-m">${MOEDA}</p><p class="mut" id="p-b"></p><ul class="fx">${d.bonus.map(b => `<li data-b="${b[0]}"><span>A partir de R$ ${num(b[0])}</span><span>+${b[1]}%</span></li>`).join("")}</ul><p class="val" id="p-r"></p><button class="btn o">Fazer pedido</button></aside></form>`;
  },
  pedidos() {
    return `<h2>Doações realizadas</h2>${eu.pedidos.some(p => p.forma === "cartao" && p.status === "aguardando") ? `<p class="av">Já pagou com cartão? As moedas entram no saldo assim que o Mercado Pago confirmar. Esta página atualiza sozinha.</p>` : ""}${eu.pedidos.length ? tabela(["Pedido", "Data", "Valor", "Moedas", "Situação"], eu.pedidos.map(p => `<tr><td>${p.id}</td><td>${p.criado}</td><td>${real(p.reais)}</td><td>${num(p.moedas + p.bonus)}</td><td>${p.status === "aguardando" ? `<button class="lk" data-pix="${p.id}">${p.forma === "cartao" ? "Aguardando: pagar com cartão" : "Ver o Pix"}</button>` : p.forma === "cartao" && p.status === "vencido" ? "Recusado ou vencido" : ST[p.status] || ""}</td></tr>`)) : vazio("Nenhuma doação ainda.")}`;
  },
  enviar() {
    return `<h2>Transferir ao jogo</h2><p class="lead">As moedas saem do saldo e chegam na mochila do personagem na hora, com ele dentro do jogo. Se ele estiver fora, chegam quando entrar.</p>
    ${eu.personagens.length ? `<form id="f-enviar"><label>Personagem<select id="t-p">${eu.personagens.map(p => `<option value="${p.id}">${esc(p.nome)}, nível ${p.nivel}</option>`).join("")}</select></label><label>Quantidade<input type="number" id="t-n" min="1" max="${Math.max(1, eu.saldo)}" required><small>Seu saldo: ${num(eu.saldo)} ${MOEDA}</small></label><button class="btn o"${eu.saldo ? "" : " disabled"}>Transferir</button></form>` : vazio("Crie um personagem no jogo para poder transferir moedas.")}`;
  },
  transferencias() {
    return `<h2>Transferências realizadas</h2>${eu.envios.length ? tabela(["Data", "Personagem", "Moedas", "Situação"], eu.envios.map(e => `<tr><td>${e.criado}</td><td>${esc(e.personagem)}</td><td>${num(e.moedas)}</td><td>${EN[e.status]}${e.status === 0 ? ` <button class="lk" data-cancelar="${e.id}">Cancelar</button>` : ""}</td></tr>`)) : vazio("Nenhuma transferência ainda.")}`;
  },
  seguranca() {
    return `<h2>Segurança</h2><div class="dois"><form id="f-senha"><h3>Trocar a senha</h3><label>Senha atual<input type="password" id="s-a" autocomplete="current-password" maxlength="16" required></label><label>Senha nova<input type="password" id="s-1" autocomplete="new-password" minlength="8" maxlength="16" required><small>De 8 a 16, sem espaço e sem acento. Vale no site e no jogo.</small></label><label>Repita a senha nova<input type="password" id="s-2" autocomplete="new-password" maxlength="16" required></label><button class="btn o">Trocar a senha</button></form>
    <form id="f-email"><h3>E-mail da conta</h3><p class="mut">${eu.email ? `Hoje: ${esc(eu.email)}` : "Esta conta ainda não tem e-mail. Sem ele, não dá para recuperar a senha."}</p><label>E-mail novo<input type="email" id="s-m" autocomplete="email" maxlength="120" required></label><label>Senha da conta<input type="password" id="s-s" autocomplete="current-password" maxlength="16" required></label><button class="btn">Salvar o e-mail</button></form></div>`;
  }
};
function pinta(arg) {
  $("pn-nome").textContent = eu.login; $("pn-saldo").textContent = num(eu.saldo);
  $("pn-srv").textContent = eu.no_ar ? "Servidor no ar" : "Servidor desligado"; $("pn-srv").classList.toggle("on", eu.no_ar);
  $("pn-menu").querySelectorAll("[data-aba]").forEach(b => b.dataset.aba === aba ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  $("pn").innerHTML = TELAS[aba](arg);
  if (aba === "doar" && DOA) {
    const forma = () => $("pn").querySelector("[name=forma]:checked")?.value || "pix";
    const soma = () => { const v = Math.floor(+$("p-v").value || 0), m = v * eu.doacao.moedas, b = Math.floor(m * bonus(v) / 100), f = eu.doacao.bonus.filter(x => v >= x[0]).pop(); $("p-t").textContent = num(m + b); $("p-b").textContent = b ? `${num(m)} da doação e ${num(b)} de bônus` : ""; $("p-r").textContent = real(v); const c = forma() === "cartao"; $("p-v").min = c ? eu.doacao.cartao : eu.doacao.minimo; $("p-v").max = c ? Math.min(eu.doacao.cartao_dia, eu.doacao.maximo) : eu.doacao.maximo; $("pn").querySelectorAll("[data-b]").forEach(l => l.classList.toggle("on", !!f && +l.dataset.b === f[0])); $("pn").querySelectorAll("[data-v]").forEach(c => c.setAttribute("aria-pressed", +c.dataset.v === v)); };
    $("p-v").oninput = soma; $("pn").querySelectorAll("[name=forma]").forEach(r => r.onchange = soma); soma();
    form("f-doar", "Fazendo o pedido...", async () => { const { id } = await api("pedidos", { reais: Math.floor(+$("p-v").value), termos: $("p-ok").checked, forma: forma() }); if (eu.doacao.modo === "teste") { await abrir("pedidos"); avisar(`Pedido ${id} registrado em modo de teste. Nada foi cobrado.`); } else { await abrir("pedidos"); pix(id); } });
  }
  if (aba === "enviar") form("f-enviar", "Transferindo...", async () => { await api("enviar", { personagem: +$("t-p").value, moedas: Math.floor(+$("t-n").value) }); await abrir("transferencias"); avisar("Moedas a caminho. Entre no jogo com o personagem para receber."); });
  if (aba === "seguranca") {
    form("f-senha", "Trocando...", async f => { await api("senha", { atual: $("s-a").value, nova: temEspaco(iguais("s-1", "s-2")) }); carta = null; f.reset(); avisar("Senha trocada. Ela já vale no site e no jogo."); });
    form("f-email", "Salvando...", async () => { await api("email", { email: $("s-m").value, senha: $("s-s").value }); await abrir("seguranca"); avisar("E-mail salvo."); });
  }
}
async function abrir(a, arg) {
  eu = await api("eu"); aba = a; topo(); pinta(arg);
  if (doarDepois) { const v = doarDepois; doarDepois = 0; aba = "doar"; pinta(v); }
  if (location.hash !== "#painel") location.hash = "painel";
  // enquanto há moeda a caminho ou cartão em análise, atualiza sozinho
  clearInterval(relogio); if (aba === "pedidos" && eu.pedidos.some(p => p.status === "aguardando")) relogio = setInterval(async () => { if (document.hidden || location.hash !== "#painel" || aba !== "pedidos") return; try { const n = await api("eu"), novo = n.pedidos.some(p => p.status === "pago" && eu.pedidos.some(q => q.id === p.id && q.status === "aguardando")); if (JSON.stringify(n.pedidos) !== JSON.stringify(eu.pedidos)) { eu = n; pinta(); if (novo) avisar("Pagamento confirmado. As moedas já estão no seu saldo."); } if (!n.pedidos.some(p => p.status === "aguardando")) clearInterval(relogio); } catch {} }, 5000);
  if (aba === "transferencias" && eu.envios.some(e => e.status < 2)) relogio = setInterval(async () => { if (document.hidden || location.hash !== "#painel" || aba !== "transferencias") return; try { const n = await api("eu"); if (JSON.stringify(n.envios) !== JSON.stringify(eu.envios)) { eu = n; pinta(); } if (!n.envios.some(e => e.status < 2)) clearInterval(relogio); } catch {} }, 2000);
}
function topo() { const b = document.querySelector(".top .entrar"); b.textContent = eu ? "Painel" : "Entrar"; b.href = eu ? "#painel" : "#entrar"; }
function saiu() { eu = carta = null; marca(false); clearInterval(relogio); topo(); $("pn").innerHTML = ""; }

// Pix: mostra o código e espera a confirmação do servidor
async function pix(id) {
  const p = await api("pedidos/" + id); if (p.status !== "aguardando") return abrir("pedidos");
  if (p.url) { location.href = p.url; return; }
  const d = $("dpix"); $("px-v").textContent = `${real(p.reais)} por ${num(p.moedas + p.bonus)} ${MOEDA}`; $("px-c").value = p.qr; $("px-i").hidden = !p.qr_img; if (p.qr_img) $("px-i").src = "data:image/png;base64," + p.qr_img;
  d.showModal(); const t = setInterval(async () => { if (!d.open) return clearInterval(t); if (document.hidden) return; try { const n = await api("pedidos/" + id); if (n.status !== "aguardando") { clearInterval(t); d.close(); await abrir(n.status === "pago" ? "enviar" : "pedidos"); avisar(n.status === "pago" ? "Pagamento confirmado. As moedas já estão no seu saldo." : "Este Pix venceu. Faça outro pedido."); } } catch {} }, 5000);
}
$("px-b").onclick = async () => { try { await navigator.clipboard.writeText($("px-c").value); avisar("Código copiado. Cole no aplicativo do seu banco."); } catch { $("px-c").select(); avisar("Copie o código selecionado."); } };

$("v-painel").onclick = async e => {
  const b = e.target.closest("button"); if (!b || b.type === "submit" && b.form) return; const d = b.dataset;
  try {
    if (d.aba) { await abrir(d.aba); const g = innerWidth < 861 ? $("pn") : document.querySelector(".pgrade"); if (g.getBoundingClientRect().top < 70 || innerWidth < 861) g.scrollIntoView({ block: "start", behavior: "instant" }); }
    else if (d.v) { $("p-v").value = d.v; $("p-v").oninput(); }
    else if (d.pix) await pix(+d.pix);
    else if (d.carta) baixaCarta();
    else if (d.destravar) { b.disabled = true; await api("destravar", { personagem: +d.destravar }); avisar("Pronto. O personagem está em Giran."); }
    else if (d.cancelar) { b.disabled = true; await api("cancelar", { envio: +d.cancelar }); await abrir("transferencias"); avisar("Transferência cancelada. As moedas voltaram para o saldo."); }
    else if (b.id === "pn-sair") { await api("sair", {}).catch(() => {}); saiu(); location.hash = "inicio"; }
  } catch (x) { b.disabled = false; if (x.codigo === 401) { saiu(); location.hash = "entrar"; } avisar(x.message); }
};

// ---- entrada: link do e-mail, painel sem login e sessão que continua aberta
function rota() {
  const h = location.hash;
  if (h.startsWith("#redefinir/")) { reset = h.slice(11); history.replaceState(null, "", "#redefinir"); dispatchEvent(new HashChangeEvent("hashchange")); }
  else if (h === "#painel" && !eu) { if (API && marca()) abrir("inicio").catch(x => { if (x.codigo === 401) saiu(); location.hash = "entrar"; avisar(x.message); }); else location.hash = "entrar"; }
  else if (h === "#entrar" && eu) location.hash = "painel";
}
const volta = /[?&]volta=cartao\b/.test(location.search) && API && marca(); // voltou da página do Mercado Pago
if (/[?&]volta=cartao\b/.test(location.search)) history.replaceState(null, "", location.pathname + (volta ? "#painel" : "#entrar"));
addEventListener("hashchange", rota);
if (volta) abrir("pedidos").then(() => { dispatchEvent(new HashChangeEvent("hashchange")); }).catch(x => { if (x.codigo === 401) saiu(); location.hash = "entrar"; avisar(x.message); }); else rota();
if (API && marca() && location.hash !== "#painel") api("eu").then(x => { eu = x; topo(); pinta(); }).catch(x => { if (x.codigo === 401) saiu(); });
}
