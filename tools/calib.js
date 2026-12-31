/* Re-tunes rivals, target times and overtake counts for all levels. Run it after changing cars, roads or driving. */
require('./bot.js');const fs=require('fs');const out=[];const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
for(let L=0;L<SIM.LEVELS.length;L++){const l=SIM.LEVELS[L];delete l.tgt;const f=L/(SIM.LEVELS.length-1);
 const run=(n,o)=>[...Array(n).keys()].map(s=>play(L,l.rec,.9,s+1+(o||0)*50));
 if(l.type==='race'||l.type==='duel'){const M=l.type==='duel'?1.03-.07*f:1.075-.10*f;let a=.45,b=1.02;for(let q=0;q<6;q++){const m=(a+b)/2;l.skill=m;const r=run(3).map(R=>{const T=R.t,F=Math.min(...R.rivals.map(x=>x.fin||T+(R.tr.finish*4-x.s)/Math.max(12,x.v[Math.min(R.tr.n-1,x.s/4|0)]*.85)));return F/T});if(mean(r)<M)b=m;else a=m}
  l.skill=+((a+b)/2).toFixed(3);out.push({skill:l.skill})}
 else{const r=run(6,1).filter(R=>!R.result.broke);const rr=r.length?r:run(3);const t=mean(rr.map(R=>R.t)),ov=mean(rr.map(R=>R.score.over));
  if(l.type==='time'){const g=lerp2(.985,.94,f);out.push({tgt:[t*g,t*(g+.09),t*(g+.22)].map(x=>+x.toFixed(1))})}else out.push({tgt:[ov*1.02,ov*.86,ov*.66].map(Math.round),lim:Math.round(t*1.45)})}
 console.log(L+1,l.type,JSON.stringify(out[L]))}
function lerp2(a,b,t){return a+(b-a)*t}
fs.writeFileSync(require('path').join(__dirname,'../web/js/calib.js'),'/* Level tuning, measured by letting a test driver play every level many times. */\nwindow.CALIB='+JSON.stringify(out)+';\n');
