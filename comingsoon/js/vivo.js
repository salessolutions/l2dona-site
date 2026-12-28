// Dá vida às figuras: respiram, piscam, sorriem e acendem magia e metal. O corpo não dobra.
// Uma tela só por seção; anima apenas a figura escolhida e só enquanto aparece.
window.Vivo = (cv, folga) => {
  const gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const VS = `attribute vec2 a;varying vec2 v;uniform float f;void main(){v=vec2(a.x,1.-a.y)*(1.+2.*f)-f;gl_Position=vec4(a*2.-1.,0,1);}`;
  // um programa por combinação de gestos: só entra na conta o que a figura usa de verdade
  const TIPO = [
    `x=e*(.72+.28*sin(t*2.1+I.));`,
    `{vec2 u=q/m.z;u.y*=.72;u.y+=.16;float f=n(vec2(u.x*3.,u.y*2.6+t*2.3))*.65+n(vec2(u.x*7.,u.y*6.+t*4.1))*.35;x=exp(-dot(u,u)*3.)*smoothstep(.22,.95,f+.18)*1.5;}`,
    `{float s=floor(t*11.);vec2 u=q/m.z*2.6;float a1=abs(n(u+vec2(s*3.1,t))-.5),a2=abs(n(u*1.7+vec2(s*1.7,-t))-.5);x=e*((1.-smoothstep(0.,.05,a1))*step(.35,h(vec2(s,1.)))+(1.-smoothstep(0.,.035,a2))*.8*step(.45,h(vec2(s,2.)))+.3);}`,
    `{float p=pow(max(0.,sin(t*1.15+I.*2.1+m.x*9.)),10.);vec2 u=abs(q)/m.z;vec2 w=abs(vec2(q.x+q.y,q.x-q.y))/m.z;x=(exp(-u.x*3.4-u.y*34.)+exp(-u.y*3.4-u.x*34.)+.45*exp(-w.x*7.-w.y*30.)+.45*exp(-w.y*7.-w.x*30.)+exp(-r*r*60.)*1.3)*p*1.5;}`,
    `{float g=atan(q.y,q.x);x=e*(.45+.2*sin(t*2.))+exp(-pow((r-.58-.05*sin(t*1.7))*9.,2.))*pow(.5+.5*sin(g*2.-t*3.2),3.)*.8+exp(-pow((r-.8)*12.,2.))*pow(.5+.5*sin(g*3.+t*2.3),4.)*.5;}`,
  ];
  const fonte = (tipos, boca, olhos, tira) => `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform sampler2D im,pi;uniform vec4 L0[4],L1[4],b,boca;uniform vec3 olho;uniform vec4 os;uniform float t,as,qd,so,fo,ro,pw,er;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 A=vec2(as,1),d=vec2(0),q;float e;vec3 luz=vec3(0);
  // respiração: o tronco inteiro sobe um nada, sem dobrar a imagem
  d.y=-.0022*fo*(1.-v.y)*(.5+.5*sin(t*1.25));
  ${boca ? `{vec2 z=vec2(ro*1.15);q=(v-boca.xy)*A;e=exp(-dot(q,q)/(ro*ro*.55));d+=e*so*vec2(-.0036,-.0042);q=(v-boca.zw)*A;e=exp(-dot(q,q)/(ro*ro*.55));d+=e*so*vec2(.0036,-.0042);
    q=(v-(boca.xy+boca.zw)*.5-vec2(0,-ro*1.5))*A;d.y-=so*.0016*exp(-dot(q,q)/(ro*ro*5.));}` : ""}
  ${tipos.map((k, i) => `{vec4 m=L0[${i}],k=L1[${i}];q=(v-m.xy)*A;float r=length(q)/m.z;if(r<2.){e=exp(-r*r*2.6);float x=0.;${TIPO[k].replaceAll("I.", i + ".")}luz+=k.rgb*x*m.w*(1.+pw*.9);}}`).join("\n  ")}
  vec2 s=v-d;vec4 c=vec4(0);
  if(s.x>0.&&s.y>0.&&s.x<1.&&s.y<1.){c=texture2D(im,s);
    ${tira ? `if(qd>=0.){vec2 z=(s-b.xy)/b.zw;if(z.x>0.&&z.x<1.&&z.y>0.&&z.y<1.){vec4 p=texture2D(pi,vec2(z.x,(clamp(z.y,.02,.98)+qd)/5.));c.rgb=c.rgb*(1.-p.a)+p.rgb*c.a;}}` : ""}}
  ${olhos ? `{q=(s-os.xy)*A;float o=exp(-dot(q,q)/(er*er));q=(s-os.zw)*A;o+=exp(-dot(q,q)/(er*er));luz+=olho*o*(.6+.22*sin(t*1.9)+pw*.45)*(qd<0.?1.:.15);}` : ""}
  vec2 bo=min(v+vec2(${folga.toFixed(3)}),1.+vec2(${folga.toFixed(3)})-v);luz*=smoothstep(0.,${folga.toFixed(3)},min(bo.x,bo.y));
  gl_FragColor=vec4(c.rgb+luz,c.a);}`;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0,1,0,0,1,1,1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const feitos = {}, hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }; let U;
  function programa(...a) {
    const chave = a.join("|"); if (!feitos[chave]) {
      const P = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fonte(...a)]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
      gl.bindAttribLocation(P, 0, "a"); gl.linkProgram(P); feitos[chave] = { P, U: new Proxy({}, { get: (o, k) => k in o ? o[k] : o[k] = gl.getUniformLocation(P, k) }) };
    }
    const f = feitos[chave]; gl.useProgram(f.P); U = f.U; gl.uniform1f(U.f, folga); gl.uniform1i(U.im, 0); gl.uniform1i(U.pi, 1);
  }
  const textura = (u, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  let ti, tp, rosto, g = {}, t0 = 0, prox = 1.4, pisca = -1;
  return {
    mostrar(img, tira, gesto, r) {
      if (ti) gl.deleteTexture(ti); if (tp) gl.deleteTexture(tp); tp = null; ti = textura(0, img); if (tira) tp = textura(1, tira);
      g = gesto; rosto = r; t0 = performance.now() / 1000; prox = 1.1; pisca = -1; programa(g.luz.map(l => l[4]), !!r?.m, !!g.olhos, !!tira);
      const l0 = new Float32Array(16), l1 = new Float32Array(16);
      g.luz.forEach((l, i) => { l0.set(l.slice(0, 4), i * 4); l1.set([...hex(l[5]), l[4]], i * 4); });
      gl.uniform4fv(U.L0, l0); gl.uniform4fv(U.L1, l1);
      gl.uniform1f(U.as, img.naturalWidth / img.naturalHeight); gl.uniform1f(U.fo, g.folego || 1); gl.uniform1f(U.er, g.olhos ? r.r * .38 : 0);
      if (g.olhos) gl.uniform3fv(U.olho, hex(g.olhos));
      if (r) { const [a, c] = r.o; gl.uniform4f(U.b, ...r.b); gl.uniform4f(U.os, ...a, ...c); }
      gl.uniform4f(U.boca, ...(r?.m ? r.m.flat() : [0, 0, 0, 0])); gl.uniform1f(U.ro, r?.m ? r.r : 0);
    },
    solta() { if (ti) gl.deleteTexture(ti); if (tp) gl.deleteTexture(tp); ti = tp = null; cv.width = cv.height = 1; },
    medir(w, h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); },
    pinta(T) {
      if (!ti || gl.isContextLost()) return; const t = T - t0;
      let q = -1; if (tp) { if (pisca < 0 && t > prox) { pisca = t; prox = t + (Math.random() < .22 ? .42 : 2.2 + Math.random() * 3); } if (pisca >= 0) { const d = (t - pisca) * 1000, c = d < 90 ? d / 90 : d < 150 ? 1 : 1 - (d - 150) / 190; q = Math.min(4, Math.round(c * 5) - 1); if (d > 340) { pisca = -1; q = -1; } } }
      const s = Math.max(0, Math.sin((t - .5) * .9)), golpe = Math.max(0, 1 - (t % 6.2) / 1.1) ** 2;
      gl.uniform1f(U.t, t + 20); gl.uniform1f(U.qd, Math.max(-1, q)); gl.uniform1f(U.so, (g.sorri || 0) * s * s * (3 - 2 * s)); gl.uniform1f(U.pw, golpe);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    perdeu: () => gl.isContextLost()
  };
};
