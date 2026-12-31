/* Builds one stretch of road and everything around it. */
(function () {
  const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => x < a ? a : x > b ? b : x, sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  function RNG(s) { s = (s * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  /* value noise */
  const P = new Float32Array(65536); { const r = RNG(77); for (let i = 0; i < 65536; i++) P[i] = r() * 2 - 1; }
  const h2 = (x, y) => P[((x & 255) << 8) | (y & 255)];
  function noise(x, y) { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, v = y - Y; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(h2(X, Y), h2(X + 1, Y), u), lerp(h2(X, Y + 1), h2(X + 1, Y + 1), u), v); }
  const fbm = (x, y, o) => { let s = 0, a = 1, n = 0; for (let i = 0; i < o; i++) { s += noise(x, y) * a; n += a; a *= .5; x = x * 2.03 + 17; y = y * 2.03 + 9; } return s / n; };

  /* ---------- road ---------- */
  const DS = 4;
  function makeTrack(th, lv, seed) {
    for (let tries = 0; tries < 60; tries++) {
      const r = RNG(seed * 131 + tries * 977 + 5), L = lerp(th.len[0], th.len[1], lv / 4), k = [], gr = [];
      const n = Math.round(L / DS) + 90; let head = 0, dir = r() < .5 ? 1 : -1, bends = [];
      const push = (kk, len, g) => { const c = Math.max(1, Math.round(len / DS)); for (let i = 0; i < c; i++) { k.push(kk); gr.push(g); } };
      push(0, 120, 0);
      if (th.style === 'ghat') {
        let side = dir; const g = th.grade; head = 0; { const a = 62 * Math.PI / 180 * side; push(a / 90, 90, g * .5); head += a; }
        while (k.length < n) {
          const leg = lerp(th.st[0], th.st[1], r()), wob = (r() - .5) * .5, half = leg / 2;
          push(wob / half, half, g); push(-wob / half, half, g);
          const R = lerp(th.R[0], th.R[1], r()), tgt = -side * lerp(58, 74, r()) * Math.PI / 180, a = tgt - head; bends.push(k.length + Math.round(Math.abs(a) * R / DS / 2)); push(a / (Math.abs(a) * R), Math.abs(a) * R, g * .35); head = tgt; side = -side;
          if (r() < .3) { push(0, 40, g * .6); }
        }
      } else while (k.length < n) {
        push((r() - .5) * .0006, lerp(th.st[0], th.st[1], r() * r()), (r() - .5) * 2 * th.grade + (th.climb ? th.grade * .5 : 0));
        let a = lerp(th.ang[0], th.ang[1], r()) * Math.PI / 180; const lim = 1.15; if (Math.abs(head + a * dir) > lim || r() < .55) dir = -dir; if (Math.abs(head + a * dir) > lim) dir = -dir; if (Math.abs(head + a * dir) > lim * 1.3) a *= .5;
        const R = lerp(th.R[0], th.R[1], Math.pow(r(), 1.3)); push(dir / R, a * R, (r() - .5) * 2 * th.grade + (th.climb ? th.grade * .5 : 0)); head += a * dir;
        if (r() < .3 && th.style !== 'town') { const b = a * .7; push(-dir / R, b * R, 0); head -= b * dir; }
      }
      k.length = n; gr.length = n;
      const smooth = (a, w) => { const o = new Float32Array(a.length); for (let i = 0; i < a.length; i++) { let s = 0, c = 0; for (let j = -w; j <= w; j++) { const q = clamp(i + j, 0, a.length - 1); s += a[q]; c++; } o[i] = s / c; } return o; };
      const K = smooth(smooth(k, 2), th.style === 'ghat' ? 1 : 4), G = smooth(smooth(gr, 8), 6);
      const T = { n, DS, w: th.w, x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), h: new Float32Array(n), k: K, bank: new Float32Array(n), bends };
      let x = 0, y = th.sea ? 4.5 : th.lagoon ? 1.5 : th.bridge ? 7 : 20, z = 0, h = 0;
      for (let i = 0; i < n; i++) { T.x[i] = x; T.y[i] = y; T.z[i] = z; T.h[i] = h; T.bank[i] = clamp(-K[i] * 7, -.075, .075); h += K[i] * DS; x += Math.sin(h) * DS; z += Math.cos(h) * DS; y += G[i] * DS; if (th.lake) y = clamp(y, 2.4, 6); else if (th.sea) y = clamp(y, 3.6, 7.5); else if (th.lagoon) y = clamp(y, 1.25, 1.9); else if (th.bridge) { const f = i / n, up = clamp(Math.min(f - .12, .88 - f) / .16, 0, 1); y = 5 + 5.5 * up * up * (3 - 2 * up); } if (th.id === 'delta' || th.flat) y = lerp(y, 20, .02); }
      T.y = smooth(T.y, 5); T.bank = smooth(T.bank, 4);
      T.start = 24; T.finish = n - 48; T.len = (T.finish - T.start) * DS;
      const cell = new Map(), cs = 24, key = (a, b) => a * 73856093 ^ b * 19349663; let bad = false;
      for (let i = 0; i < n; i++) { const a = Math.floor(T.x[i] / cs), b = Math.floor(T.z[i] / cs), kk = key(a, b); let l = cell.get(kk); if (!l) cell.set(kk, l = []); l.push(i); }
      T.near = (px, pz, rad) => { const out = [], c = Math.ceil(rad / cs), a = Math.floor(px / cs), b = Math.floor(pz / cs); for (let i = -c; i <= c; i++) for (let j = -c; j <= c; j++) { const l = cell.get(key(a + i, b + j)); if (l) for (const q of l) out.push(q); } return out; };
      const lim = th.w * 2 + 11; for (let i = 0; i < n && !bad; i += 2) for (const j of T.near(T.x[i], T.z[i], lim)) if (Math.abs(i - j) * DS > 90 && Math.hypot(T.x[i] - T.x[j], T.z[i] - T.z[j]) < lim) { bad = true; break; }
      if (bad) continue;
      T.at = (s, o) => { o = o || {}; const f = clamp(s / DS, 0, n - 1.001), i = f | 0, t = f - i; o.x = lerp(T.x[i], T.x[i + 1], t); o.y = lerp(T.y[i], T.y[i + 1], t); o.z = lerp(T.z[i], T.z[i + 1], t); o.h = lerp(T.h[i], T.h[i + 1], t); o.k = lerp(T.k[i], T.k[i + 1], t); o.bank = lerp(T.bank[i], T.bank[i + 1], t); o.g = (T.y[i + 1] - T.y[i]) / DS; return o; };
      T.pos = (s, d, o) => { o = T.at(s, o); o.x += -Math.cos(o.h) * d; o.z += Math.sin(o.h) * d; o.y += d * o.bank; return o; };
      T.locate = (px, pz, hint, o) => { let bi = 0, bd = 1e9; const a = hint == null ? 0 : Math.max(0, hint - 14), b = hint == null ? n - 1 : Math.min(n - 1, hint + 14); for (let i = a; i <= b; i++) { const d = (T.x[i] - px) ** 2 + (T.z[i] - pz) ** 2; if (d < bd) { bd = d; bi = i; } } const sx = Math.sin(T.h[bi]), cz = Math.cos(T.h[bi]), dx = px - T.x[bi], dz = pz - T.z[bi]; o = o || {}; o.i = bi; const al = dx * sx + dz * cz; o.s = bi * DS + clamp(al, -DS, DS); const c = T.at(o.s); o.h = c.h; o.k = c.k; o.g = c.g; o.d = (px - c.x) * -Math.cos(c.h) + (pz - c.z) * Math.sin(c.h); o.y = c.y + clamp(o.d, -T.w - 2, T.w + 2) * c.bank; o.bank = c.bank; return o; };
      return T;
    }
    throw new Error('no track for ' + th.id + ' ' + seed);
  }

  /* ---------- textures ---------- */
  const TX = {}; let texReady = null;
  function loadTex(phone) {
    if (texReady) return texReady; const L = new THREE.TextureLoader(), list = { asphalt: 'jpg', asphalt_n: 'jpg', grass: 'jpg', blades: 'jpg', dirt: 'jpg', dry: 'jpg', sand: 'jpg', rocky: 'jpg', ground_n: 'jpg', rock: 'jpg', rock_n: 'jpg', snow: 'jpg', noise: 'png', plaster: 'jpg', leaves: 'webp', frond: 'webp', pine: 'webp', tuft: 'webp', bark: 'jpg', water_n: 'jpg' };
    return texReady = Promise.all(Object.keys(list).map(k => new Promise((ok, no) => L.load(window.TEXDATA ? window.TEXDATA[k] : (window.TEXBASE || '') + 'tex/' + k + '.' + list[k], t => { t.wrapS = t.wrapT = /leaves|frond|pine|tuft/.test(k) ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; if (!/_n$|noise/.test(k)) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = phone ? (k === 'asphalt' ? 4 : 1) : k === 'asphalt' ? 8 : 3; TX[k] = t; ok(); }, undefined, () => no(new Error('texture ' + k))))));
  }

  /* ---------- sky ---------- */
  const SKYF = `precision highp float; varying vec2 vUv; uniform vec3 zen,hor,sunD,sunC,cc,cd,gnd; uniform float cloud,night,seed,I;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float f(vec2 p){float s=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<7;i++){s+=a*n(p);p=m*p;a*=.5;}return s;}
  void main(){ float ph=(vUv.x-.5)*6.2831853, th=(vUv.y-.5)*3.14159265; vec3 d=vec3(cos(th)*sin(ph),sin(th),cos(th)*cos(ph));
    float y=max(d.y,0.); vec3 c=mix(hor,zen,1.-pow(1.-y,3.2)); float mu=max(dot(d,sunD),0.);
    vec3 hz=mix(hor,hor*sunC*1.15,pow(mu,3.)*.7); c=mix(hz,c,smoothstep(0.,.42,y));
    c+=sunC*(pow(mu,6.)*.16+pow(mu,40.)*.30+pow(mu,350.)*.9)*(night>.9?.25:1.);
    float disc=smoothstep(.99955,.99985,mu);
    float dens=0.; if(d.y>.005){ vec2 p=d.xz/(d.y+.16)*1.15+seed; vec2 w=vec2(f(p*.8+3.1),f(p*.8+7.7)); float a=f(p+w*.9); dens=smoothstep(cloud,cloud+.26,a);
      float b=f(p+w*.9+normalize(sunD.xz+.001)*.10); float lit=clamp(.55+(a-b)*4.5+.12*mu,0.,1.); vec3 k=mix(cd,cc,lit*(1.-.45*smoothstep(cloud+.1,cloud+.5,a))); k+=sunC*pow(mu,12.)*(1.-dens)*.7; float fade=smoothstep(.0,.16,d.y); c=mix(c,mix(hz,k,.35+.65*fade),dens*(.25+.75*fade)); }
    c+=sunC*disc*(1.-dens*.95)*(night>.9?3.:40.);
    if(night>.8){ vec2 g=vec2(ph*190./3.14,th*190./3.14); float s=h(floor(g)); vec2 q=fract(g)-.5; c+=vec3(.8,.85,1.)*step(.993,s)*smoothstep(.32,.0,length(q))*(1.-dens)*smoothstep(.05,.3,d.y)*(.3+.9*h(floor(g)+9.)); }
    if(d.y<0.) c=mix(hz,gnd,smoothstep(0.,-.10,d.y));
    gl_FragColor=vec4(c,1.); }`;
  function makeSky(rd, S, gnd, seed, hi) {
    const el = S.el * Math.PI / 180, az = S.az * Math.PI / 180, sunD = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
    const w = hi ? 2048 : 1024, rt = new THREE.WebGLRenderTarget(w, w / 2, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); rt.texture.mapping = THREE.EquirectangularReflectionMapping; rt.texture.wrapS = THREE.RepeatWrapping;
    const v = a => new THREE.Vector3(...a), m = new THREE.ShaderMaterial({ uniforms: { zen: { value: v(S.zen) }, hor: { value: v(S.hor) }, sunD: { value: sunD }, sunC: { value: v(S.sun) }, cc: { value: v(S.cc) }, cd: { value: v(S.cd) }, gnd: { value: v(gnd) }, cloud: { value: S.cloud }, night: { value: S.night || 0 }, seed: { value: seed % 40 }, I: { value: S.I } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: SKYF, depthTest: false, depthWrite: false });
    const sc = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); const tm = rd.toneMapping; rd.toneMapping = THREE.NoToneMapping; rd.setRenderTarget(rt); rd.render(sc, new THREE.Camera()); rd.setRenderTarget(null); rd.toneMapping = tm; m.dispose();
    const pg = new THREE.PMREMGenerator(rd), env = pg.fromEquirectangular(rt.texture); pg.dispose();
    const dome = new THREE.Mesh(new THREE.SphereGeometry(3800, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: rt.texture } }, vertexShader: 'varying vec3 vd;void main(){vd=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D t;varying vec3 vd;void main(){vec3 d=normalize(vd);vec2 uv=vec2(atan(d.x,d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);gl_FragColor=vec4(min(textureLod(t,uv,0.).rgb,vec3(12.)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
    dome.renderOrder = 6; /* last, so it only fills what is left */ dome.frustumCulled = false; return { rt, env: env.texture, envRT: env, dome, sunD };
  }

  /* ---------- light materials ----------
     Phones get a cheaper surface (Lambert) with sky light added by hand. Bigger machines get the full one. */
  const AMB = { ambS: { value: new THREE.Vector3(1, 1, 1) }, ambG: { value: new THREE.Vector3(.3, .3, .3) } };
  const LT = { on: false };
  function mat(o) {
    if (!LT.on) { const m = new THREE.MeshStandardMaterial(o); m.shadowSide = THREE.DoubleSide; return m; }
    const q = Object.assign({}, o); for (const k of ['roughness', 'metalness', 'envMapIntensity', 'normalScale']) delete q[k]; const m = new THREE.MeshLambertMaterial(q); m.shadowSide = THREE.DoubleSide;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, AMB); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 ambS,ambG;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ vec3 wn=inverseTransformDirection(normal,viewMatrix); reflectedLight.indirectDiffuse+=mix(ambG,ambS,.5+.5*wn.y)*diffuseColor.rgb; }'); }; m.customProgramCacheKey = () => 'lam'; return m;
  }
  /* ---------- ground and road shading ---------- */
  const COMMON = `uniform sampler2D tN; uniform float uTime; float nz(vec2 p){return texture2D(tN,p).r;}`;
  const LAMP = `uniform float uLamp; uniform float uLampW; vec3 lampAt(vec2 r){ if(uLamp<.01) return vec3(0.); float s=mod(r.y+uLampW*2.,34.)-17.; vec2 a=vec2(r.x-uLampW,s),b=vec2(r.x+uLampW,s); float q=exp(-dot(a,a)/70.)+exp(-dot(b,b)/70.); return vec3(1.,.70,.38)*q*uLamp; }`;
  function patch(mat, un, vs, fs) {
    const key = mat.type + fs.head + fs.color; mat.customProgramCacheKey = () => key; const first = mat.isMeshLambertMaterial ? mat.onBeforeCompile : null;
    mat.onBeforeCompile = s => { if (first) first(s); Object.assign(s.uniforms, un); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vs.head).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vs.body); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + LAMP + fs.head).replace('#include <map_fragment>', fs.color).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (fs.rough || '')).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (fs.normal || '')).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + (fs.light || '')); }; return mat;
  }
  function roadMaterial(th, U, wet) {
    const m = wet > .1 ? new THREE.MeshStandardMaterial({ roughness: .92, metalness: 0 }) : mat({ roughness: .92, metalness: 0 });
    const lanes = th.oneway ? 3 : 2;
    return patch(m, Object.assign({ tA: { value: TX.asphalt }, tAn: { value: TX.asphalt_n }, tS: { value: TX[th.shoulder] }, uW: { value: th.w } }, U),
      { head: 'attribute vec2 rd; varying vec2 vR;', body: 'vR=rd;' },
      { head: `varying vec2 vR; uniform sampler2D tA,tAn,tS; uniform float uW,uWet,uSnow; float ln(float x,float w){float a=fwidth(x)*1.2;return 1.-smoothstep(w-a*.2,w+a,abs(x));} float gWet;`,
        color: `vec2 p=vR; float ad=abs(p.x); vec3 a=texture2D(tA,p/6.5).rgb; vec3 a2=texture2D(tA,p.yx/17.+.37).rgb; float big=nz(p/vec2(31.,47.)); vec3 c=mix(vec3(.082,.083,.084),mix(a,a2,.38),.66)*mix(.70,1.06,big);
          vec2 cell=vec2(floor((p.x+uW)/${(th.w * 2 / 5).toFixed(2)}),floor(p.y/7.)); float hp=fract(sin(dot(cell,vec2(12.9,78.2)))*43758.5); c*=hp>.94?.70:1.;
          float lw=${(th.w * 2 / lanes).toFixed(3)}; float inl=mod(p.x+uW,lw)-lw*.5; float tr=exp(-(abs(inl)-.78)*(abs(inl)-.78)*8.6); c*=1.-.20*tr; c*=1.-.10*exp(-inl*inl*4.);
          float wear=smoothstep(.30,.62,nz(p*vec2(.21,.13))+.18*a.r); float e=ln(ad-(uW-.32),.065); float dash=${th.oneway ? 'step(mod(p.y,9.),3.2)' : th.style === 'ghat' ? '1.' : 'step(mod(p.y,9.),4.2)'};
          float mid=${th.oneway ? `(ln(p.x-lw*.5,.06)+ln(p.x+lw*.5,.06))*dash` : th.style === 'ghat' ? `(ln(p.x-.12,.05)+ln(p.x+.12,.05))` : `ln(p.x,.065)*dash`}; vec3 yel=${th.style === 'ghat' || th.id === 'ladakh' ? 'vec3(.82,.56,.07)' : 'vec3(.80,.79,.74)'};
          c=mix(c,vec3(.78,.77,.73),e*wear*.9); c=mix(c,yel,clamp(mid,0.,1.)*wear*.92);
          float dirt=smoothstep(uW-.9,uW+.35,ad+(nz(p*vec2(.09,.045))-.5)*2.6); vec3 sh=texture2D(tS,p/3.2).rgb*.9; c=mix(c,sh,dirt*.93); c=mix(c,vec3(.80,.83,.87),uSnow*smoothstep(uW-1.9,uW+.2,ad+(nz(p*.07)-.5)*3.2));
          gWet=uWet*(1.-.5*dirt); float pud=smoothstep(.50,.66,nz(p/vec2(9.,23.))+.12*tr); c*=mix(1.,.50,gWet*(.55+.45*pud)); diffuseColor.rgb*=c;`,
        rough: `roughnessFactor=mix(.92,mix(.30,.045,pud),gWet);`,
        normal: LT.on && !(wet > .1) ? '' : `{ vec2 q=(texture2D(tAn,vR/6.5).xy-.5)*mix(1.1,.18,gWet*pud); normal=normalize(normal+(viewMatrix*vec4(q.x,0.,q.y,0.)).xyz); }`,
        light: `reflectedLight.directDiffuse+=lampAt(vR)*diffuseColor.rgb*(1.+gWet);` });
  }
  function groundMaterial(th, U, snow) {
    const m = mat({ roughness: .96, metalness: 0 }), t = th.tint, L = LT.on;
    return patch(m, Object.assign({ t0: { value: TX[th.shoulder] }, t1: { value: TX[th.main] }, t2: { value: TX[th.second] }, tR: { value: TX.rock }, tRn: { value: TX.rock_n }, tGn: { value: TX.ground_n }, tB: { value: TX.blades }, uT: { value: new THREE.Vector3(...t) } }, U),
      { head: 'attribute vec3 rd; varying vec3 vR; varying vec3 vW; varying vec3 vNw;', body: 'vR=rd; vW=(modelMatrix*vec4(transformed,1.)).xyz; vNw=normal;' },
      { head: `varying vec3 vR,vW,vNw; uniform sampler2D t0,t1,t2,tR,tRn,tGn,tB; uniform vec3 uT; uniform float uSnow,uWet; float gR,gFl;`,
        color: `vec2 p=vW.xz; float big=nz(p/170.),mid=nz(p/37.+.3); vec3 a=${L ? `texture2D(t1,p/${th.main === 'blades' ? '3.1' : '4.6'}).rgb` : `mix(texture2D(t1,p/${th.main === 'blades' ? '2.1' : '3.9'}).rgb,texture2D(t1,(p.yx+nz(p/90.)*9.)/11.3+.4).rgb,.5)`}*uT; vec3 b=${L ? 'texture2D(t2,p/7.3).rgb' : 'mix(texture2D(t2,p/6.1).rgb,texture2D(t2,p.yx/19.).rgb,.4)'}*mix(vec3(1.),uT,.5); float w2=smoothstep(.46,.66,mid*.65+big*.45); vec3 c=mix(a,b,w2*${th.paddy ? '.35' : '.85'}); gFl=0.;
          ${th.mustard ? `{ vec2 g=vec2(p.x/64.,p.y/46.)+vec2(nz(p/300.)*.8,0.); vec2 id=floor(g),f=abs(fract(g)-.5); float hh=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5); float bund=smoothstep(.476,.486,max(f.x,f.y)); float rf=1.-smoothstep(.12,.5,fwidth(p.x)+fwidth(p.y)); vec3 rows=vec3(.92+.12*sin((hh>.5?p.x:p.y)*5.2)*rf); float lum=dot(a,vec3(.34)); vec3 q=hh<.62?vec3(1.0,.74,.03)*(.42+lum*1.5):a*vec3(.78,1.12,.55); q*=rows*mix(.86,1.1,mid); float far=smoothstep(2.4,6.,vR.x); c=mix(c,mix(q,texture2D(t0,p/3.).rgb*.95,bund),far); }` : th.salt ? `{ float g=dot(texture2D(t1,p/5.3).rgb,vec3(.33)); vec2 w=p+vec2(nz(p/41.),nz(p.yx/37.))*13.; vec2 s=vec2(w.x+w.y*.5,w.y*.87)/5.2; vec2 fs=abs(fract(s)-.5); float ed=max(fs.x,max(fs.y,abs(fract(s.x-s.y)-.5))); float fd=1.-smoothstep(.10,.42,fwidth(p.x)+fwidth(p.y)); vec3 st=vec3(.585,.60,.625)*(.62+g*.75)*mix(.86,1.08,mid); st=mix(st,vec3(.80,.80,.79),smoothstep(.40,.49,ed)*.85*fd); st=mix(st,vec3(.36,.31,.25),smoothstep(.50,.64,big*.6+mid*.4)*.6); c=mix(c*vec3(.95,.9,.85),st,smoothstep(1.4,5.5,vR.x+(mid-.5)*3.)); }` : th.paddy ? `{ vec2 g=vec2(p.x/34.,p.y/23.)+vec2(nz(p/300.)*.8,0.); vec2 id=floor(g),f=abs(fract(g)-.5); float hh=fract(sin(dot(id,vec2(41.3,289.1)))*4375.5); float bund=smoothstep(.470,.482,max(f.x,f.y+.0)); float rf=1.-smoothstep(.12,.5,fwidth(p.x)+fwidth(p.y)); vec3 rows=vec3(.88+.16*sin((hh>.5?p.x:p.y)*4.2)*rf); vec3 q=a*(hh<.33?vec3(.95,1.08,.72):hh<.6?vec3(1.22,1.16,.62):hh<.84?vec3(.80,.95,.62):vec3(.62,.60,.44))*rows; float far=smoothstep(2.,9.,vR.x); gFl=step(.84,hh)*(1.-bund)*far; c=mix(c,mix(q,texture2D(t0,p/3.).rgb*.95+vec3(.0,.03,.0),bund),far); c=mix(c,vec3(.16,.17,.12),gFl*.75); }` : ''}
          ${th.tea ? `{ float far=smoothstep(5.,12.,vR.x)*smoothstep(.40,.52,big); float yy=vW.y*1.15+nz(p/24.)*2.2; float r=abs(fract(yy*.62)-.5)*2.; float gap=smoothstep(.62,.95,r); vec3 q=texture2D(tB,p/2.3).rgb*vec3(.44,.68,.30)*(1.15-.35*r); q=mix(q,vec3(.13,.10,.07),gap*.8); c=mix(c,q,far*smoothstep(.55,.75,vNw.y)); }` : ''}
          float sl=1.-vNw.y; float rk=smoothstep(${th.id === 'ladakh' ? '.16,.42' : '.22,.42'},sl+(mid-.5)*.14); vec2 q1=vW.zy/7.,q2=vW.xy/7.; vec3 aw=abs(vNw); float tx=aw.x/(aw.x+aw.z+.001); vec3 rc=${L ? 'texture2D(tR,tx>.5?q1:q2).rgb' : 'mix(texture2D(tR,q2).rgb,texture2D(tR,q1).rgb,tx)'}*${th.id === 'ladakh' ? 'vec3(1.02,.90,.80)' : th.lake ? 'vec3(.55,.52,.48)' : th.id === 'western' ? 'vec3(.36,.35,.31)' : 'vec3(.62,.40,.25)'}; c=mix(c,rc,rk); gR=rk;
          float sh=1.-smoothstep(.4,${th.paddy ? '3.2' : '5.'},vR.x+(mid-.5)*4.); c=mix(c,texture2D(t0,p/3.2).rgb*.95,sh*(1.-rk)); c*=mix(.80,1.14,big);
          float sn=uSnow*smoothstep(.62-.5*uSnow,.80-.3*uSnow,mid*.5+big*.5+(vNw.y-.8)*.7); c=mix(c,vec3(.84,.88,.93),sn); c*=1.-.32*uWet; diffuseColor.rgb*=c;`,
        rough: `roughnessFactor=mix(mix(.96,.62,uWet*.7),.06,gFl);`,
        normal: L ? '' : `{ vec2 q=(texture2D(tGn,vW.xz/3.1).xy-.5)*.9*(1.-gFl); vec3 rn=(texture2D(tRn,mix(vW.xy,vW.zy,step(.5,abs(vNw.x)))/7.).xyz-.5)*2.; vec3 k=mix(vec3(q.x,0.,q.y),vec3(rn.x*abs(vNw.z),rn.y,rn.x*abs(vNw.x))*.9,gR); normal=normalize(normal+(viewMatrix*vec4(k,0.)).xyz); }`,
        light: `reflectedLight.directDiffuse+=lampAt(vec2((uLampW+max(vR.x-1.5,0.))*vR.z,vR.y))*diffuseColor.rgb;` });
  }

  window.WORLD = { RNG, noise, fbm, makeTrack, loadTex, TX, makeSky, roadMaterial, groundMaterial, lerp, clamp, sm, DS, mat, AMB, LT };
})();
