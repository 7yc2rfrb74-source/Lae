import {CHARS,RECRUIT} from './data.js';
import * as G from './game.js';
import {load,store} from './save.js';
import * as A from './audio.js';
import * as P from './spots.js';
const $=q=>document.querySelector(q),sheet=$('#sheet'),panel=$('#panel');
let S,pos=null,tab='map',map,me,layer,watch,note='';
const status=t=>$('#status').textContent=t;
async function save(){try{await store(S);note='Saved'}catch{note='Save failed. Free up storage.';status(note)}}
function show(html){sheet.innerHTML=html+'<p><button data-act="close">Close</button></p>';if(!sheet.open)sheet.showModal()}
const card=(id,extra='')=>{const c=CHARS[id],o=S.owned[id],s=G.stats(id,o?.level);return `<div class="card"><h3>${c.icon} ${c.name}</h3>${c.rarity} ${c.el}${o?`, level ${o.level}, XP ${o.xp}/100<br>Base form. Found ${o.found}`:''}<br>Health ${s.hp}, Attack ${s.atk}, Defense ${s.def}, Speed ${s.spd}<br>Special: ${c.special}<br>Ultimate: ${c.ult}<p>${c.story}</p>${extra}</div>`};
function moveTo(p,centre){const first=!pos;pos=p;me.setLatLng(p).addTo(map);if(first||centre)map.setView(p,17);draw()}
const inRange=p=>S.stationary||G.meters(pos,p)<=80;
const pin=(p,icon,fn)=>L.marker(p,{icon:L.divIcon({className:'pin',html:icon,iconSize:[34,34]})}).on('click',fn).addTo(layer);
function draw(){if(!pos)return;const before=S.spawns.map(s=>s.key).join();P.update(pos,G.meters,n=>{status(n>0?'Characters are on public paths. Stop before tapping.':n?'Path data unavailable. Retrying, or use stationary mode.':'No public paths mapped here. Try stationary mode.');draw()});
 G.refreshSpawns(S,pos,P.current());hud();if(before!==S.spawns.map(s=>s.key).join())save();
 layer.clearLayers();G.places(pos).forEach(p=>pin(p.pos,p.icon,()=>visit(p)));
 S.spawns.forEach(s=>pin(s.pos,CHARS[s.id].icon,()=>encounter(s)));
 $('#nearby').innerHTML=[...S.spawns].sort((a,b)=>G.meters(pos,a.pos)-G.meters(pos,b.pos)).slice(0,12).map(s=>`<button data-act="meet" data-id="${s.key}">${CHARS[s.id].icon} ${CHARS[s.id].name.split(' ')[0]}<br>${CHARS[s.id].rarity}, ${Math.round(G.meters(pos,s.pos))} m</button>`).join('')}
const hud=()=>$('#level').textContent=`Lv ${1+Math.floor(S.xp/200)}, XP ${S.xp%200}/200. ${S.spawns.length} nearby`;
const rare=id=>['Epic','Legendary'].includes(CHARS[id].rarity);
const base=()=>A.music(tab==='map'?'map':'menu');
function settings(){show('<h2>Settings</h2>'+['music','sfx'].map(k=>`<label>${k==='music'?'Music':'Sound effects'} volume<input type="range" min="0" max="1" step=".05" value="${S[k]}" data-vol="${k}"></label>`).join('')+
 '<label>Spawn density<select id="density">'+Object.keys(G.DENSITY).map(k=>`<option ${k===S.density?'selected':''}>${k}</option>`).join('')+'</select></label>')}
function gps(){navigator.geolocation?.clearWatch(watch);
 if(!S.gps||!navigator.geolocation){status('Location off. Tap the map to place yourself.');return}
 status('Finding you… Never play while driving.');
 watch=navigator.geolocation.watchPosition(g=>{status(`GPS ±${Math.round(g.coords.accuracy)} m. Stop before tapping.`);moveTo([g.coords.latitude,g.coords.longitude])},
  ()=>status('No GPS. Allow location, or tap the map.'),{enableHighAccuracy:true,maximumAge:5000})}
function visit(p){if(!inRange(p.pos))return show(`<h2>${p.icon} ${p.name}</h2>${Math.round(G.meters(pos,p.pos))} m away. Get within 80 m. Stay on public paths and skip it if it isn't safe to reach.`);
 const day=new Date().toDateString(),done=S.visits[p.id]===day;if(!done){S.visits[p.id]=day;S.items[p.item]=(S.items[p.item]||0)+1;save();A.sfx('item')}
 show(`<h2>${p.icon} ${p.name}</h2>${done?'Already collected today.':'You received 1 '+p.item+'.'}`)}
function encounter(s){if(!inRange(s.pos))return show(card(s.id,`<b>${Math.round(G.meters(pos,s.pos))} m away. Get within 80 m.</b>`));
 if(!S.active)return show('Choose your first partner in Battle.');
 if(rare(s.id)){A.music('rare');A.sfx('rare')}
 show(card(s.id,`<button data-act="fight" data-id="${s.key}">Battle with ${CHARS[S.active].name}</button>`))}
let B,key;
function battleView(){const c=CHARS[B.mine],f=CHARS[B.foe];
 const moves=B.over?'':[['attack','Attack',0],['special',c.special,40],['ultimate',c.ult,100],['guard','Guard',0]].map(([m,n,e])=>`<button data-act="move" data-id="${m}" ${B.en<e?'disabled':''}>${n}</button>`).join('');
 show(`<h3>${f.icon} ${f.name}</h3><progress value="${B.fhp}" max="${B.them.hp}"></progress><h3>${c.icon} ${c.name}</h3><progress value="${B.hp}" max="${B.me.hp}"></progress><p>Energy ${B.en}. ${B.log}</p>${moves}${B.over==='win'&&key?'<button data-act="recruit">Try to recruit</button>':''}${B.over==='loss'?'<p>You lost. The opponent is still nearby.</p>':''}`)}
function move(m){const was=B.over,hp=B.hp,en=B.en;G.turn(B,m);if(B.en!==en||m==='attack'){A.sfx(m);if(B.hp<hp)setTimeout(()=>A.sfx('hurt'),350)}if(!was&&B.over){if(B.over==='win'){A.music(null);A.sfx('win');S.wins++;S.xp+=50;const o=S.owned[B.mine];o.xp+=40;while(o.xp>=100){o.xp-=100;o.level++;A.sfx('level')}}else{S.losses++;A.music(null);A.sfx('fail')}save()}battleView()}
function recruit(){const id=B.foe,got=Math.random()<RECRUIT[CHARS[id].rarity];
 A.sfx(got?'win':'fail');S.spawns=S.spawns.filter(s=>s.key!==key);key=null;
 if(got&&!S.owned[id])add(id);else if(got)S.items['Awakening Fragment']=(S.items['Awakening Fragment']||0)+1;
 save();draw();show(got?`${CHARS[id].name} joined you (a duplicate becomes an Awakening Fragment).`:`${CHARS[id].name} got away.`)}
const add=id=>S.owned[id]={level:1,xp:0,found:new Date().toLocaleDateString()};
function render(){panel.hidden=tab==='map';$('#nearby').hidden=tab!=='map';const mine=Object.keys(S.owned),n=mine.length;
 if(tab==='collection')panel.innerHTML=`<h1>Collection ${n}/5</h1>`+(mine.map(id=>card(id)).join('')||'Choose a partner in Battle.');
 if(tab==='battle')panel.innerHTML='<h1>Battle partner</h1>'+(n?mine.map(id=>card(id,`<button data-act="pick" data-id="${id}">${S.active===id?'Selected':'Select'}</button>`)).join(''):['kael','mira'].map(id=>card(id,`<button data-act="start" data-id="${id}">Start with ${CHARS[id].name}</button>`)).join(''));
 if(tab==='inventory')panel.innerHTML='<h1>Inventory</h1>'+(Object.entries(S.items).map(([k,v])=>`<div class="card">${k} × ${v}<br>Used in Stage 3.</div>`).join('')||'Visit a landmark on the map to get your first item.');
 if(tab==='profile')panel.innerHTML=`<h1>Trainer level ${1+Math.floor(S.xp/200)}</h1><p>XP ${S.xp}. Wins ${S.wins}. Losses ${S.losses}. Collection ${n*20}%.</p><button data-act="still">Stationary mode: ${S.stationary?'on':'off'}</button><button data-act="gps">Location: ${S.gps?'on':'off'}</button><button data-act="export">Back up save</button><p>Restore a backup</p><input type="file" id="file" accept=".json"><p>${note}</p>`}
const acts={close:()=>sheet.close(),meet:id=>{const s=S.spawns.find(s=>s.key===id);s&&encounter(s)},
 fight:id=>{const s=S.spawns.find(s=>s.key===id);if(!s)return sheet.close();key=id;B=G.newBattle(S.active,S.owned[S.active].level,s.id);A.music(rare(s.id)?'boss':'battle');battleView()},
 settings,move,recruit,start:id=>{add(id);S.active=id;save();render()},pick:id=>{S.active=id;save();render()},
 still:()=>{S.stationary=!S.stationary;S.spawns=[];save();render();draw()},gps:()=>{S.gps=!S.gps;save();gps();render()},
 export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download='animego-save.json';a.click()}};
document.onclick=e=>{const b=e.target.closest('button');if(!b||!S)return;A.unlock();A.sfx('tap');if(b.dataset.tab){tab=b.dataset.tab;sheet.close();base();render();if(tab==='map'){map.invalidateSize();if(pos)map.setView(pos)}}else acts[b.dataset.act]?.(b.dataset.id)};
sheet.onclose=()=>base();
document.oninput=e=>{const k=e.target.dataset.vol;if(k){S[k]=+e.target.value;A.setVolume(S);save()}};
document.onchange=async e=>{if(e.target.id==='density'){S.density=e.target.value;S.spawns=[];save();draw();return}if(e.target.id!=='file')return;try{const d=JSON.parse(await e.target.files[0].text());if(d.v!==1||!d.owned)throw 0;if(confirm('Replace current progress?')){S=d;await save();location.reload()}}catch{alert('That is not an Anime GO save.')}};
(async()=>{try{S={...G.fresh(),...await load()};A.setVolume(S);A.music('map')}catch{status('Could not read your save. Close and reopen; nothing was overwritten.');return}
 map=L.map('map').setView([20,0],2);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'}).addTo(map);
 layer=L.layerGroup().addTo(map);me=L.marker([0,0],{icon:L.divIcon({className:'pin',html:'🧑‍🚀',iconSize:[34,34]})});
 map.on('click',e=>{if(!S.gps||!pos)moveTo(e.latlng.wrap?[e.latlng.lat,e.latlng.wrap().lng]:[e.latlng.lat,e.latlng.lng],true)});
 gps();setInterval(draw,15000);if(!S.active){tab='map';show('Welcome. Open Battle to choose your first partner.')}
 navigator.storage?.persist?.();navigator.serviceWorker?.register('sw.js')})();
