/* All sound is made live in the browser: engine, tyres, wind, rain, horns, crashes. */
(function () {
  let A = null, on = true, nodes = null; const now = () => A.currentTime;
  function init() {
    if (A) { if (A.state === 'suspended') A.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; A = new C(); const master = A.createGain(); master.gain.value = on ? .8 : 0; const cmp = A.createDynamicsCompressor(); master.connect(cmp); cmp.connect(A.destination);
    const len = A.sampleRate * 2, buf = A.createBuffer(1, len, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const noise = (type, f, q) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; const fl = A.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || .7; const g = A.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(master); s.start(); return { g, fl }; };
    const eng = A.createGain(), lp = A.createBiquadFilter(), sh = A.createWaveShaper(); eng.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 700; const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cv[i] = Math.tanh(x * 2.4); } sh.curve = cv; const osc = [['sawtooth', .5, .55], ['square', 1, .26], ['sawtooth', 1.503, .2], ['triangle', .25, .5]].map(([t, m, v]) => { const o = A.createOscillator(), g = A.createGain(); o.type = t; g.gain.value = v; o.connect(g); g.connect(sh); o.start(); return { o, m }; }); sh.connect(lp); lp.connect(eng); eng.connect(master);
    const el = A.createOscillator(), eg = A.createGain(); el.type = 'sine'; eg.gain.value = 0; el.connect(eg); eg.connect(master); el.start();
    nodes = { master, eng, lp, osc, el, eg, wind: noise('bandpass', 500, .5), skid: noise('bandpass', 1500, 3.5), rain: noise('highpass', 2600, .5), dirt: noise('lowpass', 300, .8), buf };
  }
  const set = (p, v, t) => p.setTargetAtTime(v, now(), t || .05);
  const GEARS = [0, .13, .25, .39, .55, .74, 1.02];
  const Au = {
    init, get on() { return on; }, toggle(v) { on = v; if (nodes) set(nodes.master.gain, on ? .8 : 0); },
    drive(o) { if (!nodes) return; const r = o.u / o.vm; let g = 1; while (g < 6 && r > GEARS[g]) g++; const lo = GEARS[g - 1], hi = GEARS[g], rpm = .32 + .68 * Math.max(0, Math.min(1, (r - lo * .72) / (hi - lo * .72))); const base = o.big ? 62 : 78; if (o.ev) { set(nodes.eng.gain, 0); set(nodes.eg.gain, .05 + r * .07); set(nodes.el.frequency, 180 + r * 1500, .04); } else { set(nodes.eg.gain, 0); for (const q of nodes.osc) set(q.o.frequency, base * (.5 + rpm * 2.0) * q.m, .035); set(nodes.lp.frequency, 260 + rpm * 1100 + (o.thr ? 900 : 0) + (o.nit ? 1400 : 0), .06); set(nodes.eng.gain, (o.thr ? .16 : .085) + rpm * .05, .06); } set(nodes.wind.g.gain, Math.min(.16, (o.u / 80) ** 2 * .16)); set(nodes.wind.fl.frequency, 300 + o.u * 9); set(nodes.skid.g.gain, Math.min(.22, o.skid)); set(nodes.rain.g.gain, o.rain * .05); set(nodes.dirt.g.gain, o.off ? Math.min(.35, o.u * .012) : 0); },
    quiet() { if (!nodes) return; for (const k of ['wind', 'skid', 'rain', 'dirt']) set(nodes[k].g.gain, 0); set(nodes.eng.gain, 0); set(nodes.eg.gain, 0); },
    tone(f, d, type, v, when, slide) { if (!nodes) return; const o = A.createOscillator(), g = A.createGain(), t = now() + (when || 0); o.type = type || 'square'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setValueAtTime(v, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(nodes.master); o.start(t); o.stop(t + d + .02); },
    horn(big) { const f = big ? [311, 392] : [415, 523]; for (const w of [0, .17]) for (const q of f) { Au.tone(q, w ? .3 : .12, 'square', .07, w); Au.tone(q * 1.005, w ? .3 : .12, 'sawtooth', .05, w); } },
    lorry(v) { for (const q of [277, 349, 415]) Au.tone(q, .5, 'sawtooth', .035 * v); },
    burst(v, f, d) { if (!nodes) return; const s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(), t = now(); s.buffer = nodes.buf; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, t); fl.frequency.exponentialRampToValueAtTime(90, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(fl); fl.connect(g); g.connect(nodes.master); s.start(t, Math.random()); s.stop(t + d); },
    crash(k) { Au.burst(Math.min(.9, .25 + k * .6), 3800, .5); Au.tone(95, .16, 'triangle', Math.min(.5, .15 + k * .4), 0, 40); if (k > .5) Au.burst(.25, 7000, .8); },
    bump() { Au.tone(75, .12, 'triangle', .4, 0, 38); }, click() { Au.tone(900, .03, 'square', .03); }, no() { Au.tone(180, .16, 'square', .05); },
    cash() { [880, 1175, 1568, 2093].forEach((f, i) => Au.tone(f, .1, 'triangle', .12, i * .07)); }, count(go) { Au.tone(go ? 988 : 494, go ? .5 : .18, 'square', .06); }, near() { Au.tone(660, .07, 'triangle', .1); Au.tone(990, .1, 'triangle', .1, .06); }, spanner() { for (let i = 0; i < 4; i++) Au.tone(1900 + i * 60, .03, 'square', .04, i * .09); }, spray() { Au.burst(.2, 6000, .7); }
  };
  window.AU = Au;
})();
