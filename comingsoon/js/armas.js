// Vitrine das grade S: volume calculado na hora, gira de verdade e acende conforme o enchant.
{
const $ = i => document.getElementById(i), sec = $("armas"), cv = $("a3d"), E = CONFIG.enchant, A = CONFIG.armas, { calmo } = window.FX;
let peca = 0, nv = +$("ani").value, vis = false, pulso = 0, cor = [1, .9, .6], f = 0;
$("aabas").innerHTML = A.map((a, i) => `<button data-i="${i}" aria-pressed="${!i}">${a[0]}</button>`).join("");
// cor e força do brilho em cada nível, na escala pedida: azul até +10, +11 esverdeando, +12 verde, +13 a +15 rosa, +16 vermelhão
const BRILHO = { 11: [14, 222, 150, 1.05], 12: [20, 255, 70, 1.3], 13: [255, 140, 200, .62], 14: [255, 62, 172, 1.2], 15: [255, 14, 140, 1.62], 16: [255, 24, 8, 2] };
const corDe = n => BRILHO[Math.min(n, 16)]?.slice(0, 3) || [34, 78 + n * 4, 255], forca = n => n < 1 ? 0 : BRILHO[Math.min(n, 16)]?.[3] || .1 + (n - 1) * .1;
let corA = [.2, .4, 1], fA = 0; // o que está na tela agora; caminha até o nível escolhido
function nivel(n) {
  nv = n; $("ani").value = n; const c = corDe(n); f = forca(n); cor = c.map(v => v / 255); $("anv").textContent = "+" + n; $("anv").style.textShadow = f ? `0 0 ${14 + f * 30}px rgba(${c},${Math.min(1, .3 + f * .6)})` : "none";
  sec.style.setProperty("--gl", `rgba(${c},.75)`); sec.style.setProperty("--go", Math.min(.72, f * .4)); sec.style.setProperty("--gr", 6 + f * 14 + "px"); $("aen").disabled = n >= E.maximo;
}
const ficha = i => { $("ajg").textContent = A[i][1]; $("ajs").textContent = A[i][2]; cv.setAttribute("aria-label", A[i][1] + ", arraste para girar"); };
$("aabas").onclick = e => { const b = e.target.closest("button"); if (!b) return; peca = +b.dataset.i; [...$("aabas").children].forEach((x, k) => x.setAttribute("aria-pressed", k === peca)); ficha(peca); trocar(peca); };
$("ani").oninput = e => { nivel(+e.target.value); $("amsg").textContent = ""; };
$("aen").onclick = () => {
  const alvo = nv + 1, ch = alvo <= E.seguro ? 100 : E.chance, a = $("anv"); a.classList.remove("treme", "bate"); void a.offsetWidth;
  if (Math.random() * 100 < ch) { nivel(alvo); a.classList.add("bate"); pulso = 1; $("amsg").textContent = alvo >= E.maximo ? "+16! Você chegou ao máximo do servidor." : `Sucesso! O próximo é +${alvo + 1}, com ${alvo + 1 <= E.seguro ? 100 : E.chance}% de chance.`; }
  else { $("amsg").textContent = `Quebrou tentando o +${alvo}. No jogo, viraria cristal. Comece de novo do +0.`; nivel(0); a.classList.add("treme"); }
};
nivel(nv); ficha(0); $("amsg").textContent = `Simulação com a chance do servidor: 100% até +${E.seguro} e ${E.chance}% depois.`;

const foto = $("aset"), gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
const CAB = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform float t,f,pu;uniform vec3 co;uniform vec2 px;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}`;
// 1: a peça em volume, com a energia correndo no metal
const F1 = CAB + `
uniform sampler2D im,mp;uniform float a,H,g,su;
vec2 uv(vec3 p){return vec2(p.x/a+.5,.5-p.y);}
vec4 M(vec2 u){return u.x<0.||u.x>1.||u.y<0.||u.y>1.?vec4(0):texture2D(mp,u);}
float D(vec2 u){return M(u).r;}
void main(){
  float c=cos(g),s=sin(g);vec3 X=vec3(c,0,-s),d=vec3(s,0,c),o=X*v.x+vec3(0,v.y,0);
  float R=min(H/max(abs(c),.001),a*.5/max(abs(s),.001)+abs(v.x)),st=2.*R/44.,k=-R;vec4 cl=vec4(0);bool ok=false;vec3 p;
  k+=st*h(gl_FragCoord.xy)*.5;
  for(int i=0;i<45;i++){p=o+d*k;vec4 m=M(uv(p));if(m.r>.02&&abs(p.z)<m.r*H){ok=true;break;}k+=m.g<.012?st*3.:st;if(k>R)break;} // longe da peça, passo triplo
  if(ok){float b=k-st,m;for(int i=0;i<5;i++){m=(b+k)*.5;p=o+d*m;float e=D(uv(p));if(e>.02&&abs(p.z)<e*H)k=m;else b=m;}p=o+d*k;
    vec2 u=uv(p);cl=texture2D(im,u);
    // na lateral, puxa a cor de dentro da peça; sem isso a parede ficava furada e o contorno, serrilhado
    if(cl.a<.97){vec2 j=vec2(.006/a,.006),gr=vec2(D(u+vec2(j.x,0.))-D(u-vec2(j.x,0.)),D(u+vec2(0.,j.y))-D(u-vec2(0.,j.y)));gr/=max(length(gr),.0001);vec4 c1=texture2D(im,u+gr*vec2(.004/a,.004)),c2=texture2D(im,u+gr*vec2(.009/a,.009));cl=c1.a>.9||c1.a>c2.a?c1:c2;}
    if(cl.a>.01)cl.rgb/=cl.a;float al=smoothstep(.12,.75,cl.a);
    vec2 q=vec2(.0035/a,.0035);vec3 N=normalize(vec3((D(u-vec2(q.x,0.))-D(u+vec2(q.x,0.)))*H,(D(u+vec2(0.,q.y))-D(u-vec2(0.,q.y)))*H,.007));if(p.z>0.)N.z=-N.z;
    vec3 V=-d,l1=normalize(X*sin(t*.5)*.8+vec3(0,.5,0)-d);float df=max(0.,dot(N,l1)),fr=pow(1.-max(0.,dot(N,V)),2.5),lu=dot(cl.rgb,vec3(.34)),sp=pow(max(0.,dot(reflect(-l1,N),V)),26.);
    cl.rgb=cl.rgb*(.78+.46*df)+vec3(1.,.93,.8)*sp*(.10+lu*.45)+vec3(.5,.42,.75)*fr*.12;
    float w=n(vec2(p.x*15.,p.y*7.-t*1.1))*.6+n(vec2(p.x*33.,p.y*17.-t*2.))*.4,ve=pow(1.-abs(2.*w-1.),7.),on=pow(.5+.5*sin(p.y*7.-t*2.4),10.);
    float ch=smoothstep(.16,0.,abs(p.y-(.62-pu*1.24)))*pu;vec3 cq=mix(co,vec3(1),.35);
    float fs=(min(f,1.)+max(0.,f-1.)*.3)*su;cl.rgb=mix(cl.rgb,cl.rgb*(co*1.5+.25),min(.44,f*.26)*su);
    cl.rgb+=co*fs*(.05+fr*.5+ve*.5+on*.2)*(.3+lu*.6)+mix(co,vec3(1),.2)*fs*ve*on*.45*(.3+lu)+cq*(ch*1.3+pu*.18);
    cl=vec4(min(cl.rgb,1.)*al,al);}
  gl_FragColor=cl;}`;
// 2: a silhueta pequena, que vira halo macio nos níveis menores da textura
const F2 = CAB + `uniform sampler2D ce;void main(){vec2 s=v/px+.5,q=vec2(1./256.);float a=0.;for(int i=0;i<4;i++){float x=(float(i)-1.5)*.25*q.x;a+=texture2D(ce,s+vec2(x,q.y*.25)).a+texture2D(ce,s+vec2(x,-q.y*.25)).a;}gl_FragColor=vec4(a/8.);}`;
// 3: aura que lambe para cima, halo e fagulhas, com metade dos pontos de cada lado
const F3 = CAB + `
uniform sampler2D mi;uniform float lb;
float G(vec2 s,float l){return texture2D(mi,s,l+lb).r;}
float fag(vec2 q,float ve,float se){q.y-=t*ve;vec2 i=floor(q),r=fract(q);float a=h(i+se);if(a<.62)return 0.;float b=h(i+se+7.3);vec2 c=vec2(.25+.5*b+.15*sin(t*2.+a*30.),.3+.4*fract(a*17.));return smoothstep(.15,0.,length((r-c)*vec2(1.,.62)))*(.45+.55*sin(t*(3.+5.*b)+a*40.));}
void main(){
  vec2 s=v/px+.5;float lo=G(s,4.9);if(lo<.004){gl_FragColor=vec4(0);return;}
  float F=f+pu*.8,a1=n(vec2(v.x*8.,v.y*5.5-t*1.25)),a2=n(vec2(v.x*17.+4.,v.y*11.-t*2.3)),w=a1*.62+a2*.38;
  vec2 e=s+vec2((a2-.5)*.022,-(.012+.05*w)*min(1.3,.45+F*.5));
  float ju=G(s,1.6),ch=G(e,2.1),me=G(e,3.3),au=ju*.55+ch*(.25+2.*w*w)+me*(.18+.75*w);
  vec3 L=co*(au*1.05+lo*.62)*F*(.9+.1*sin(t*2.1))+mix(co,vec3(1),.32)*pow(ju,2.2)*(.1+.26*w)*F;
  if(f>.9)L+=mix(co,vec3(1),.45)*(fag(v*vec2(17.,11.),2.1,0.)+fag(v*vec2(27.,17.)+3.,3.2,19.)*.8)*smoothstep(.02,.3,me+lo*.7)*(f-.7)*1.5;
  L*=1.+(h(gl_FragCoord.xy+fract(t))-.5)*.05;vec2 b=min(s,1.-s);gl_FragColor=vec4(L*.5*smoothstep(0.,.09,min(b.x,b.y)),1);}`;
// 4: junta a peça, de contorno suavizado, com o brilho
const F4 = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D ce,br;uniform vec2 px,tx;uniform float ap,li;
void main(){vec2 s=v/px+.5,x=vec2(tx.x*.25,0),y=vec2(0,tx.y);
  vec4 cl=(texture2D(ce,s-x)+texture2D(ce,s+x))*.5,c1=texture2D(ce,s+y),c2=texture2D(ce,s-y);
  cl=mix(cl,cl*.4+(c1+c2)*.3,smoothstep(.15,.6,max(abs(c1.a-c2.a),abs(c1.a+c2.a-2.*cl.a))));
  gl_FragColor=vec4(cl.rgb+texture2D(br,s).rgb*2.*li*(1.-cl.a*.86),cl.a)*ap;}`;
let P = null, Q, R, J, FB = [];
if (gl && !calmo) {
  const monta = fs => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;uniform vec2 px;void main(){v=p*px*.5;gl_Position=vec4(p,0,1);}"], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); return null; } gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? { p, u: {} } : null; };
  P = monta(F1); Q = monta(F2); R = monta(F3); J = monta(F4); if (!Q || !R || !J) P = null;
  if (P) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
}
let G_; const usa = p => { G_ = p; gl.useProgram(p.p); };
const lu = k => G_.u[k] ??= gl.getUniformLocation(G_.p, k), u1 = (k, v) => gl.uniform1f(lu(k), v), carregar = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
let larg = 1, T = [], prop = 2 / 3, vez = 0, giro = -.5, vel = 0, solto = 0, ap = 0, puxa = null, pronta = false, lim = 9;
async function trocar(i) {
  const eu = ++vez, id = A[i][3]; pronta = true; if (!P) { foto.src = `img/${id}.webp`; foto.alt = A[i][1]; foto.hidden = false; cv.hidden = true; return; }
  try {
    const I = await Promise.all([carregar(`img/${id}.webp`), carregar(`img/${id}-v.webp`)]); if (eu !== vez) return; T.forEach(t => gl.deleteTexture(t));
    T = I.map((im, k) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !k); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); return t; });
    prop = I[0].naturalWidth / I[0].naturalHeight; lim = A[i][5] || 9; giro = -.5; vel = 0; ap = 0; pulso = .5; medir();
  } catch { pronta = false; }
}
// tela de rascunho com o dobro de pontos na largura (alisa o contorno) e uma silhueta de 256 x 256 para o halo
function alvos() {
  FB.forEach(o => { gl.deleteFramebuffer(o.b); gl.deleteTexture(o.t); });
  FB = [[cv.width * SX, cv.height, 2], [256, 256, 3], [cv.width >> 1, cv.height >> 1, 4]].map(([w, h, k]) => { const t = gl.createTexture(), b = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_MIN_FILTER, k === 3 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, b, w, h }; });
}
let SX = 2, alt = 1;
function medir() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !P) return; const e = Math.min(Math.min(devicePixelRatio, 1.25), 1000 / h) * Math.max(.8, LEVE.gl()); cv.width = w * e; cv.height = h * e; SX = LEVE.nivel ? 1.35 : 1.6; SX = Math.round(cv.width * SX) / cv.width; alt = Math.max(1.16, prop * 1.25 * h / w); larg = alt * w / h; alvos(); }
function quadro(s, d) {
  if (!T.length) return;
  if (puxa === null) { giro += vel * d; vel *= Math.exp(-d * 2.2); solto += d; if (solto > 1.2) { const m = Math.round(giro / Math.PI) * Math.PI, alvo = (lim < 9 ? 0 : m) + .62 * Math.min(1, lim) * Math.sin(s * .7); giro += (alvo - giro) * Math.min(1, d * 1.1); } }
  giro = Math.max(-lim * 9, Math.min(lim * 9, giro)); if (lim < 9) giro = Math.max(-lim, Math.min(lim, giro)); ap = Math.min(1, ap + d * 3); pulso = Math.max(0, pulso - d * 1.5);
  const an = 1 - Math.exp(-d * 5); fA += (f - fA) * an; corA = corA.map((c, k) => c + (cor[k] - c) * an); // a cor e a força passam de um nível ao outro sem salto
  if (!FB.length) alvos();
  const passo = (p, alvo, faixa) => { usa(p); const w = alvo ? alvo.w : cv.width, h = alvo ? alvo.h : cv.height, lg = Math.min(1, faixa / larg); gl.bindFramebuffer(gl.FRAMEBUFFER, alvo ? alvo.b : null); gl.viewport(0, 0, w, h); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(w * (1 - lg) / 2), 0, Math.ceil(w * lg), h); gl.uniform2f(lu("px"), larg, alt); u1("t", s % 600); u1("f", fA); u1("pu", pulso); gl.uniform3f(lu("co"), ...corA); };
  // calcula só a faixa que a peça ocupa neste ângulo; o brilho pega uma faixa maior
  const fx = 2 * (.5 * prop * Math.abs(Math.cos(giro)) + A[peca][4] + .02), pinta = () => gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  passo(P, FB[0], fx); gl.uniform1i(lu("im"), 0); gl.uniform1i(lu("mp"), 1); u1("a", prop); u1("H", A[peca][4]); u1("g", giro); u1("su", /^(Set|Escudo)/.test(A[peca][0]) ? .4 : .88); pinta(); // nos sets a cor fica mais na aura, para o rosto e a armadura continuarem visíveis
  const aceso = fA + pulso > .005;
  if (aceso) {
    passo(Q, FB[1], fx + .1); gl.uniform1i(lu("ce"), 2); pinta(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, FB[1].t); gl.generateMipmap(gl.TEXTURE_2D);
    passo(R, FB[2], fx + .8); gl.uniform1i(lu("mi"), 3); u1("lb", Math.log2(FB[2].h / 256)); pinta();
  }
  passo(J, null, aceso ? fx + .8 : fx); gl.uniform1i(lu("ce"), 2); gl.uniform1i(lu("br"), 4); gl.uniform2f(lu("tx"), 1 / cv.width, 1 / cv.height); u1("li", aceso ? 1 : 0); u1("ap", ap); pinta();
}
cv.addEventListener("pointerdown", e => { puxa = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", e => { if (puxa === null) return; const d = (e.clientX - puxa) * .011; giro += d; vel = d * 32; puxa = e.clientX; }); for (const k of ["pointerup", "pointercancel"]) cv.addEventListener(k, () => { puxa = null; solto = 0; });
const entra = () => { vis = true; if (!pronta) trocar(peca); };
if (P) LEVE.anima(sec, { entra, medir, sai() { vis = false; }, pinta: quadro, solta() { vez++; pronta = false; T.forEach(t => gl.deleteTexture(t)); T = []; FB.forEach(o => { gl.deleteFramebuffer(o.b); gl.deleteTexture(o.t); }); FB = []; cv.width = cv.height = 1; } }, "120px 0px");
else new IntersectionObserver(e => { if (e[0].isIntersecting) entra(); }, { rootMargin: "300px 0px" }).observe(sec);
addEventListener("resize", () => vis && medir());
}
