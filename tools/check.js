/* Quick check before a build: every level must load and be finishable. */
require('./bot.js');
let bad = 0;
for (let L = 0; L < SIM.LEVELS.length; L++) {
  const R = play(L, SIM.LEVELS[L].rec, .9, 1), p = R.p, ok = R.done && [p.x, p.y, p.z, p.u, p.dmg].every(isFinite) && (R.result.broke || R.t < 400);
  console.log(String(L + 1).padStart(2), ok ? 'ok ' : 'BAD', SIM.LEVELS[L].type.padEnd(5), R.t.toFixed(0) + 's', 'damage ' + p.dmg.toFixed(0) + '%');
  if (!ok) bad++;
}
if (CARS.length !== 40 || SIM.LEVELS.length !== THEMES.length * 5) bad++;
process.exit(bad ? 1 : 0);
