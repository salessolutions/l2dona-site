// Vitrine das grade S: volume calculado na hora, gira de verdade e acende conforme o enchant.
{
const $ = i => document.getElementById(i), sec = $("armas"), cv = $("a3d"), E = CONFIG.enchant, A = CONFIG.armas, { calmo } = window.FX;
let peca = 0, nv = +$("ani").value, vis = false, pulso = 0, cor = [1, .9, .6], f = 0;
$("aabas").innerHTML = A.map((a, i) => `<button data-i="${i}" aria-pressed="${!i}">${a[0]}</button>`).join("");
const corDe = n => n >= 16 ? [255, 70, 40] : n > 3 ? [70 + (n - 4) * 6, 110 + (n - 4) * 7, 255] : [255, 226, 160], forca = n => n >= 16 ? 1.25 : n > 3 ? .25 + (n - 4) * .075 : 0;
function nivel(n) {
  nv = n; $("ani").value = n; const c = corDe(n); f = forca(n); cor = c.map(v => v / 255); $("anv").textContent = "+" + n; $("anv").style.textShadow = f ? `0 0 ${20 + f * 40}px rgb(${c})` : "none";
  sec.style.setProperty("--gl", `rgba(${c},.75)`); sec.style.setProperty("--go", f * .5); $("aen").disabled = n >= E.maximo;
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
const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D im,mp;uniform float a,H,g,t,f,pu,ap;uniform vec3 co;uniform vec2 px;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
vec2 uv(vec3 p){return vec2(p.x/a+.5,.5-p.y);}
float D(vec2 u){return u.x<0.||u.x>1.||u.y<0.||u.y>1.?0.:texture2D(mp,u).r;}
void main(){
  float c=cos(g),s=sin(g);vec3 X=vec3(c,0,-s),d=vec3(s,0,c),o=X*v.x+vec3(0,v.y,0);
  float R=min(H/max(abs(c),.001),a*.5/max(abs(s),.001)+abs(v.x)),st=2.*R/44.,k=-R;vec4 cl=vec4(0);bool ok=false;vec3 p;
  k+=st*h(gl_FragCoord.xy)*.5;
  for(int i=0;i<45;i++){p=o+d*k;float e=D(uv(p));if(e>.02&&abs(p.z)<e*H){ok=true;break;}k+=st;}
  vec3 L=vec3(0);
  if(ok){float b=k-st,m;for(int i=0;i<5;i++){m=(b+k)*.5;p=o+d*m;float e=D(uv(p));if(e>.02&&abs(p.z)<e*H)k=m;else b=m;}p=o+d*k;
    vec2 u=uv(p);cl=texture2D(im,u);if(cl.a>.01)cl.rgb/=cl.a;float al=smoothstep(.12,.75,cl.a);
    vec2 q=vec2(.0035/a,.0035);vec3 N=normalize(vec3((D(u-vec2(q.x,0.))-D(u+vec2(q.x,0.)))*H,(D(u+vec2(0.,q.y))-D(u-vec2(0.,q.y)))*H,.007));if(p.z>0.)N.z=-N.z;
    vec3 V=-d,l1=normalize(X*sin(t*.5)*.8+vec3(0,.5,0)-d);float df=max(0.,dot(N,l1)),fr=pow(1.-max(0.,dot(N,V)),2.5),lu=dot(cl.rgb,vec3(.34)),sp=pow(max(0.,dot(reflect(-l1,N),V)),26.);
    cl.rgb=cl.rgb*(.78+.46*df)+vec3(1.,.93,.8)*sp*(.10+lu*.45)+vec3(.5,.42,.75)*fr*.12;
    float w=n(vec2(p.x*16.,p.y*9.-t*1.3))*.6+n(vec2(p.x*34.,p.y*22.-t*2.2))*.4;cl.rgb+=co*(f*(.02+fr*.34+pow(w,3.)*.42)+pu*(.35+fr))*(.3+lu*.45);
    cl=vec4(cl.rgb*al,al);}
  if(f+pu>.01){float kx=max(abs(c),.24);vec2 u=vec2(v.x/kx/a+.5,.5-v.y);vec2 z=(vec2(n(vec2(v.x*9.,v.y*7.-t*1.5)),n(vec2(v.x*9.+9.,v.y*7.-t*1.8)))-.5);u+=z*vec2(.05,.03)+vec2(0.,.012);float o2=(u.x<0.||u.x>1.||u.y<0.||u.y>1.)?0.:texture2D(mp,u).g;
    float w=.55+.8*n(vec2(v.x*14.,v.y*10.-t*2.6));L=co*(pow(o2,1.7)*w*(f*1.15+pu*1.4))*(1.-cl.a*.8);}
  vec2 b=min(v/px+.5,.5-v/px);L*=smoothstep(0.,.07,min(b.x,b.y));gl_FragColor=vec4(cl.rgb+L,cl.a)*ap;}`;
let P = null;
if (gl && !calmo) {
  P = gl.createProgram(); let ok = true;
  for (const [t, s] of [[gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 v;uniform vec2 px;void main(){v=p*px*.5;gl_Position=vec4(p,0,1);}"], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(o)); ok = false; } gl.attachShader(P, o); }
  gl.bindAttribLocation(P, 0, "p"); gl.linkProgram(P); if (!ok || !gl.getProgramParameter(P, gl.LINK_STATUS)) P = null;
  else { gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
}
const U = {}, u1 = (k, v) => gl.uniform1f(U[k] ??= gl.getUniformLocation(P, k), v), carregar = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
let larg = 1, T = [], prop = 2 / 3, vez = 0, giro = -.5, vel = 0, solto = 0, ap = 0, puxa = null, pronta = false, lim = 9;
async function trocar(i) {
  const eu = ++vez, id = A[i][3]; pronta = true; if (!P) { foto.src = `img/${id}.webp`; foto.alt = A[i][1]; foto.hidden = false; cv.hidden = true; return; }
  try {
    const I = await Promise.all([carregar(`img/${id}.webp`), carregar(`img/${id}-v.webp`)]); if (eu !== vez) return; T.forEach(t => gl.deleteTexture(t));
    T = I.map((im, k) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !k); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); return t; });
    prop = I[0].naturalWidth / I[0].naturalHeight; gl.uniform1i(gl.getUniformLocation(P, "im"), 0); gl.uniform1i(gl.getUniformLocation(P, "mp"), 1); u1("a", prop); u1("H", A[i][4]); lim = A[i][5] || 9; giro = -.5; vel = 0; ap = 0; pulso = .5; medir();
  } catch { pronta = false; }
}
function medir() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !P) return; const e = Math.min(Math.min(devicePixelRatio, 1.25), 1000 / h) * LEVE.gl(); cv.width = w * e; cv.height = h * e; gl.viewport(0, 0, cv.width, cv.height); const alt = Math.max(1.16, prop * 1.25 * h / w); larg = alt * w / h; gl.uniform2f(gl.getUniformLocation(P, "px"), larg, alt); }
function quadro(s, d) {
  if (!T.length) return;
  if (puxa === null) { giro += vel * d; vel *= Math.exp(-d * 2.2); solto += d; if (solto > 1.2) { const m = Math.round(giro / Math.PI) * Math.PI, alvo = (lim < 9 ? 0 : m) + .62 * Math.min(1, lim) * Math.sin(s * .7); giro += (alvo - giro) * Math.min(1, d * 1.1); } }
  giro = Math.max(-lim * 9, Math.min(lim * 9, giro)); if (lim < 9) giro = Math.max(-lim, Math.min(lim, giro)); ap = Math.min(1, ap + d * 3); pulso = Math.max(0, pulso - d * 1.5);
  u1("g", giro); u1("t", s % 600); u1("f", f); u1("pu", pulso); u1("ap", ap); gl.uniform3f(U.co ??= gl.getUniformLocation(P, "co"), ...cor); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  // calcula só a faixa que a peça ocupa neste ângulo
  const lg = Math.min(1, 2 * (.62 * prop * Math.max(Math.abs(Math.cos(giro)), .24) + .14 + A[peca][4]) / larg); gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.floor(cv.width * (1 - lg) / 2), 0, Math.ceil(cv.width * lg), cv.height);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
cv.addEventListener("pointerdown", e => { puxa = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", e => { if (puxa === null) return; const d = (e.clientX - puxa) * .011; giro += d; vel = d * 32; puxa = e.clientX; }); for (const k of ["pointerup", "pointercancel"]) cv.addEventListener(k, () => { puxa = null; solto = 0; });
const entra = () => { vis = true; if (!pronta) trocar(peca); };
if (P) LEVE.anima(sec, { entra, medir, sai() { vis = false; }, pinta: quadro, solta() { vez++; pronta = false; T.forEach(t => gl.deleteTexture(t)); T = []; cv.width = cv.height = 1; } }, "120px 0px");
else new IntersectionObserver(e => { if (e[0].isIntersecting) entra(); }, { rootMargin: "300px 0px" }).observe(sec);
addEventListener("resize", () => vis && medir());
}
