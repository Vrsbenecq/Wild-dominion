'use strict';
(() => {
 let current=null, chosen=-1, busy=false;
 const original={casual:battleView,ranked:rkView,expedition:expeditionView};
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const dots=n=>Array.from({length:3},(_,i)=>`<i class="${i<n?'won':''}"></i>`).join('');
 function draw(mode,m,hab,title,commit){
  const round=m.w+m.l+1, cards=mode==='ranked'?m.player.map(id=>make(id)):m.player;
  if(!current||current.m!==m||current.round!==round||current.mode!==mode){chosen=-1;busy=false;}
  current={m,round,mode,hab,title,commit,cards};
  const c=cards[chosen], a=c&&species[c.id];
  const score=c?rating(c,m.stat,hab):0;
  app.innerHTML=`<section class="wd-arena"><div class="wd-arena-head"><button data-exit>← ${mode==='expedition'?'Stages':'Play'}</button><strong>${esc(title)}</strong><small>ROUND ${round}/5</small></div><div class="wd-arena-score"><div><small>YOU</small><b>${m.w}</b><span>${dots(m.w)}</span></div><em>VS</em><div><small>OPPONENT</small><b>${m.l}</b><span>${dots(m.l)}</span></div></div><div class="wd-arena-rule"><small>ROUND ATTRIBUTE · ${esc(hab)}</small><strong>${esc(stats[m.stat])}</strong></div><div class="wd-arena-field"><div class="wd-arena-side"><small>YOUR ANIMAL</small>${c?`<div class="wd-arena-preview">${card(c)}</div><b>${score} ${esc(statLabels[m.stat])}</b><small>${a.habitat===hab?'Habitat bonus +10%':'No habitat bonus'}</small>`:'<div class="wd-arena-back">＋<small>Select an animal</small></div>'}</div><div class="wd-arena-side"><small>OPPONENT</small><div class="wd-arena-back">?<small>Hidden until played</small></div><small>${m.ai.length} animals remaining</small></div></div>${m.log?`<details class="wd-arena-log"><summary>Previous round</summary>${esc(m.log)}</details>`:''}<div class="wd-arena-handtitle"><strong>Your animals</strong><small>${cards.length}/6 remaining</small></div><div class="wd-arena-hand">${cards.map((q,i)=>`<button type="button" data-pick="${i}" aria-pressed="${i===chosen}" style="--pick:${colors[q.r]}"><span class="wd-arena-thumb">${animalArtwork(species[q.id])}</span><span class="wd-arena-name">${esc(species[q.id].name)}</span><b>${rating(q,m.stat,hab)} <small>${esc(statLabels[m.stat])}</small></b>${species[q.id].habitat===hab?'<small class="wd-arena-bonus">+10% habitat</small>':''}</button>`).join('')}</div><div class="wd-arena-actions"><button data-inspect ${c?'':'disabled'}>Inspect</button><button class="gold" data-commit ${c?'':'disabled'}>${c?'Play '+esc(a.name)+' · '+score:'Select an animal'}</button></div></section>`;
  const el=app.querySelector('.wd-arena');
  el.querySelector('[data-exit]').onclick=()=>mode==='expedition'?expeditionExit():go('Play');
  el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{if(busy)return;window.wdBattlePolish.unlock();window.wdBattlePolish.play("select");const scroll=el.querySelector('.wd-arena-hand').scrollLeft;chosen=Number(b.dataset.pick);draw(mode,m,hab,title,commit);app.querySelector('.wd-arena-hand').scrollLeft=scroll;});
  el.querySelector('[data-inspect]').onclick=()=>{if(!c)return;const d=document.createElement('dialog');d.className='wd-arena-inspect';d.innerHTML=card(c)+'<button class="gold">Done</button>';document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();};
  el.querySelector('[data-commit]').onclick=()=>{if(busy||!c||current.m!==m||current.round!==round)return;window.wdBattlePolish.unlock();busy=true;el.querySelector('[data-commit]').disabled=true;try{if(typeof window.wdCinematicCommit==='function')window.wdCinematicCommit(current,c,chosen);else commit(chosen);}finally{busy=false;}};
 }
 battleView=function(){if(match&&!match.done)return draw('casual',match,match.hab,'Wild Battle',play);current=null;return original.casual();};
 rkView=function(){const m=rk().match;if(m)return draw('ranked',m,m.hab,m.promotion?'Promotion Battle':'Ranked Battle',rkPlay);current=null;return original.ranked();};
 expeditionView=function(){const m=expeditionMatch;if(m&&!m.done&&m.owner===state)return draw('expedition',m,expeditionHab(m),expeditionRegions[m.r][0]+' · Stage '+m.s,expeditionPlay);current=null;return original.expedition();};
})();
