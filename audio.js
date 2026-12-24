// Original music and effects, synthesized live. No audio files.
let ac,mg,sg,timer,theme,next,step,vol={music:.5,sfx:.7};
const _=null,T={ // bpm, wave, melody and bass in semitones from A
 map:[112,'triangle',[3,_,7,10,12,_,10,7,8,_,12,15,14,12,10,_],[-21,-14,-21,-14,-16,-9,-14,-7]],
 menu:[80,'sine',[7,_,_,10,_,_,12,_,8,_,_,7,_,_,3,_],[-21,_,-16,_,-19,_,-14,_]],
 battle:[160,'square',[0,0,3,0,5,0,7,8,7,5,3,5,7,_,12,10],[-24,-24,-24,-24,-28,-28,-26,-26]],
 boss:[140,'sawtooth',[0,_,1,0,6,_,5,1,0,_,1,0,8,7,6,1],[-24,-24,-23,-23,-24,-24,-18,-19]],
 rare:[72,'sine',[12,_,18,_,13,_,_,_,11,_,17,_,12,_,_,_],[-24,_,_,_,-23,_,_,_]]};
function tone(f,t,len,wave,out,level=.2,end){const o=ac.createOscillator(),g=ac.createGain();o.type=wave;o.frequency.setValueAtTime(f,t);
 if(end)o.frequency.exponentialRampToValueAtTime(end,t+len);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(level,t+.01);
 g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len)}
const hz=n=>440*2**(n/12);
function tick(){if(!T[theme])return;const [bpm,w,m,b]=T[theme],d=30/bpm;next=Math.max(next,ac.currentTime);
 while(next<ac.currentTime+.2){const n=m[step%16];if(n!==_)tone(hz(n),next,d*1.6,w,mg,w==='sine'||w==='triangle'?.2:.07);
  if(step%2===0&&b[step/2%b.length|0]!==_)tone(hz(b[step/2%b.length|0]),next,d*1.8,'triangle',mg,.25);next+=d;step=(step+1)%16}}
export function setVolume(v){vol=v;if(ac){mg.gain.value=v.music;sg.gain.value=v.sfx}}
export function music(name){if(name===theme)return;theme=name;step=0;next=0}
export function unlock(){if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();mg=ac.createGain();sg=ac.createGain();mg.connect(ac.destination);sg.connect(ac.destination);setVolume(vol);
  timer=setInterval(tick,50);document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume())}
 if(ac.state!=='running')ac.resume()}
const FX={tap:[[600,900,.06]],attack:[[180,50,.12]],special:[[200,900,.3]],ultimate:[[60,1200,.6],[900,40,.7,.6]],guard:[[300,280,.2]],
 hurt:[[120,40,.2,.15]],win:[[523,523,.15],[659,659,.15,.15],[784,784,.15,.3],[1047,1047,.5,.45]],fail:[[300,90,.5]],item:[[880,1320,.2]],level:[[440,1760,.5]],rare:[[1200,2400,.6]]};
export function sfx(k){if(ac)for(const [a,b,len,at=0] of FX[k]||[])tone(a,ac.currentTime+at,len,k==='attack'||k==='hurt'?'sawtooth':'square',sg,.15,b)}
