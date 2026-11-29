'use strict';
(()=>{
 let audioContext, active=new Set();
 const prefs=()=>{try{return JSON.parse(localStorage.getItem('wd-settings-v1'))||{};}catch{return {};}};
 const speed=()=>{const r=document.documentElement;return r.classList.contains('wd-no-animation')||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':r.dataset.wdSpeed==='fast'?'fast':r.dataset.wdSpeed==='instant'?'instant':'normal';};
 function unlock(){const p=prefs();if(p.audioEnabled===false||p.sound===0)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioContext ||= new C();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});}catch{}}
 const sounds={select:[[520,.07,0]],reveal:[[330,.12,0],[660,.12,.08]],clash:[[100,.14,0],[180,.09,.02]],win:[[440,.12,0],[660,.12,.09],[880,.16,.18]],loss:[[330,.15,0],[196,.2,.12]],reward:[[660,.09,0],[880,.09,.08],[1046,.14,.16]]};
 function play(name){const p=prefs(),vol=Math.max(0,Math.min(100,Number(p.sound??60)||0))/100;if(document.hidden||p.audioEnabled===false||!vol||!audioContext||audioContext.state!=='running')return;for(const [f,d,delay] of sounds[name]||[]){try{const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime+delay;o.type=name==='clash'?'triangle':'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.045*vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(audioContext.destination);active.add(o);o.onended=()=>{active.delete(o);o.disconnect();g.disconnect();};o.start(t);o.stop(t+d+.01);}catch{}}}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const o of active){try{o.stop();}catch{}}});
 window.wdBattlePolish={speed,unlock,play};
})();
