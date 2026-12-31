/* Car body builder.
   Each car is a hand-laid cage of quads (bonnet, doors, arches, glass) that is
   mirrored, cut for windows / lamps / grille and then smoothed (Catmull-Clark). */
(function () {
  const V3 = (x, y, z) => [x, y, z];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const curve = (pts, x) => { // smooth piecewise curve through [x,y] points (x ascending)
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
      const t = (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]);
      return lerp(pts[i - 1][1], pts[i][1], t * t * (3 - 2 * t) * .6 + t * .4);
    }
    return pts[pts.length - 1][1];
  };
  const ek = (a, b) => a < b ? a * 100000 + b : b * 100000 + a;

  class Mesh {
    constructor() { this.V = []; this.F = []; this.sharp = new Map(); this.line = new Map(); this.pin = new Map(); }
    v(p) { this.V.push(p); return this.V.length - 1; }
    f(v, m, g) { this.F.push({ v, m: m || 'paint', g: g || '' }); }
    mirror() {
      const n = this.V.length, map = [];
      for (let i = 0; i < n; i++) map[i] = Math.abs(this.V[i][0]) < 1e-5 ? i : this.v([-this.V[i][0], this.V[i][1], this.V[i][2]]);
      const F = this.F.slice();
      for (const f of F) this.f(f.v.map(i => map[i]).reverse(), f.m, f.g ? f.g.replace(/_L$/, '_R') : '');
      for (const [k, s] of [...this.sharp]) { const a = Math.floor(k / 100000), b = k % 100000; this.sharp.set(ek(map[a], map[b]), s); }
      for (const [k, s] of [...this.line]) { const a = Math.floor(k / 100000), b = k % 100000; if (map[a] !== a || map[b] !== b) this.line.set(ek(map[a], map[b]), s + '_R'); }
      this.map = map;
    }
    faceN(f) {
      let n = [0, 0, 0]; const p = f.v.map(i => this.V[i]);
      for (let i = 0; i < p.length; i++) n = add(n, cross(p[i], p[(i + 1) % p.length]));
      return norm(n);
    }
    /* pull a group of faces inwards, leaving a border strip */
    inset(group, d, depth, border, sharp, pin) {
      const set = this.F.filter(f => f.g === group); if (!set.length) return;
      const cnt = new Map();
      for (const f of set) for (let i = 0; i < f.v.length; i++) { const k = ek(f.v[i], f.v[(i + 1) % f.v.length]); cnt.set(k, (cnt.get(k) || 0) + 1); }
      const inw = new Map(), nrm = new Map(), edges = [];
      for (const f of set) {
        const n = this.faceN(f);
        for (let i = 0; i < f.v.length; i++) {
          const a = f.v[i], b = f.v[(i + 1) % f.v.length];
          for (const q of [a]) nrm.set(q, add(nrm.get(q) || [0, 0, 0], n));
          if (cnt.get(ek(a, b)) === 1) {
            const e = sub(this.V[b], this.V[a]); if (Math.hypot(...e) < 1e-4) continue;
            const dir = norm(cross(n, norm(e)));
            edges.push([a, b]);
            for (const q of [a, b]) { const l = inw.get(q) || []; l.push(dir); inw.set(q, l); }
          }
        }
      }
      const nu = new Map();
      for (const [q, l] of inw) {
        let s = [0, 0, 0]; for (const x of l) s = add(s, x);
        const k = l.length > 1 ? clamp(1 + dot(l[0], l[1]), .45, 2) : 1;
        const n = norm(nrm.get(q));
        nu.set(q, this.v(sub(add(this.V[q], mul(s, d / k)), mul(n, depth))));
      }
      for (const [k, c] of cnt) if (c > 1 && this.line.has(k)) { const a = Math.floor(k / 100000), b = k % 100000, t = this.line.get(k); if (nu.has(a) || nu.has(b)) { this.line.delete(k); this.line.set(ek(nu.has(a) ? nu.get(a) : a, nu.has(b) ? nu.get(b) : b), t); } }
      if (pin) for (const [q, l] of inw) if (l.length > 1 && dot(l[0], l[1]) < .72) this.pin.set(nu.get(q), pin);
      for (const f of set) f.v = f.v.map(i => nu.has(i) ? nu.get(i) : i);
      for (const [a, b] of edges) {
        this.f([a, b, nu.get(b), nu.get(a)], typeof border === 'function' ? border(a, b) : border, '');
        if (sharp) this.sharp.set(ek(nu.get(a), nu.get(b)), sharp);
      }
    }
    subdivide() {
      const V = this.V, F = this.F, out = new Mesh();
      out.V = V.map(p => p.slice());
      const E = new Map();
      const fp = F.map(f => { let c = [0, 0, 0]; for (const i of f.v) c = add(c, V[i]); c = mul(c, 1 / f.v.length); return out.v(c); });
      F.forEach((f, fi) => {
        for (let i = 0; i < f.v.length; i++) {
          const a = f.v[i], b = f.v[(i + 1) % f.v.length], k = ek(a, b);
          let e = E.get(k); if (!e) E.set(k, e = { a, b, f: [], s: this.sharp.get(k) || 0, l: this.line.get(k) }); e.f.push(fi);
        }
      });
      const ve = V.map(() => []), vf = V.map(() => []);
      F.forEach((f, fi) => f.v.forEach(i => vf[i].push(fi)));
      for (const [k, e] of E) {
        ve[e.a].push(e); ve[e.b].push(e);
        const m = mul(add(V[e.a], V[e.b]), .5); let p = m;
        if (e.f.length === 2 && e.s < 1) {
          const sm = mul(add(add(V[e.a], V[e.b]), add(out.V[fp[e.f[0]]], out.V[fp[e.f[1]]])), .25);
          p = e.s > 0 ? mix3(sm, m, e.s) : sm;
        }
        e.p = out.v(p);
        const s2 = Math.max(0, e.s - 1);
        if (s2 > 0) { out.sharp.set(ek(e.a, e.p), s2); out.sharp.set(ek(e.p, e.b), s2); }
        if (e.l) { out.line.set(ek(e.a, e.p), e.l); out.line.set(ek(e.p, e.b), e.l); }
      }
      for (let i = 0; i < V.length; i++) {
        const es = ve[i]; if (!es.length) continue;
        const sh = es.filter(e => e.f.length < 2 || e.s > 0), n = vf[i].length;
        let sm = null;
        if (!es.some(e => e.f.length < 2)) {
          let Q = [0, 0, 0], R = [0, 0, 0];
          for (const f of vf[i]) Q = add(Q, out.V[fp[f]]); Q = mul(Q, 1 / n);
          for (const e of es) R = add(R, mul(add(V[e.a], V[e.b]), .5)); R = mul(R, 1 / es.length);
          sm = mul(add(add(Q, mul(R, 2)), mul(V[i], n - 3)), 1 / n);
        }
        let p;
        const pn = this.pin.get(i) || 0; if (pn > 1) out.pin.set(i, pn - 1);
        if (sh.length >= 3 || pn > 0) p = V[i];
        else if (sh.length === 2) {
          const o = sh.map(e => V[e.a === i ? e.b : e.a]);
          p = mul(add(mul(V[i], 6), add(o[0], o[1])), 1 / 8);
          if (sm) { const s = Math.min(1, (Math.min(sh[0].s, 9) + Math.min(sh[1].s, 9)) / 2); p = mix3(sm, p, s); }
        } else p = sm || V[i];
        out.V[i] = p.slice();
      }
      F.forEach((f, fi) => {
        const n = f.v.length;
        for (let i = 0; i < n; i++) {
          const e1 = E.get(ek(f.v[i], f.v[(i + 1) % n])), e0 = E.get(ek(f.v[(i + n - 1) % n], f.v[i]));
          out.f([f.v[i], e1.p, fp[fi], e0.p], f.m, f.g);
        }
      });
      return out;
    }
  }

  /* ---------- the cage ---------- */
  function cage(S) {
    const M = new Mesh(), hw = S.W / 2, R = S.wr * 1.085 + (S.arch || 0), R2 = R + .045;
    const zFA = S.wb / 2, zRA = -S.wb / 2, zf = zFA + S.fo, zr = -(S.L - S.fo - S.wb / 2);
    const type = S.type, hatch = type === 'hatch';
    const zc = zFA - S.zc, zrf = zFA - S.zrf, zrr = zRA + S.zrr, zd = zRA + S.zd;
    const taperF = S.tf == null ? .93 : S.tf, taperR = S.tr == null ? .93 : S.tr;
    const plan = z => curve([[zr, hw * taperR], [zRA - .1, hw * .985], [0, hw], [zFA + .1, hw * .985], [zf, hw * taperF]], z);
    const belt = z => curve([[zr, S.hr - .02], [zRA, S.b1 + (S.hip || 0)], [zRA + .7, S.b1], [zFA - .75, S.b0], [zc + .02, S.b0 - .01], [zFA + .1, lerp(S.b0, S.hf, .45) + (S.hipF || 0)], [zf, S.hf]], z);
    /* side columns, front to back */
    const D0 = zFA - R2 - .1, D2 = zRA + R2 + .08, D1 = lerp(D0, D2, S.bp || .5);
    const col = [];
    const nose = S.nose || [.09, .02, 0, .03, .15], tail = S.tail || [.07, .01, 0, .02, .07];
    const rnd = S.round == null ? 1 : S.round;
    const fy = [S.gc + .03, S.gc + .17, S.ly0, S.ly1, S.hf], ry = [S.gc + .06, S.gc + .2, S.ty0, S.ty1, S.hr];
    const fx = [0, .3, .56, .82], fdz = [0, .012, .045, .14];
    for (let i = 0; i < 4; i++) col.push({ kind: 'F', p: [0, 1, 2, 3, 4].map(r => V3(fx[i] * hw * (r === 0 ? .97 : 1), fy[r] - (r === 4 ? fx[i] * fx[i] * .03 : 0), zf - nose[r] - fdz[i] * rnd)) });
    const sy = [S.gc, S.gc + .13, S.mid || .53, 0, 0];
    const xl = [.945, .985, 1, .985, .93];
    const sideP = (z, k) => { const b = belt(z), w = plan(z); return [0, 1, 2, 3, 4].map(r => V3(w * (r === 3 ? (S.x3 || .985) : r === 4 ? (S.x4 || .935) : xl[r]), r < 3 ? sy[r] : r === 3 ? lerp(S.mid || .53, b, .72) : b, z)); };
    const corner = (z, y5, dz, w) => y5.map((y, r) => V3(w * [.95, .99, 1, .985, .95][r], y, z + dz[r]));
    col.push({ kind: 'S', p: corner(zf - .33 * rnd - (1 - rnd) * .1, fy.map((y, r) => r === 4 ? belt(zf - .33) : lerp(y, sideP(zf - .33)[r][1], .45)), nose.map(n => -n * .3), hw * taperF * .985) });
    const archCols = (zc0, sgn) => {
      const pts = []; for (let i = 0; i < 9; i++) { const a = (-8 + i * 196 / 8) * Math.PI / 180; pts.push([Math.cos(a) * R2 * 1.03, Math.sin(a) * R2 * 1.03]); }
      for (let c = 0; c < 5; c++) {
        const zt = zc0 + R2 * [1.04, .55, 0, -.55, -1.04][c], s = sideP(zt); const w = plan(zt) + (S.flare || .012);
        const q = c === 0 ? [0, 1, 2] : c === 4 ? [8, 7, 6] : null;
        if (q) q.forEach((n, r) => { s[r] = V3(w * (r ? 1 : .985), S.wr + pts[n][1], zc0 + pts[n][0]); });
        else { const n = 2 + c; s[2] = V3(w, S.wr + pts[n][1], zc0 + pts[n][0]); }
        s[3][1] = Math.max(s[3][1], s[2][1] + .06); s[4][1] = Math.max(s[4][1], s[3][1] + .05);
        col.push({ kind: sgn > 0 ? 'A' : 'B', p: s, c });
      }
    };
    archCols(zFA, 1);
    for (const z of [D0, D1, D2]) col.push({ kind: 'D', p: sideP(z) });
    archCols(zRA, -1);
    col.push({ kind: 'S', p: corner(zr + .3 * rnd + (1 - rnd) * .08, ry.map((y, r) => r === 4 ? belt(zr + .3) : lerp(y, sideP(zr + .3)[r][1], .45)), tail.map(n => n * .3), hw * taperR * .985) });
    const rx = [.84, .6, .3, 0], rdz = [.12, .035, .01, 0];
    for (let i = 0; i < 4; i++) col.push({ kind: 'R', p: [0, 1, 2, 3, 4].map(r => V3(rx[i] * hw * (r === 0 ? .97 : 1), ry[r], zr + tail[r] + rdz[i] * rnd)) });
    // indices 0-3 F, 4 S, 5-9 A, 10-12 D, 13-17 B, 18 S, 19-22 R
    const id = col.map(c => c.p.map(p => M.v(p)));
    const lampW = S.lampW || 'wrap';
    for (let c = 0; c < 22; c++) for (let r = 0; r < 4; r++) {
      if (((c >= 5 && c < 9) || (c >= 13 && c < 17)) && r < 2) continue;
      let m = 'paint', g = '';
      if (S.clad && r === 0) m = 'trim';
      if (c < 3 || c === 3) {
        if (r === 2 && c >= 2 && (c === 2 || lampW === 'wrap')) { m = 'lamp'; g = 'lamp_L'; }
        if (S.grille !== 'none') {
          if (r === 2 && c < 2 && S.grille !== 'low') { m = 'grille'; g = 'grille'; }
          if (r === 1 && c < 2 && S.grille === 'tall') { m = 'grille'; g = 'grille'; }
        }
        if (r === 1 && c < (S.intake || 2) && S.grille !== 'tall') { m = 'grille'; g = 'intake'; }
        if (r === 1 && c === 2 && S.vents) { m = 'grille'; g = 'vent_L'; }
      }
      if (c >= 18) {
        const tl = S.tl || 'side';
        if (r === 2 && (tl === 'bar' || c <= 19)) { m = 'tail'; g = tl === 'bar' ? 'tailbar' : 'tail_L'; }
        if (r === 0 && !S.chrome) { m = 'trim'; }
        if (r === 1 && c >= 20 && S.diff) { m = 'gloss'; g = 'diff'; }
      }
      M.f([id[c][r], id[c + 1][r], id[c + 1][r + 1], id[c][r + 1]], m, g);
    }
    /* wheel arch lip and liner */
    for (const [c0, z0] of [[5, zFA], [13, zRA]]) {
      const loop = [id[c0][0], id[c0][1], id[c0][2], id[c0 + 1][2], id[c0 + 2][2], id[c0 + 3][2], id[c0 + 4][2], id[c0 + 4][1], id[c0 + 4][0]];
      const lip = loop.map(i => { const p = M.V[i]; const dy = p[1] - S.wr, dz = p[2] - z0, k = R / R2; return M.v([p[0] + (S.clad ? .012 : .004), S.wr + dy * k, z0 + dz * k]); });
      const inn = lip.map(i => { const p = M.V[i]; return M.v([p[0] - .05, S.wr + (p[1] - S.wr) * .98, z0 + (p[2] - z0) * .98]); });
      const deep = lip.map(i => { const p = M.V[i]; return M.v([p[0] - .34, p[1], p[2]]); });
      for (let i = 0; i < 8; i++) {
        M.f([lip[i], lip[i + 1], loop[i + 1], loop[i]], S.clad ? 'trim' : 'paint');
        M.f([inn[i], inn[i + 1], lip[i + 1], lip[i]], S.clad ? 'trim' : 'paint');
        M.f([deep[i], deep[i + 1], inn[i + 1], inn[i]], 'dark');
        M.sharp.set(ek(lip[i], lip[i + 1]), 1.6);
        if (S.clad) M.sharp.set(ek(loop[i], loop[i + 1]), 2);
      }
    }
    /* top skin: rows follow the side columns 4..18, lines go centre -> shoulder */
    const kR = hatch ? 12 : 8, kD = kR + 1, rwh = hw * S.rw;
    const top = []; top[0] = [id[0][4], id[1][4], id[2][4], id[3][4], id[4][4]];
    top[14] = [id[22][4], id[21][4], id[20][4], id[19][4], id[18][4]];
    const roofY = z => { const t = clamp((zrf - z) / (zrf - zrr), 0, 1); return S.H - .07 * Math.pow(1 - t, 2.2) * (S.rf || 1) - (S.rd || .06) * Math.pow(t, 2.2); };
    const zfe = zf - nose[4], zre = zr + tail[4];
    for (let k = 1; k < 14; k++) {
      const ring = M.V[id[4 + k][4]], row = [];
      let z, y, xs, isRoof = false;
      if (k <= 5) { const t = k / 5; z = lerp(zfe, zc, Math.pow(t, .92)); y = lerp(S.hf, S.hc, Math.pow(t, S.hoodP || .72)); }
      else if (k <= kR) { const t = (k - 6) / (kR - 6); z = lerp(zrf, zrr, t); y = roofY(z); isRoof = true; }
      else { const n = 14 - kD, t = (k - kD) / n; z = lerp(zd, zre, t); y = lerp(S.hd, S.hr, Math.pow(t, 1.5)); }
      const w = ring[0];
      if (isRoof) { const wR = rwh * (1 - (S.rt || .05) * clamp((zrf - z) / (zrf - zrr), 0, 1)); xs = [[0, y], [wR * .5, y - .012], [wR, y - (S.rc || .055)]]; }
      else if (type === 'pickup' && k > kD) xs = [[0, S.bed], [w * .5, S.bed], [w * .84, S.bed]];
      else xs = [[0, y + (k <= 5 ? .012 : .008)], [w * .42, y + (S.hoodR || .008)], [w * (k === 5 || k === kD ? (S.cw || .8) : .74), y - (k === 5 || k === kD ? .035 : .018)]];
      for (const [x, yy] of xs) row.push(M.v([x, yy, z]));
      const zb = isRoof || k === 5 || k === kD ? lerp(ring[2], z, k === 5 ? .55 : k === 6 ? .18 : k === kD || k === kR ? .5 : .15) : lerp(ring[2], z, .5);
      let yb = belt(zb) + .018; if (!isRoof && k !== 5 && k !== kD) yb = Math.max(yb, ring[1] + .012);
      if (type === 'pickup' && k > kD) yb = ring[1] + .015;
      row.push(M.v([Math.min(w - .035, plan(zb) * .935 - .045), yb, zb])); row.push(id[4 + k][4]); top[k] = row;
    }
    for (let k = 0; k < 14; k++) for (let i = 0; i < 4; i++) {
      let m = 'paint', g = '';
      if (k === 5 && i < 2) { m = 'glass'; g = 'wind'; }
      if (k === kR && i < 2) { m = 'glass'; g = 'rearg'; }
      if (i === 2 && (k === 5 || k === 6)) { m = 'glass'; g = 'side_L'; }
      if (i === 2 && k === 7 && !S.panel) { m = 'glass'; g = 'side_L'; }
      if (i === 2 && hatch && k >= 8 && k < 8 + (S.qw == null ? 2 : S.qw)) { m = 'glass'; g = 'side_L'; }
      if (S.blackroof && k >= 6 && k < kR && i < 2) m = 'gloss';
      if (S.sunroof && k >= 6 && k < 8 && i < 1) { m = 'glass'; g = 'sun'; }
      if (type === 'pickup' && k >= kD && i < 3) m = 'trim';
      if (S.engine && k === kR && i < 2) { m = 'grille'; }
      M.f([top[k][i], top[k][i + 1], top[k + 1][i + 1], top[k + 1][i]], m, g);
    }
    /* creases */
    const cr = (a, b, s) => M.sharp.set(ek(a, b), s);
    for (let c = 4; c < 18; c++) { cr(id[c][3], id[c + 1][3], S.cl == null ? .9 : S.cl); cr(id[c][4], id[c + 1][4], S.sh || .35); }
    for (let k = 1; k < 13; k++) if (k !== kR && k !== 5) cr(top[k][2], top[k + 1][2], k >= 6 && k < kR ? .5 : (S.hoodC || .5));
    for (let i = 0; i < 4; i++) { cr(top[0][i], top[0][i + 1], S.he || .7); cr(top[14][i], top[14][i + 1], S.te || 1.2); if (i < 2) { cr(top[kR][i], top[kR][i + 1], S.re || .7); cr(top[kD][i], top[kD][i + 1], 1); } }
    if (type === 'pickup') { for (let k = kD; k < 14; k++) { cr(top[k][3], top[k + 1][3], 2); cr(top[k][2], top[k + 1][2], 2); } for (let i = 0; i < 3; i++) { cr(top[kD + 1][i], top[kD + 1][i + 1], 2); cr(top[13][i], top[13][i + 1], 2); cr(top[14][i], top[14][i + 1], 2); } }
    /* shut lines */
    const ln = (a, b, n) => M.line.set(ek(a, b), n);
    for (let r = 0; r < 4; r++) { ln(id[10][r], id[10][r + 1], 'd0'); if (S.doors !== 2 || type === 'pickup') ln(id[11][r], id[11][r + 1], 'd1'); ln(id[12][r], id[12][r + 1], 'd2'); }
    for (let c = 10; c < 12; c++) ln(id[c][1], id[c + 1][1], 'sill');
    for (let k = 1; k < 5; k++) ln(top[k][3], top[k + 1][3], 'hood');
    for (let i = 0; i < 3; i++) ln(top[1][i], top[1][i + 1], 'hoodf');
    if (S.type !== 'pickup') for (let r = 1; r < 3; r++) if (hatch) ln(id[20][r], id[20][r + 1], 'gate'); if (!S.chrome) for (let c = 18; c < 22; c++) ln(id[c][1], id[c + 1][1], 'bump');
    if (!hatch && type !== 'pickup' && !S.engine) { for (let k = kD + 1; k < 13; k++) ln(top[k][2], top[k + 1][2], 'boot'); }
    if (!S.panel) ln(top[7][2], top[7][3], 'pillar'); if (hatch && (S.qw == null || S.qw > 0)) ln(top[8][2], top[8][3], 'pillar');
    M.mirror();
    /* cuts */
    for (const g of ['wind', 'rearg']) { M.inset(g, .035, 0, 'paint', 1); M.inset(g, .014, .008, 'gloss', 2.5, 1); }
    for (const g of ['side_L', 'side_R']) { M.inset(g, .026, 0, 'gloss', 1.5, 1); M.inset(g, .012, .008, S.chrome ? 'chrome' : 'gloss', 2.5, 1); }
    if (S.sunroof) M.inset('sun', .03, .004, 'gloss', 2);
    for (const g of ['lamp_L', 'lamp_R']) { M.inset(g, S.lampIn || .02, .006, 'gloss', 2, 1); }
    for (const g of ['tail_L', 'tail_R', 'tailbar']) M.inset(g, S.tailIn || .025, .006, 'gloss', 2, 1);
    M.inset('grille', .018, -.004, S.chrome ? 'chrome' : 'gloss', 1.6, 1); M.inset('grille', .014, .03, 'gloss', 1.6, 1);
    M.inset('diff', .03, .03, 'gloss', 1.6, 1);
    M.inset('intake', .03, .035, 'trim', 1.6, 1);
    for (const g of ['lamp_L', 'lamp_R']) { const fs = M.F.filter(f => f.g === g), ct = new Map(); let cy = 0, n = 0; for (const f of fs) for (let i = 0; i < 4; i++) { const k = ek(f.v[i], f.v[(i + 1) % 4]); ct.set(k, (ct.get(k) || 0) + 1); cy += M.V[f.v[i]][1]; n++; } cy /= n; for (const [k, c] of ct) if (c === 1) { const p = M.V[Math.floor(k / 100000)], q = M.V[k % 100000]; if (p[1] < cy && q[1] < cy) M.line.set(k, 'drl'); } }
    for (const g of ['vent_L', 'vent_R']) M.inset(g, .035, .035, 'gloss', 1.6);
    M.info = { zf, zr, zFA, zRA, D0, D1, D2, zc, zrf, zrr, zd, R, hw, id, top, kR, kD, belt, plan };
    return M;
  }

  /* turn a smoothed mesh into geometry with one material group per surface */
  function toGeometry(m, order) {
    const pos = [], nor = [], uv = [], idx = [], groups = [];
    const byMat = {}; for (const f of m.F) (byMat[f.m] = byMat[f.m] || []).push(f);
    for (const mat of order) {
      const fs = byMat[mat]; if (!fs) continue; const map = new Map(), N = [], start = idx.length;
      const get = i => { let k = map.get(i); if (k === undefined) { k = pos.length / 3; map.set(i, k); pos.push(...m.V[i]); uv.push(m.V[i][0] + (Math.abs(m.V[i][0]) > .6 ? m.V[i][2] : 0), m.V[i][1]); N[k] = [0, 0, 0]; } return k; };
      for (const f of fs) {
        const v = f.v.map(get), p = f.v.map(i => m.V[i]);
        const n = cross(sub(p[2], p[0]), sub(p[3], p[1]));
        for (const k of v) N[k] = add(N[k], n);
        idx.push(v[0], v[1], v[2], v[0], v[2], v[3]);
      }
      for (const k of map.values()) nor.push(...norm(N[k]));
      groups.push([start, idx.length - start, mat]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); groups.forEach(([s, c, mt], i) => g.addGroup(s, c, i)); g.userData.mats = groups.map(x => x[2]);
    return g;
  }
  /* thin dark ribbons along marked edges: door gaps, bonnet gap */
  function lineRibbon(m, w, tag) {
    const N = m.V.map(() => [0, 0, 0]);
    for (const f of m.F) { const p = f.v.map(i => m.V[i]), n = cross(sub(p[2], p[0]), sub(p[3], p[1])); for (const i of f.v) N[i] = add(N[i], n); }
    const pos = [], idx = [];
    for (const [k, tg] of m.line) {
      if (tag ? tg.replace('_R', '') !== tag : /^(drl|pillar)/.test(tg)) continue;
      const a = Math.floor(k / 100000), b = k % 100000, na = norm(N[a]), nb = norm(N[b]), e = norm(sub(m.V[b], m.V[a]));
      const sa = mul(norm(cross(na, e)), w), sb = mul(norm(cross(nb, e)), w), o = tag ? .003 : .0016, s = pos.length / 3;
      const pa = add(m.V[a], mul(na, o)), pb = add(m.V[b], mul(nb, o));
      pos.push(...add(pa, sa), ...sub(pa, sa), ...sub(pb, sb), ...add(pb, sb)); idx.push(s, s + 1, s + 2, s, s + 2, s + 3, s, s + 2, s + 1, s, s + 3, s + 2);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
  }
  function groupBox(m, g) {
    const mn = [9, 9, 9], mx = [-9, -9, -9]; let n = [0, 0, 0], c = [0, 0, 0], k = 0;
    for (const f of m.F) if (f.g === g) { n = add(n, m.faceN(f)); for (const i of f.v) { const p = m.V[i]; c = add(c, p); k++; for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p[a]); mx[a] = Math.max(mx[a], p[a]); } } }
    return k ? { mn, mx, n: norm(n), c: mul(c, 1 / k) } : null;
  }
  window.CARSHAPE = { cage, toGeometry, lineRibbon, groupBox, Mesh, ek, curve, norm, cross, sub, add, mul };
})();
