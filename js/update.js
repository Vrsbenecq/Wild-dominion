const BUILD='1.14.2'; let availableBuild=null; let checking=false;let dismissedBuild=null;
async function checkUpdate(manual=false){if(checking)return;checking=true;const status=document.querySelector('#build-info');try{const res=await fetch('./version.json?t='+Date.now(),{cache:'no-store'});if(!res.ok)throw Error('Network');const data=await res.json();if(!/^\d+\.\d+\.\d+$/.test(data.version))throw Error('Invalid version');const newer=data.version.split('.').map(Number);const current=BUILD.split('.').map(Number);const diff=newer.findIndex((n,i)=>n!==current[i]);if(diff>=0&&newer[diff]>current[diff]){availableBuild=data.version;document.querySelector('#update-version').textContent='V'+data.version;document.querySelector('#update-box').hidden=(!manual&&dismissedBuild===data.version);status.textContent='V'+BUILD+' · Update available: V'+data.version;}else {availableBuild=null;document.querySelector('#update-box').hidden=true;if(manual)status.textContent='V'+BUILD+' · Up to date';}}catch(e){if(manual)status.textContent='V'+BUILD+' · Could not check updates';}finally{checking=false;}}
function applyUpdate(){if(!save()){alert('Saving unavailable. Export progress before updating.');return;}if(((match&&!match.done)||(expeditionMatch&&!expeditionMatch.done))&&!confirm('Updating will end the current battle. Continue?'))return;const url=new URL(location.href);url.searchParams.set('v',availableBuild||BUILD);url.searchParams.set('refresh',Date.now());location.replace(url.href);}
window.addEventListener('pageshow',()=>checkUpdate());document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate();});setInterval(()=>checkUpdate(false),60000);checkUpdate();
function dismissUpdate(){dismissedBuild=availableBuild;document.querySelector('#update-box').hidden=true;}
// Show release notes once per running build, after dismissal.
window.addEventListener('load',()=>{
 const key='wd-last-running-build';
 try {if(localStorage.getItem(key)===BUILD)return;}catch(e){}
 const dialog=document.createElement('dialog');
 dialog.id='wd-release-notes';dialog.setAttribute('aria-labelledby','wd-release-title');
 dialog.innerHTML=`<div class="wd-release-kicker">WILD DOMINION · UPDATE</div><h2 id="wd-release-title">What’s new · V${BUILD}</h2><p>Premium Card Overhaul</p><ul><li>Eight fixed-size natural corner designs; clean photographs</li><li>Metallic rating shields and rarity-dependent frames</li><li>Tap cards to inspect species and collection details</li></ul><button type="button" class="gold">Continue</button>`;
 document.body.append(dialog);
 dialog.addEventListener('close',()=>{try{localStorage.setItem(key,BUILD)}catch(e){}dialog.remove()},{once:true});
 dialog.querySelector('button').addEventListener('click',()=>dialog.close());
 dialog.showModal();
});
