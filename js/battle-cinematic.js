'use strict';
(()=>{
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const id=q=>typeof q==='number'?q:q.id;
 window.wdCinematicCommit=function(ctx,c,index){
  const root=document.documentElement, speed=window.wdBattlePolish.speed();
  const snapshot=window.wdResultsBefore(ctx,c);
  if(speed==='instant'||root.classList.contains('wd-no-animation')||window.matchMedia('(prefers-reduced-motion: reduce)').matches){window.wdResultsResolve(ctx,index);window.wdBattlePolish.play(ctx.m.w>snapshot.w?"win":"loss");window.wdResultsAfter(snapshot)?.();return;}
  const m=ctx.m, stat=m.stat, hab=ctx.hab, oldW=m.w, oldL=m.l, before=m.ai.slice(), playerHTML=card(c), x=rating(c,stat,hab);
  // Resolve and save exactly once using the original engine, before presentation.
  window.wdResultsResolve(ctx,index);
  const finish=window.wdResultsAfter(snapshot);
  if(m.w+m.l!==oldW+oldL+1)return;
  const remaining=m.ai.map(id), removed=before.find(q=>{const k=remaining.indexOf(id(q));if(k<0)return true;remaining.splice(k,1);return false;});
  if(removed===undefined){finish?.();return;}
  const a=ctx.mode==='ranked'?make(removed):removed, y=rating(a,stat,hab), win=m.w>oldW;
  const d=document.createElement('dialog');d.className='wd-cinema';d.setAttribute('aria-label','Battle round result');
  const side=(q,html,value,label)=>`<div class="wd-cinema-side"><small>${label}</small><div class="wd-cinema-card">${html}</div><strong class="wd-cinema-value">${value}</strong><small class="wd-cinema-hab">${species[q.id].habitat===hab?'Habitat +10%':'No habitat bonus'}</small></div>`;
  d.innerHTML=`<div class="wd-cinema-head"><span>ROUND ${ctx.round} · ${esc(stats[stat])}</span><button type="button" data-skip>Skip ›</button></div><div class="wd-cinema-score"><b data-you>${oldW}</b><span>VS</span><b data-ai>${oldL}</b></div><div class="wd-cinema-field">${side(c,playerHTML,x,'YOU')}${side(a,card(a),y,'OPPONENT')}<div class="wd-cinema-impact" aria-hidden="true">✦</div></div><div class="wd-cinema-result" role="status">${win?'ROUND WON':'ROUND LOST'}${x===y?' · TIEBREAK':''}</div>`;
  d.dataset.winner=win?'you':'ai'; if(speed==='fast')d.classList.add('wd-cinema-fast');
  document.body.append(d);let timer,scoreTimer,clashTimer;const close=()=>{if(d.open)d.close();};
  d.addEventListener('close',()=>{clearTimeout(timer);clearTimeout(scoreTimer);clearTimeout(clashTimer);d.remove();finish?.();},{once:true});d.querySelector('[data-skip]').onclick=close;
  try{d.showModal();}catch(e){d.remove();finish?.();return;}
  window.wdBattlePolish.play("reveal");
  clashTimer=setTimeout(()=>window.wdBattlePolish.play("clash"),speed==='fast'?360:750);
  scoreTimer=setTimeout(()=>{window.wdBattlePolish.play(win?"win":"loss");d.querySelector('[data-you]').textContent=m.w;d.querySelector('[data-ai]').textContent=m.l;d.classList.add('wd-cinema-scored');},speed==='fast'?480:1100);
  timer=setTimeout(close,speed==='fast'?950:1900);
 };
})();
