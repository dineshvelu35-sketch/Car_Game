/* Race rules and driving. No graphics in here, so a test bot can play it too. */
(function () {
  const DS = 4, clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
  const BOSS = ['Bullet Bala', 'Kuppam Kumar', 'Hairpin Hari', 'Bazaar Basha', 'Monsoon Mohan', 'Desert Dheeraj', 'Bandra Bunty', 'Altitude Angmo'];
  const NAMES = ['Murugesan', 'Preethi', 'Raju', 'Lakshmi', 'Imran', 'Jose', 'Kavitha', 'Balwinder', 'Suresh', 'Meena', 'Anand', 'Farida', 'Tenzin', 'Deepa', 'Vikram', 'Selvam'];
  /* ----- levels ----- */
  const TYPES = ['race', 'time', 'rush', 'race', 'duel'];
  const LEVELS = [];
  for (let L = 0; L < 40; L++) {
    const lv = L % 5, ti = (L / 5) | 0, type = TYPES[lv];
    const rec = Math.min(39, Math.round(L * .96 + (lv === 4 ? 1 : 0)));
    LEVELS.push({ L, ti, lv, type, rec, rivals: type === 'race' ? (lv === 0 ? 4 : 5) : type === 'duel' ? 1 : 0, skill: .755 + L * .0036 + (lv === 3 ? .014 : 0) + (lv === 4 ? .03 : 0), traffic: .75 + lv * .11, boss: type === 'duel' ? BOSS[ti] : null });
  }
  const CAL = window.CALIB || null; if (CAL) LEVELS.forEach((l, i) => Object.assign(l, CAL[i]));
  const priceAt = i => { const a = [70000, 180000, 240000, 290000, 380000, 460000, 560000, 640000, 780000, 900000, 1050000, 1180000, 1350000, 1500000, 1680000, 1900000, 2200000, 2600000, 3000000, 3400000, 3900000, 4600000, 5400000, 6300000, 7400000, 8600000, 10000000, 11800000, 13800000, 16000000, 19000000, 22500000, 26000000, 30000000, 36000000, 43000000, 52000000, 64000000, 78000000, 100000000]; const j = clamp(i, 0, 39), k = j | 0; return lerp(a[k], a[Math.min(39, k + 1)], j - k); };
  const nice = x => { const p = Math.pow(10, Math.max(2, Math.floor(Math.log10(x)) - 1)); return Math.round(x / p) * p; };
  LEVELS.forEach(l => { l.prize = nice(priceAt(l.L + 1.5) * .30 * (l.type === 'duel' ? 1.6 : l.type === 'race' ? 1.05 : .9) + 26000); });

  /* ----- cars ----- */
  const spec = c => { const vm = c.top / 3.6, t = c.z * .56; return { vm, a0: vm * Math.atanh(Math.min(.98, 27.78 / vm)) / t, lat: 9.2 + 11.5 * c.grip, br: 12 + 7 * c.grip, tough: c.tough }; };
  const half = c => [c.S.W / 2, c.S.L / 2];
  function profile(tr, sp, skill, wet) {
    const n = tr.n, v = new Float32Array(n), lat = sp.lat * (wet ? .88 : 1) * skill * skill; for (let i = 0; i < n; i++) v[i] = Math.min(sp.vm * (.90 + .10 * skill), Math.sqrt(lat / Math.max(1e-5, Math.abs(tr.k[i]))));
    for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * sp.br * .62 * DS)); return v;
  }
  function pace(tr, sp, skill, wet) { // clear-road time for a car and driver
    const v = profile(tr, sp, skill, wet); let s = tr.start * DS, u = 0, t = 0; const S = []; while (s < tr.finish * DS && t < 900) { const i = Math.min(tr.n - 1, (s / DS) | 0), g = tr.at(s).g; u += sp.a0 * (1 - (u / sp.vm) ** 2) * skill / 60 - g * 5 / 60; if (u > v[i]) u = Math.max(v[i], u - sp.br / 60); s += u / 60; t += 1 / 60; S.push(s); } return { t, S };
  }

  class Race {
    constructor(tr, th, level, car, o) {
      o = o || {}; this.tr = tr; this.th = th; this.lvl = level; this.hazards = o.hazards || []; this.wet = o.wet || 0; this.rnd = o.rnd || Math.random; this.assist = o.assist == null ? .5 : o.assist; this.w = tr.w;
      this.sp = spec(car); this.car = car; this.t = -3.2; this.done = false; this.events = [];
      const w = this.w, h = half(car), startS = tr.start * DS - 7;
      this.E = []; this.slots = [-w * .5, w * .5];
      const nR = level.rivals; this.rivals = [];
      for (let k = 0; k < nR; k++) { const rc = level.type === 'duel' ? clamp(level.rec + 1, 0, 39) : clamp(level.rec + [0, -1, 1, -2, 0][k], 0, 39), c = CARS[rc], sp = spec(c), sk = level.skill * (level.type === 'duel' ? 1 : [1, .985, .962, .945, .925][k]); this.rivals.push(this.add({ kind: 'rival', car: c, name: level.type === 'duel' ? level.boss : NAMES[(level.L * 3 + k * 5) % NAMES.length], sp, sk, v: this.slowFor(profile(tr, sp, sk, this.wet)), s: startS + 9 * (((nR - k) + 1) >> 1) - (k % 2) * 1.5 + 1, d: this.slots[k % 2] * .9, u: 0, dT: 0, half: half(c), dir: 1, mass: 1 })); }
      this.rivals.forEach((r, k) => { r.s = startS - 9 * 0 + 9.5 * Math.ceil((k + 1) / 2); r.d = this.slots[(k + 1) % 2]; r.dT = r.d; r.s -= (k % 2 ? 0 : 0); });
      const p0 = tr.pos(startS - (nR ? 0 : 0), this.slots[0]);
      this.p = { x: p0.x, y: p0.y, z: p0.z, hd: p0.h, va: p0.h, u: 0, s: startS, d: this.slots[0], half: h, dmg: o.dmg || 0, dmg0: o.dmg || 0, nitro: .35, on: false, vy: 0, steer: 0, yaw: 0, slip: 0, air: 0, i: Math.round(startS / DS), off: 0, hits: [] };
      this.score = { over: 0, near: 0, clean: true, top: 0, drift: 0 }; this.passed = new Set(); this.nextT = 0; this.horn = 0;
      this.dens = th.dens * level.traffic * (level.type === 'rush' ? 1.75 : level.type === 'time' ? .8 : .85); this.spawnS = startS + 90; this.oncS = startS + 160; for (let q = 0; q < 14; q++) this.spawn();
      if (level.tgt) { this.target = level.tgt; if (level.type === 'rush') this.limit = level.lim; } else if (level.type === 'time') { const ref = pace(tr, spec(CARS[level.rec]), .93, this.wet).t; this.target = [1.17, 1.31, 1.52].map(k => (ref + this.hazards.filter(h => h.type === 'breaker').length * 1.5) * k); }
      if (!level.tgt && level.type === 'rush') { const ref = pace(tr, spec(CARS[level.rec]), .93, this.wet).t; const same = tr.len / this.gap(), pass = Math.max(6, same * .72); this.target = [Math.round(pass * .97), Math.round(pass * .82), Math.round(pass * .64)]; this.limit = ref * 1.6; }
    }
    slowFor(v) { for (const h of this.hazards) if (h.type === 'breaker') { const i0 = Math.round(h.s / DS); for (let k = 0; k < 40; k++) { const i = i0 - k; if (i >= 0) v[i] = Math.min(v[i], Math.sqrt(16.5 * 16.5 + 2 * 8 * k * DS)); } } return v; }
    gap() { return 74 / this.dens * clamp(this.sp.vm / 40, 1, 2.6); }
    add(e) { e.id = this.E.length ? this.E[this.E.length - 1].id + 1 : 1; e.lat = 0; this.E.push(e); return e; }
    spawn() {
      const { tr, w, th } = this, L = tr.finish * DS + 120, r = this.rnd, ty = () => { const a = th.traffic; return a[(r() * a.length) | 0]; };
      const H = { lorry: [1.25, 4.1, 5, 11, 16], tanker: [1.25, 4.1, 5, 11, 16], bus: [1.28, 5.2, 5, 12, 18], auto: [.66, 1.3, .6, 9, 13], tractor: [1.35, 3.3, 3, 5, 8], car: [.84, 1.95, 1, 14, 21] }; const sc = clamp(this.sp.vm / 40, 1, 1.75);
      const mk = (s, dir) => { const t = ty(), h = H[t], lanes = th.oneway ? [-w * .67, 0, w * .67] : [dir * -w * .5], d = lanes[(r() * lanes.length) | 0] + (r() - .5) * .5; this.add({ kind: 'traffic', type: t, v0: lerp(h[3], h[4], r()) * (t === 'tractor' ? 1 : sc), s, d, d0: d, dT: d, u: 0, half: [h[0], h[1]], mass: h[2], dir, look: (r() * 12) | 0 }).u = 0; const e = this.E[this.E.length - 1]; e.u = e.v0; };
      const g = this.gap(); if (this.spawnS < L) { mk(this.spawnS, 1); this.spawnS += g * (.45 + r() * 1.1); } if (!th.oneway && this.oncS < L + 600) { mk(this.oncS, -1); this.oncS += g * 1.9 * (.5 + r()); }
    }
    ev(type, o) { this.events.push(Object.assign({ type }, o)); }
    hurt(dv, mass, lx, lz, what) {
      const p = this.p, raw = Math.pow(Math.max(0, dv - 2.2), 1.12) * .54 * mass / (.62 + this.sp.tough), dm = 32 * (1 - Math.exp(-raw / 32)); if (dm > .4) { p.dmg = Math.min(100, p.dmg + dm); this.score.clean = false; p.hits.push([lx, lz, Math.min(1, dm / 26)]); } this.ev('hit', { dv, dm, lx, lz, what }); if (p.dmg >= 100 && !this.done) this.finish(true);
    }
    pressHorn() { if (this.horn > 0) return; this.horn = .55; this.ev('horn'); const p = this.p; for (const e of this.E) { if (e.kind !== 'traffic') continue; const ds = e.s - p.s; if (ds > 0 && ds < 75 && Math.abs(e.d - p.d) < 3.4) { const q = this.rnd(); if (e.dir > 0) { if (q < (e.type === 'tractor' ? .55 : e.type === 'lorry' ? .75 : .9)) { const left = this.th.oneway ? (e.d - p.d >= 0 ? 1 : -1) : (q < .12 && e.type === 'auto' ? 1 : -1); e.dT = clamp(left < 0 ? -(this.w - e.half[0] - .15) : this.w - e.half[0] - .3, -this.w, this.w); e.yield = 3.4; } } else { e.dT = this.w - e.half[0] - .2; e.yield = 3; } } } }
    place() { let n = 1; for (const r of this.rivals) if (r.fin ? true : r.s > this.p.s) n++; return n; }
    finish(broke) {
      if (this.done) return; this.done = true; const l = this.lvl; let stars = 0; this.placeF = this.place(); const T = this.t;
      if (!broke) { if (l.type === 'race') stars = this.placeF === 1 ? 3 : this.placeF === 2 ? 2 : this.placeF === 3 ? 1 : 0; else if (l.type === 'duel') stars = this.placeF === 1 ? (this.p.dmg - this.p.dmg0 < 12 ? 3 : 2) : 0; else if (l.type === 'time') stars = T <= this.target[0] ? 3 : T <= this.target[1] ? 2 : T <= this.target[2] ? 1 : 0; else stars = this.score.over >= this.target[0] ? 3 : this.score.over >= this.target[1] ? 2 : this.score.over >= this.target[2] ? 1 : 0; }
      this.result = { stars, broke: !!broke, time: T, place: this.placeF, over: this.score.over, near: this.score.near, clean: this.score.clean, dmg: this.p.dmg, top: this.score.top }; this.ev('finish', this.result);
    }
    wall(i, side) { const th = this.th; if (th.barrier) return this.w + .55; if (th.kerb) return this.w + .25; if (th.parapet) return this.w + .7; return this.w + 3.1; }
    step(dt, inp) {
      this.t += dt; this.horn -= dt; const { tr, p, sp, w } = this, go = this.t >= 0;
      if (go && !this.started) { this.started = true; this.ev('go'); }
      if (this.spawnS < p.s + 620 || (this.oncS < p.s + 760 && !this.th.oneway)) this.spawn();
      if (inp.horn) this.pressHorn();
      /* ---- player ---- */
      const L = tr.locate(p.x, p.z, p.i, this._l = this._l || {}); p.i = L.i; const wetG = 1 - .12 * this.wet, off = Math.abs(L.d) > w + .1, power = 1 - .30 * p.dmg / 100;
      const nit = inp.nitro && p.nitro > .01 && go && !this.done; p.on = nit; if (nit) p.nitro = Math.max(0, p.nitro - .26 * dt);
      const vm = sp.vm * power * (nit ? 1.15 : 1) * (off ? .55 : 1); let a = 0; const thr = this.done ? 0 : inp.brake ? 0 : inp.gas == null ? 1 : inp.gas;
      if (go) { a = sp.a0 * power * (nit ? 1.7 : 1) * thr * (1 - Math.min(1.6, (p.u / vm) ** 2)); if (p.u > vm) a = Math.max(-9, -(p.u - vm) * 1.4); a -= L.g * 5; if (inp.brake || this.done) a -= (this.done ? 9 : sp.br) * wetG * (off ? .7 : 1); if (thr < .05) a -= .8 + p.u * .02; }
      p.u = Math.max(inp.brake && p.u < 2 && !this.done ? -5 : 0, p.u + a * dt); if (this.done && p.u < .3) p.u = 0;
      const st = this.done ? 0 : clamp(inp.steer, -1, 1); p.steer += clamp(st - p.steer, -dt * 5.2, dt * 5.2);
      const lat = sp.lat * wetG * (off ? .7 : 1), drift = inp.brake && Math.abs(p.steer) > .35 && p.u > 13; const v = Math.abs(p.u) + .01, ymax = Math.min(v / 6.2, lat * 1.12 / v) * (drift ? 1.32 : 1);
      let yaw = -p.steer * ymax; /* + = left */
      const as = this.done ? 1 : this.assist, rel = Math.atan2(Math.sin(L.h - p.hd), Math.cos(L.h - p.hd));
      if (as > 0 && p.air <= 0) { const need = L.k * p.u; yaw += clamp(need, -lat / v, lat / v) * as * (1 - .35 * Math.abs(p.steer)); const calm = 1 - Math.min(1, Math.abs(p.steer) * 1.6); yaw += clamp(rel * 2.4, -.7, .7) * (.35 + .65 * as) * calm * Math.min(1, v / 8); if (as >= .95 && !this.done) { yaw += clamp((-L.d + clamp(L.d, -w + 1.5, w - 1.5)) * -.0, -.1, .1); } }
      const cap = lat * (drift ? 1.5 : 1.16) / v; yaw = clamp(yaw, -Math.min(cap, v / 5.5), Math.min(cap, v / 5.5)); p.yaw += (yaw - p.yaw) * Math.min(1, dt * 9); if (p.air > 0) p.yaw *= .98; p.hd += p.yaw * dt;
      const gr = (drift ? 2.1 : 6.5) * wetG; let dv = Math.atan2(Math.sin(p.hd - p.va), Math.cos(p.hd - p.va)); p.va += dv * Math.min(1, gr * dt); p.slip = dv; if (Math.abs(dv) > .12 && p.u > 12) { p.u -= Math.abs(dv) * p.u * dt * .42; this.score.drift += dt; if (!off) p.nitro = Math.min(1, p.nitro + .10 * dt); }
      p.x += Math.sin(p.va) * p.u * dt; p.z += Math.cos(p.va) * p.u * dt; const M = tr.locate(p.x, p.z, p.i, this._m = this._m || {}); p.i = M.i; p.s = M.s; p.d = M.d; p.off = Math.max(0, Math.abs(M.d) - w); p.rh = M.h; p.k = M.k;
      /* edges */
      const lim = this.wall(M.i, Math.sign(M.d)) - p.half[0]; if (Math.abs(M.d) > lim) { const sg = Math.sign(M.d), over = Math.abs(M.d) - lim; p.x += Math.cos(M.h) * sg * over; p.z -= Math.sin(M.h) * sg * over; const r = Math.atan2(Math.sin(p.va - M.h), Math.cos(p.va - M.h)), vn = -Math.sin(r) * sg * p.u; p.d = sg * lim; if (vn > .2) { p.va = M.h + r * -.12; p.hd += (M.h - p.hd + Math.round((p.hd - M.h) / 6.28318) * 6.28318) * .22; const solid = this.th.barrier || this.th.kerb || this.th.parapet; p.u -= vn * .55 + (solid ? .3 : .15); if (vn > 1.6) this.hurt(vn * (solid ? 1.0 : .7), 1, sg * -p.half[0], p.half[1] * .6, 'wall'); else if (this.rnd() < .25) this.ev('scrape', { sg }); } }
      /* height */
      const gy = this.groundY && p.off > .8 ? this.groundY(p.x, p.z) : null, Y = gy == null ? M.y : gy; if (p.y <= Y + .02 && p.vy <= 0 || p.y < Y) { const nv = M.g * p.u; if (p.air > .25) { this.ev('land', { v: p.vyF || 0 }); } p.vy = nv; p.y = Y; p.air = 0; } if (p.y > Y + .02 || p.vy > M.g * p.u + 1.6) { p.vy -= 19 * dt; p.vyF = p.vy; p.air += dt; } p.y += p.vy * dt; if (p.y < Y) p.y = Y; if (p.air > 0 && p.y - Y < .015) p.y = Y;
      p.nitro = Math.min(1, p.nitro + .012 * dt); this.score.top = Math.max(this.score.top, p.u);
      /* road surprises */
      for (const h of this.hazards) { const q = p.s - h.s; if (h.type === 'breaker') { if (q > 0 && !h.hit) { h.hit = 1; if (q < 6 && p.u > 5) { this.ev('bump', { v: p.u }); if (p.u > 10) { p.vy = Math.min(5.2, p.u * .13); p.y += .05; } if (p.u > 17) { this.hurt((p.u - 17) * .34 + 2.4, .8, 0, p.half[1], 'breaker'); p.u *= .86; } else p.u *= .97; } } } else if (h.type === 'pothole') { if (!h.hit && Math.abs(q) < 1.6 && Math.abs(p.d - h.d) < h.r + p.half[0] * .8 && p.air <= 0) { h.hit = 1; this.ev('bump', { v: p.u * .7 }); if (p.u > 14) { this.hurt(3.2 + p.u * .05, .7, -Math.sign(h.d - p.d) * p.half[0], p.half[1] * .7, 'pothole'); p.u *= .93; } } } else if (!h.down && Math.abs(q) < p.half[1] + .3 && Math.abs(p.d - h.d) < h.half + p.half[0]) { h.down = 1; this.ev('barricade', { h }); this.hurt(p.u * .42, .9, clamp(p.d - h.d, -p.half[0], p.half[0]), p.half[1], 'barricade'); p.u *= .66; } }
      /* ---- everyone else ---- */
      if (go) for (const e of this.E) if (e.kind === 'rival') this.rival(e, dt); else this.traffic(e, dt); else for (const e of this.E) if (e.kind === 'traffic' && e.dir > 0) e.s += e.u * dt * .2;
      this.collide(dt);
      /* stuck after a crash: put the car back on its lane and clear the space */
      if (go && !this.done && p.u < 3.2) { this.stuck = (this.stuck || 0) + dt; if (this.stuck > 1.7) this.recover(); } else this.stuck = 0;
      for (let i = this.E.length - 1; i >= 0; i--) { const e = this.E[i]; if (e.kind === 'traffic' && (e.s < p.s - 130 || e.s > tr.n * DS - 20 || e.s < 4)) { e.gone = 1; this.E.splice(i, 1); } }
      if (!this.done) { if (p.s >= tr.finish * DS) this.finish(); else if (this.limit && this.t > this.limit) this.finish(); else if (this.t > 600) this.finish(); }
    }
    recover() { const p = this.p; this.stuck = 0; const q = this.tr.pos(p.s + 1, -this.w * .5); p.x = q.x; p.z = q.z; p.y = q.y; p.hd = p.va = q.h; p.u = 5; p.yaw = 0; p.vy = 0; this.E = this.E.filter(e => e.kind !== 'traffic' || e.s < p.s - 14 || e.s > p.s + 48); for (const e of this.rivals) if (Math.abs(e.s - p.s) < 10 && Math.abs(e.d + this.w * .5) < 2.4) { e.d = Math.min(this.w - 1.2, this.w * .5); e.dT = e.d; } this.ev('recover'); }
    traffic(e, dt) {
      let v = e.v0; if (e.yield > 0) { e.yield -= dt; v *= .86; if (e.yield <= 0) e.dT = e.d0; } if (e.stun > 0) { e.stun -= dt; v = 0; }
      for (const o of this.E) if (o !== e && o.dir === e.dir && Math.abs(o.d - e.d) < o.half[0] + e.half[0]) { const g = (o.s - e.s) * e.dir - o.half[1] - e.half[1]; if (g > -2 && g < 14) v = Math.min(v, Math.max(0, o.u - (6 - g) * .6)); }
      const p = this.p; if (e.dir > 0 && p.s > e.s && Math.abs(p.d - e.d) < p.half[0] + e.half[0]) { const g = p.s - e.s - p.half[1] - e.half[1]; if (g > -1 && g < 10) v = Math.min(v, Math.max(0, p.u - 1)); }
      if (e.dir < 0 && p.u < 4 && e.s > p.s && e.s - p.s < 18 && Math.abs(p.d - e.d) < p.half[0] + e.half[0]) v = 0;
      e.u += clamp(v - e.u, -12 * dt, 3 * dt); e.s += e.u * e.dir * dt; const q = clamp(e.dT - e.d, -1.7 * dt, 1.7 * dt); e.d += q; e.lat += (q / dt - e.lat) * .1;
      if (e.dir > 0 && !e.over && p.s > e.s + e.half[1]) { e.over = 1; if (!this.done) { this.score.over++; const gap = Math.abs(p.d - e.d) - p.half[0] - e.half[0]; const near = gap < .95 && p.u - e.u > 7 && !e.touched; if (near) this.score.near++; p.nitro = Math.min(1, p.nitro + (near ? .16 : .05)); this.ev('over', { near }); } }
      if (e.dir < 0 && !e.over && p.s > e.s) { e.over = 1; const gap = Math.abs(p.d - e.d) - p.half[0] - e.half[0]; if (gap < 1.1 && !e.touched && p.u > 12 && !this.done) { this.score.near++; p.nitro = Math.min(1, p.nitro + .2); this.ev('near'); } }
    }
    rival(e, dt) {
      const tr = this.tr, i = clamp((e.s / DS) | 0, 0, tr.n - 1), w = this.w, p = this.p; let v = e.v[i]; const gap = e.s - p.s; v *= gap > 40 ? lerp(1, .87 + this.lvl.L * .0012, clamp((gap - 40) / 130, 0, 1)) : gap < -40 ? lerp(1, 1.05, clamp((-gap - 40) / 160, 0, 1)) : 1;
      e.think = (e.think || 0) - dt; if (e.think <= 0) { e.think = .18 + this.rnd() * .1; const m = w - e.half[0] - .35, k = tr.k[Math.min(tr.n - 1, i + 8)], line = clamp(-k * 90, -1, 1) * -m * .55 * -1; let best = 1e9, bd = e.d; for (let c = 0; c < 7; c++) { const d = lerp(-m, m, c / 6); let cost = Math.abs(d - e.d) * .55 + Math.abs(d - (Math.abs(k) > .003 ? (k > 0 ? -m * .6 : m * .6) : -w * .3)) * .22; const chk = (o, dir, u) => { const ds = o.s - e.s, clear = Math.abs(o.d - d) - o.half[0] - e.half[0]; if (clear > .35) return; if (dir < 0) { const t = ds / (e.u + u + .1); if (ds > -4 && t < 3.6) cost += 80 / (t + .35); } else { const rv = e.u - u; if (ds > -(o.half[1] + e.half[1]) && ds < 8 + Math.max(0, rv) * 2.4 + e.u * .25) cost += 34 / (Math.max(.5, ds) / 14 + .25) * (rv > -1 ? 1 : .2); } }; for (const o of this.E) if (o !== e) chk(o, o.dir, o.u); chk(p, 1, p.u); for (const h of this.hazards) if (h.type === 'barricade' && !h.down) { const ds = h.s - e.s; if (ds > 0 && ds < e.u * 2.4 && Math.abs(h.d - d) < h.half + e.half[0] + .3) cost += 60; } if (cost < best) { best = cost; bd = d; } } e.dT = bd; }
      const block = (o, dir) => { const g = o.s - e.s - o.half[1] - e.half[1]; if (g > -1.5 && Math.abs(o.d - e.d) < o.half[0] + e.half[0] + .12) { if (dir > 0) { const rv = e.u - o.u; if (g < 3 + Math.max(0, rv) * .9) v = Math.min(v, Math.max(0, o.u + g * .8)); } else if (g < e.u * .7) v = Math.min(v, 6); } }; for (const o of this.E) if (o !== e) block(o, o.dir); block(p, 1);
      const a = v > e.u ? e.sp.a0 * (1 - Math.min(1, (e.u / (e.sp.vm * 1.06)) ** 2)) * e.sk : -e.sp.br * .95; e.u = v > e.u ? Math.min(v, e.u + a * dt) : Math.max(v, e.u + a * dt); if (e.fin) e.u = Math.max(0, e.u - 9 * dt); e.s += e.u * dt; const mv = Math.min(5.2, 1.2 + e.u * .16), q = clamp(e.dT - e.d, -mv * dt, mv * dt); e.d += q; e.lat += (q / dt - e.lat) * .15; if (!e.fin && e.s >= tr.finish * DS) { e.fin = this.t; } if (e.s > (tr.n - 4) * DS) { e.s = (tr.n - 4) * DS; e.u = 0; }
    }
    collide(dt) {
      const p = this.p, rh = Math.atan2(Math.sin(p.hd - p.rh), Math.cos(p.hd - p.rh)), hw = p.half[0] + Math.abs(Math.sin(rh)) * p.half[1] * .7, hl = p.half[1]; const move = (ds, dd) => { p.x += Math.sin(p.rh) * ds - Math.cos(p.rh) * dd; p.z += Math.cos(p.rh) * ds + Math.sin(p.rh) * dd; p.s += ds; p.d += dd; };
      for (const e of this.E) { if (e.cool > 0) e.cool -= dt; const ds = e.s - p.s, dd = e.d - p.d, ox = hw + e.half[0] - Math.abs(dd), os = hl + e.half[1] - Math.abs(ds); if (ox <= 0 || os <= 0 || p.y - (this._m.y) > 1.6) continue; e.touched = 1; const heavy = clamp(e.mass, .6, 1.5), pl = Math.cos(rh) * p.u, eu = e.u * e.dir;
        if (ox * 1.5 < os) { const sd = dd > 0 ? 1 : -1, share = e.mass > 2 ? 1 : .6; move(0, -sd * ox * share); if (share < 1) e.d += sd * ox * (1 - share); const vl = Math.abs(Math.sin(p.va - p.rh) * p.u) + Math.abs(e.lat) * .3; if (!(e.cool > 0)) { e.cool = .5; this.hurt(Math.min(11, vl * .9 + 1.6 + (e.dir < 0 ? 2 : 0)), heavy * .8, -sd * p.half[0], clamp(ds, -hl, hl), 'side'); } p.va = p.va + (p.rh - p.va + Math.round((p.va - p.rh) / 6.28318) * 6.28318) * .3; p.u *= 1 - 1.0 * dt; if (e.kind === 'traffic') e.dT = clamp(e.d + sd * .7, -this.w + e.half[0], this.w - e.half[0]); }
        else if (ds > 0) { const rv = pl - eu; move(-os - .05, 0); if (rv > 0) { if (!(e.cool > 0)) { e.cool = .6; this.hurt(rv, heavy, clamp(-dd, -p.half[0], p.half[0]), hl, e.dir < 0 ? 'headon' : 'rear'); } if (e.dir < 0) { p.u = Math.min(p.u * .12, 4); e.u *= .2; e.stun = 1.6; } else { const m = e.mass > 2 ? .92 : .6; p.u = Math.max(0, eu + rv * (1 - m) * .5); e.u = Math.min(e.u + rv * (e.mass > 2 ? .06 : .35), 70); } } }
        else { const rv = eu - pl; if (e.dir > 0) { e.s = p.s - hl - e.half[1] - .05; if (rv > 1 && !(e.cool > 0)) { e.cool = .6; this.hurt(rv * .55, .8, clamp(-dd, -p.half[0], p.half[0]), -hl, 'behind'); } p.u += Math.max(0, rv) * .3; e.u = Math.max(0, pl); } } }
    }
  }
  /* repair bill: share of the car's value, softer for small dents */
  const repairCost = (car, dmg) => dmg < .5 ? 0 : nice(Math.max(300, (9000 + Math.pow(Math.max(car.price, 60000), .95) * .24) * dmg / 100));
  const paintCost = (car, tier) => nice(3000 + Math.pow(Math.max(car.price, 60000), .88) * .055 * [0, 1, 1.8, 3][tier]);
  /* a simple driver, used to test every level */
  function bot(R, sk) { const p = R.p, tr = R.tr, i = Math.min(tr.n - 1, (p.s / DS) | 0), w = R.w; R.bv = R.bv || profile(tr, Object.assign({}, R.sp), sk, R.wet); R.bt = (R.bt || 0) - 1; if (R.bt <= 0) { R.bt = 9; const m = w - p.half[0] - .5; let best = 1e9; R.bd = R.bd || p.d; for (let c = 0; c < 7; c++) { const d = lerp(-m, m, c / 6); let cost = Math.abs(d - p.d) * .6 + Math.abs(d + w * .4) * (R.th.oneway ? .15 : .9); for (const o of R.E) { const ds = o.s - p.s, cl = Math.abs(o.d - d) - o.half[0] - p.half[0]; if (cl > .5) continue; if (o.dir < 0) { const t = ds / (p.u + o.u + 1); if (ds > -4 && t < 5) cost += 90 / (t + .3); } else if (ds > -6 && ds < 10 + Math.max(0, p.u - o.u) * 2.6 + p.u * .2) cost += 40 / (Math.max(.5, ds) / 14 + .25); } for (const h of R.hazards) if (h.type !== 'breaker' && !h.down) { const ds = h.s - p.s; if (ds > 0 && ds < p.u * 2 && Math.abs(h.d - d) < (h.half || h.r) + p.half[0] + .2) cost += h.type === 'barricade' ? 60 : 9; } if (cost < best) { best = cost; R.bd = d; } } }
    let v = R.bv[i]; for (const o of R.E) { const g = o.s - p.s - o.half[1] - p.half[1]; if (g > -1 && Math.abs(o.d - p.d) < o.half[0] + p.half[0] + .2) { if (o.dir > 0) { if (g < 3 + Math.max(0, p.u - o.u) * 1.0) v = Math.min(v, o.u + g * .8); } else if (g < p.u * 1.1) v = Math.min(v, 8); } } for (const h of R.hazards) if (h.type === 'breaker' && !h.hit) { const ds = h.s - p.s; if (ds > 0) v = Math.min(v, Math.sqrt(15 * 15 + 2 * 9 * ds)); }
    const rel = Math.atan2(Math.sin(p.hd - p.rh || 0), Math.cos(p.hd - p.rh || 0)), want = clamp((R.bd - p.d) * .16, -.3, .3) / Math.max(1, p.u / 22); const err = want + rel, k = (p.k || 0) * p.u * (1 - R.assist), ymax = Math.min(p.u / 6.2, R.sp.lat * 1.12 / (p.u + .01)) + .01; const hornNeeded = R.E.some(o => o.kind === 'traffic' && o.dir > 0 && o.s > p.s && o.s - p.s < 45 && Math.abs(o.d - p.d) < 2.2); return { steer: clamp((err * 3.2 - k) / ymax, -1, 1), brake: p.u > v + 1.2, gas: p.u > v ? 0 : 1, nitro: p.nitro > .3 && Math.abs(p.k || 0) < .002 && v > p.u + 6, horn: hornNeeded && R.rnd() < .06 };
  }
  window.SIM = { Race, LEVELS, spec, pace, profile, repairCost, paintCost, bot, nice, BOSS };
})();
