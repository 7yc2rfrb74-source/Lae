import {CHARS,SPAWN_WEIGHT,BEATS,PLACES} from './data.js';
export const fresh=()=>({v:1,xp:0,wins:0,losses:0,owned:{},active:null,items:{},visits:{},spawns:[],stationary:false,gps:true,density:'high',music:.5,sfx:.7});
export function stats(id,level=1){const c=CHARS[id],m=1+(level-1)*.08;
 return {hp:Math.round(c.hp*m),atk:Math.round(c.atk*m),def:Math.round(c.def*m),spd:c.spd}}
export function meters(a,b){const r=Math.PI/180,x=(b[1]-a[1])*r*Math.cos((a[0]+b[0])*r/2),y=(b[0]-a[0])*r;return Math.hypot(x,y)*6371000}
const offset=(p,m,ang)=>[p[0]+m*Math.cos(ang)/111320,p[1]+m*Math.sin(ang)/(111320*Math.cos(p[0]*Math.PI/180))];
// Landmarks are fixed per map cell, so they stay put between visits.
export function places(pos){const out=[],S=.004,a=Math.floor(pos[0]/S),b=Math.floor(pos[1]/S);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const x=a+i,y=b+j,h=Math.abs((x*73856093)^(y*19349663));
  out.push({...PLACES[h%PLACES.length],id:x+':'+y,pos:[(x+.2+(h%60)/100)*S,(y+.2+((h>>8)%60)/100)*S]})}
 return out}
export const DENSITY={low:6,normal:12,high:24};
export function refreshSpawns(s,pos,spots=[],now=Date.now(),rnd=Math.random){
 s.spawns=s.spawns.filter(p=>p.until>now&&meters(pos,p.pos)<450&&(s.stationary||p.safe));
 const near=spots.filter(p=>meters(pos,p)<350),max=DENSITY[s.density]||24;
 if(!near.length&&!s.stationary)return;
 for(let tries=0;s.spawns.length<max&&tries<200;tries++){
  const at=near.length?near[rnd()*near.length|0]:offset(pos,15+rnd()*200,rnd()*6.283);
  if(s.spawns.some(p=>meters(p.pos,at)<12))continue;
  const lm=places(pos).find(p=>p.draws&&meters(at,p.pos)<150);
  let n=rnd()*100,id=Object.keys(CHARS).find(k=>(n-=SPAWN_WEIGHT[CHARS[k].rarity])<0)||'kael';
  if(lm&&rnd()<(lm.draws==='oren'?.08:.5))id=lm.draws;
  s.spawns.push({key:now+'-'+rnd(),id,pos:at,safe:near.length>0,until:now+3e5+rnd()*6e5})}}
export function newBattle(mine,level,foe){const me=stats(mine,level),them=stats(foe);
 return {mine,foe,me,them,hp:me.hp,fhp:them.hp,en:40,log:'Battle start!',over:null}}
export function turn(b,move,rnd=Math.random){
 const cost={attack:0,special:40,ultimate:100,guard:0}[move];if(b.over||b.en<cost)return b;
 const hit=(from,to,atk,def,power)=>{const crit=rnd()<.1?1.5:1,el=BEATS[CHARS[from].el]===CHARS[to].el?1.3:1;
  return Math.max(1,Math.round(atk*power*el*crit*(.9+rnd()*.2)*40/(40+def)))};
 b.en=Math.min(100,b.en-cost+(move==='attack'?25:move==='guard'?35:0));
 let mine=move==='guard'?0:hit(b.mine,b.foe,b.me.atk,b.them.def,{attack:1,special:1.8,ultimate:3.2}[move]);
 const theirs=()=>{const dodge=rnd()<.08,d=dodge?0:Math.round(hit(b.foe,b.mine,b.them.atk,b.me.def,rnd()<.25?1.6:1)*(move==='guard'?.35:1));
  b.hp=Math.max(0,b.hp-d);b.log+=dodge?' You dodged!':` You took ${d}.`};
 b.log=mine?`You dealt ${mine}.`:'You guard.';
 if(b.me.spd>=b.them.spd){b.fhp=Math.max(0,b.fhp-mine);if(b.fhp)theirs()}
 else{theirs();if(b.hp)b.fhp=Math.max(0,b.fhp-mine);else b.log+=' You fell first.'}
 if(!b.fhp)b.over='win';else if(!b.hp)b.over='loss';return b}
