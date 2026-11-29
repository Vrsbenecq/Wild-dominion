(()=>{
'use strict';
function polish(){document.querySelectorAll('.card[data-biome]').forEach(card=>{const rating=card.querySelector(':scope > .art > .overall');if(rating)card.appendChild(rating);const copies=card.querySelector('.art .copies');if(!copies)return;let p=card;for(let i=0;p&&i<4;i++,p=p.parentElement){if(p.querySelectorAll('.card[data-biome]').length>1)break;const badge=p.querySelector('.album-badges');if(badge&&/×\s*\d+/.test(badge.textContent)){copies.style.setProperty('display','none','important');return;}}});}
let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;polish();});}new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});schedule();
})();