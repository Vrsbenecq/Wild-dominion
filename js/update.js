const BUILD='1.26.0'; let availableBuild=null; let checking=false;let dismissedBuild=null;
async function checkUpdate(manual=false){if(checking)return;checking=true;const status=document.querySelector('#build-info');try{const res=await fetch('./version.json?t='+Date.now(),{cache:'no-store'});if(!res.ok)throw Error('Network');const data=await res.json();if(!/^\d+\.\d+\.\d+$/.test(data.version))throw Error('Invalid version');const newer=data.version.split('.').map(Number);const current=BUILD.split('.').map(Number);const diff=newer.findIndex((n,i)=>n!==current[i]);if(diff>=0&&newer[diff]>current[diff]){availableBuild=data.version;document.querySelector('#update-version').textContent='V'+data.version;document.querySelector('#update-box').hidden=(!manual&&(dismissedBuild===data.version||wdUpdateDismissed(data.version)));status.textContent='V'+BUILD+' · Update available: V'+data.version;}else {availableBuild=null;document.querySelector('#update-box').hidden=true;if(manual)status.textContent='V'+BUILD+' · Up to date';}}catch(e){if(manual)status.textContent='V'+BUILD+' · Could not check updates';}finally{checking=false;}}
async function applyUpdate(){if(!save()){alert('Saving unavailable. Export progress before updating.');return;}if(((match&&!match.done)||(expeditionMatch&&!expeditionMatch.done))&&!confirm('Updating will end the current battle. Continue?'))return;const url=new URL(location.href);url.searchParams.set('v',availableBuild||BUILD);url.searchParams.set('refresh',Date.now());url.pathname=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname;try{const r=await fetch(url.href,{cache:'no-store'});const html=await r.text();if(!r.ok||!html.includes('js/update.js?v='+(availableBuild||BUILD))){alert('The new build is not ready on GitHub Pages yet. Please try again after deployment finishes.');return;}}catch(e){alert('Could not verify the new build. Please try again.');return;}location.replace(url.href);}
window.addEventListener('pageshow',()=>checkUpdate());document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate();});setInterval(()=>checkUpdate(false),60000);checkUpdate();
function dismissUpdate(){dismissedBuild=availableBuild;try{localStorage.setItem("wd-update-dismissed:"+availableBuild,"1")}catch(e){};document.querySelector('#update-box').hidden=true;}
// Release notes are acknowledged per build, not overwritten by older tabs.
window.addEventListener('load',async()=>{
 await checkUpdate();
 if(availableBuild)return;
 const key='wd-release-seen:'+BUILD;
 try{if(localStorage.getItem(key)==='1')return;localStorage.setItem(key,'1');}catch(e){return;}
 const dialog=document.createElement('dialog');dialog.id='wd-release-notes';
 dialog.innerHTML=`<div class="wd-release-kicker">WILD DOMINION · UPDATE</div><h2>What’s new · V${BUILD}</h2><p>Animal Power Breakdown · inspect original stats, individual skill bonuses, training, evolution and final ratings.</p><button type="button" class="gold">Continue</button>`;
 document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove(),{once:true});dialog.querySelector('button').addEventListener('click',()=>dialog.close());dialog.showModal();
});

function wdUpdateDismissed(v){try{return localStorage.getItem("wd-update-dismissed:"+v)==="1"}catch(e){return false}}
