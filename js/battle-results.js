'use strict';
(()=>{
 const histories=new WeakMap();window.wdBattleHistory=m=>histories.get(m)|| (m.rounds||[]).map(r=>({c:make(r.player),a:make(r.ai),...r}));
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const id=q=>typeof q==='number'?q:q.id;
 const signed=n=>(n>=0?'+':'')+n;
 // Ranked engine still calculates and saves its own rewards; only replace its presentation.
 const oldResult=rkResultDialog,oldPromotion=rkPromotion;let capturing=false;
 rkResultDialog=function(h){if(!capturing)return oldResult(h);};
 rkPromotion=function(h){if(!capturing)return oldPromotion(h);};
 window.wdResultsBefore=function(ctx,c){return {ctx,c,stat:ctx.m.stat,hab:ctx.hab,w:ctx.m.w,l:ctx.m.l,ai:ctx.m.ai.slice(),coins:state.coins,x:rating(c,ctx.m.stat,ctx.hab),bonus:window.wdArenaBonus(c,ctx.m.stat,ctx.hab),cardHTML:window.wdRoundCard(c,ctx.m.stat)};};
 window.wdResultsResolve=function(ctx,index){capturing=true;try{return ctx.commit(index);}finally{capturing=false;}};
 window.wdResultsAfter=function(b){const {ctx,c,stat,hab}=b,m=ctx.m;if(m.w+m.l!==b.w+b.l+1)return null;
 const left=m.ai.map(id),removed=b.ai.find(q=>{const k=left.indexOf(id(q));if(k<0)return true;left.splice(k,1);return false;});if(removed===undefined)return null;
 const a=ctx.mode==='ranked'?wdRankEnemy(m,id(removed)):{...removed,wdOpponent:true};const rows=histories.get(m)||(ctx.mode==='ranked'?(m.rounds||[]).slice(0,-1).map(r=>({c:make(r.player),a:make(r.ai),x:r.x,y:r.y,stat:r.stat,hab:r.hab,win:r.win,html:card(make(r.player))})):[]);rows.push({c,a,x:b.x,y:rating(a,stat,hab),stat,hab,win:m.w>b.w,html:b.cardHTML});histories.set(m,rows);
 if(m.w!==3&&m.l!==3)return null;
 const h=ctx.mode==='ranked'?rk().result:null;
 const coins=state.coins-b.coins;return ()=>show(ctx,m,rows,coins,h);
 };
 function show(ctx,m,rows,coins,h){const win=m.w===3, speed=window.wdBattlePolish.speed();const best=rows.slice().sort((a,b)=>Number(b.win)-Number(a.win)||(b.x-b.y)-(a.x-a.y)||b.x-a.x)[0];
 const d=document.createElement('dialog');d.className='wd-results '+(win?'wd-results-win':'wd-results-loss');d.setAttribute('aria-label',win?'Victory':'Defeat');
 d.innerHTML=`<div class="wd-results-hero"><small>${esc(ctx.title)} · MATCH COMPLETE</small><div class="wd-results-emblem">${win?'✦':'◇'}</div><h2>${win?'VICTORY':'DEFEAT'}</h2>${win?`<strong class="wd-victory-title">${(rows.length===5&&!rows[0].win&&!rows[1].win&&rows.slice(2).every(r=>r.win)?'Comeback Victory':['Perfect Win','Dominant Victory','Close Victory'][m.l])||'Victory'}</strong>`:''}<div class="wd-results-score">${m.w} <span>–</span> ${m.l}</div><small>YOU · OPPONENT</small></div><div class="wd-results-rewards"><h3>Rewards & progression</h3><div class="wd-results-reward"><span>Coins earned</span><strong data-coins>${signed(coins)}</strong></div>${h?`<div class="wd-results-reward"><span>Rank points</span><strong>${signed(h.delta)} RP</strong></div>${h.promoted?`<p>League promoted · ${esc(rarities[h.tier])} · 3 matches of protection</p>`:''}${h.rewardAnimal!=null?`<p>Reward animal · ${esc(species[h.rewardAnimal].name)}</p>`:''}`:''}${m.prize?`<p>Reward animal · ${esc(m.prize)}</p>`:''}</div>${best?`<section class="wd-results-mvp"><h3>${win?'MVP ANIMAL':'TOP PERFORMER'}</h3><div class="wd-results-mvp-card">${best.html}</div><p>${esc(species[best.c.id].name)} · ${esc(stats[best.stat])} ${best.x} · ${best.win?'Round won':'Round lost'}</p></section>`:''}<section class="wd-results-history"><h3>Round history</h3>${rows.map((r,i)=>`<div class="wd-results-round"><small>ROUND ${i+1} · ${esc(stats[r.stat])} · ${esc(r.hab)}</small><div><span>${esc(species[r.c.id].name)} <b>${r.x}</b></span><span>${esc(species[r.a.id].name)} <b>${r.y}</b></span></div><strong class="${r.win?'wd-r-win':'wd-r-loss'}">${r.win?'WON':'LOST'}${r.x===r.y?' · Tiebreak':''}</strong></div>`).join('')}</section><div class="wd-result-actions"><button class="gold" data-rematch>${ctx.mode==='expedition'?'Retry stage':'Play again'}</button><button class="wd-results-done">Return to menu</button></div>`;
 document.body.append(d);let frame;d.addEventListener('close',()=>{cancelAnimationFrame(frame);d.remove();},{once:true});let rematch=false;d.querySelector('[data-rematch]').onclick=()=>{rematch=true;d.close();};d.querySelector('.wd-results-done').onclick=()=>d.close();d.addEventListener('close',()=>{if(ctx.mode==='casual'){match=null;if(rematch)start();else go('Play');}else if(ctx.mode==='ranked'){if(rematch)rkStart();else go('Play');}else{expeditionExit();if(rematch)expeditionStart(m.r,m.s);}}, {once:true});try{d.showModal();}catch(e){d.remove();return;}
 if(coins>0)window.wdBattlePolish.play('reward');
 if(speed!=='instant'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const el=d.querySelector('[data-coins]'),start=performance.now(),duration=speed==='fast'?350:700;const tick=t=>{const p=Math.min(1,(t-start)/duration);el.textContent=signed(Math.round(coins*(1-(1-p)**3)));if(p<1)frame=requestAnimationFrame(tick);};frame=requestAnimationFrame(tick);}
 }
})();
