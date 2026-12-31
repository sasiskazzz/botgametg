// Звуки делаются на лету, голоса и сирена лежат в assets/v
import {DUR,GROUP} from './voices.js'; import {PACK} from './voicepacks.js';
let A=null,out,sea; export let on=true; try{on=localStorage.getItem('god-sound')!=='0'}catch(e){}
export function unlock(){ if(A){if(A.state!=='running'&&!document.hidden)A.resume().catch(()=>0);return} const K=window.AudioContext||window.webkitAudioContext; if(!K)return; try{A=new K();out=A.createGain();out.gain.value=on?.8:0;{const c=A.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=5;c.connect(A.destination);out.connect(c)}
  const n=A.createBuffer(1,A.sampleRate*4,A.sampleRate),d=n.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6}for(let i=0;i<4000;i++)d[i]=d[i]*i/4000+d[d.length-4000+i]*(1-i/4000);
  const s=A.createBufferSource();s.buffer=n;s.loop=true;s.loopEnd=(d.length-4000)/A.sampleRate;const f=A.createBiquadFilter();f.type='lowpass';f.frequency.value=900;sea=A.createGain();sea.gain.value=.16;s.connect(f).connect(sea).connect(out);s.start();const o=A.createOscillator(),g=A.createGain();o.frequency.value=.13;g.gain.value=.06;o.connect(g).connect(sea.gain);o.start()}catch(e){A=null}}
// после звонка или Siri айфон оставляет звук прерванным: будим на любом касании
for(const n of['pointerup','click'])addEventListener(n,()=>{if(A&&A.state!=='running'&&!document.hidden)A.resume().catch(()=>0)});
export function toggle(){on=!on;try{localStorage.setItem('god-sound',on?'1':'0')}catch(e){}if(out)out.gain.setTargetAtTime(on?.8:0,A.currentTime,.03);return on}
// голоса: каждая реплика озвучена заранее, файл называется по отпечатку «кто|что сказал»; собирает tools/voice.py
const bufs={};
const raw={},packs=new Map();
const legacy=k=>fetch('assets/v/'+k+'.mp3').then(r=>{if(!r.ok)throw new Error('voice '+k);return r.arrayBuffer()});
// Content-addressed packs: fetch a compact group once, then decode only the requested line.
// A limited cache prevents an entire year's speech from remaining twice in memory.
function pack(name){if(packs.has(name)){const p=packs.get(name);packs.delete(name);packs.set(name,p);return p}const p=fetch('assets/v/'+name).then(r=>{if(!r.ok)throw new Error('voice pack '+name);return r.arrayBuffer()}).catch(e=>{packs.delete(name);throw e});packs.set(name,p);if(packs.size>8)packs.delete(packs.keys().next().value);return p}
async function packed(k){const m=PACK[k];if(!m)return legacy(k);try{const b=await pack(m[0]),end=m[1]+m[2];if(end>b.byteLength||m[2]<100)throw new Error('incomplete voice pack');return b.slice(m[1],end)}catch(e){return legacy(k)}}
const fetchRaw=k=>raw[k]||(raw[k]=packed(k).catch(()=>{delete raw[k];return null})),buf=k=>bufs[k]||(bufs[k]=fetchRaw(k).then(b=>b&&new Promise((ok,no)=>A.decodeAudioData(b.slice(0),ok,no))).catch(()=>{delete bufs[k];return null}));
const vid=t=>{let x=2166136261;for(let i=0;i<t.length;i++)x=Math.imul(x^t.charCodeAt(i),16777619)>>>0;return x.toString(36)};
export const voiced=(w,t)=>{const k=vid(w+'|'+t);return DUR[k]?k:''}, prepClip=(...n)=>n.forEach(k=>fetchRaw('x-'+k));
// голоса уровня качаем заранее, по четыре сразу, в том порядке, в каком они прозвучат
let pq=[],pn=0;const pump=()=>{while(pn<4&&pq.length){pn++;fetchRaw(pq.shift()).then(()=>{pn--;pump()})}};export const prep=(id,n=999)=>{const L=(GROUP[id]||[]).slice(0,n).filter(k=>!raw[k]);pq=n<999?pq.concat(L):L;pump()};
let vo=null;export const hush=()=>{if(vo){const v=vo;vo=null;v.g.gain.setTargetAtTime(0,A.currentTime,.03);try{v.s.stop(A.currentTime+.15)}catch(e){}}};
// сказать реплику; возвращает длительность в секундах или 0, если звука нет. t — строка или несколько кусков подряд
export const miss=new Set();export function speak(w,t,v=1){const K=[].concat(t).map(q=>{const k=voiced(w,q);if(!k)miss.add(w+'|'+q);return k}).filter(Boolean);if(!K.length||!A||!on)return 0;hush();const my=++sp;(async()=>{for(const k of K){const b=await buf(k);if(!b||my!==sp)return;const s=A.createBufferSource(),g=A.createGain();s.buffer=b;g.gain.value=1.15*v;s.connect(g).connect(out);s.start();vo={s,g};await new Promise(ok=>s.onended=()=>{if(vo&&vo.s===s)vo=null;ok()});if(my!==sp)return}})();return K.reduce((a,k)=>a+DUR[k],0)}let sp=0;export const shutUp=()=>{sp++;hush()};
export function clip(n,o={}){let st=null,off=false;if(!A)return()=>{};buf('x-'+n).then(b=>{if(!b||off)return;const s=A.createBufferSource(),g=A.createGain();s.buffer=b;s.loop=!!o.loop;if(o.rate)s.playbackRate.value=o.rate;g.gain.value=o.v??1;s.connect(g).connect(out);s.start();st={s,g}});return(t=.35)=>{off=true;if(st){st.g.gain.setTargetAtTime(0,A.currentTime,t);try{st.s.stop(A.currentTime+t*5)}catch(e){}}}}
// таксист ругается и бурчит себе под нос
export const MAD=['Ай-яй-яй-яй!','Ноу-ноу-ноу-ноу!','Ту чип! Ту чип!','Крейзи пипл!'],GRUM=['Чип-чип… Но гуд.','Эх, туристо.','Ай донт ноу. Ай донт ноу.'];const any=L=>L[Math.random()*L.length|0];export const swear=(w='d1')=>speak(w,any(MAD),1.3)||1.2, grumble=(w='d1')=>speak(w,any(GRUM),.8)||1;
export function sleep(b){if(A)(b?A.suspend():A.resume()).catch(()=>0)}
const tone=(f,t,d,v,type='sine',f2)=>{if(!A||!on)return;const o=A.createOscillator(),g=A.createGain(),s=A.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(out);o.start(s);o.stop(s+d+.02)};
const hiss=(t,d,v,a,b)=>{if(!A||!on)return;const n=A.createBuffer(1,A.sampleRate*d,A.sampleRate),q=n.getChannelData(0);for(let i=0;i<q.length;i++)q[i]=Math.random()*2-1;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain(),k=A.currentTime+t;s.buffer=n;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(a,k);f.frequency.exponentialRampToValueAtTime(b,k+d);g.gain.setValueAtTime(0,k);g.gain.linearRampToValueAtTime(v,k+d*.25);g.gain.linearRampToValueAtTime(0,k+d);s.connect(f).connect(g).connect(out);s.start(k)};
const S=[0,2,4,7,9,12,14,16,19,21,24],nt=i=>523*2**(S[Math.min(i,S.length-1)]/12);
export const heart=i=>{tone(nt(i),0,.28,.16);tone(nt(i)*2,.02,.2,.05)}, jump=()=>{hiss(0,.55,.35,500,2600);tone(300,0,.35,.1,'triangle',900)}, land=()=>{hiss(0,.5,.5,1600,350)}, wave=i=>{[0,2,4,7].forEach((k,j)=>tone(523*2**((k+i*2)/12),j*.08,.45,.13,'triangle'))}, bump=()=>{tone(260,0,.25,.2,'triangle',120);hiss(0,.25,.25,900,300)}, talk=i=>tone(420+((i*67)%5)*38,0,.05,.035,'triangle'), tap=()=>tone(700,0,.09,.1), win=()=>[0,4,7,12,16,19,24].forEach((k,j)=>{tone(523*2**(k/12),j*.1,.7,.13,'triangle')});

export const coin=i=>{tone(988*2**(Math.min(i,7)/24),0,.07,.1,'square');tone(1319*2**(Math.min(i,7)/24),.06,.3,.09,'square')}, flap=()=>{hiss(0,.2,.22,700,1900);tone(340,0,.14,.06,'triangle',620)}, paper=()=>hiss(0,.22,.18,2500,5200), no=()=>{tone(220,0,.16,.1,'triangle');tone(185,.13,.22,.1,'triangle')}, note=()=>{hiss(0,.09,.14,3200,4200)};
export const cheer=()=>{for(let k=0;k<3;k++)[0,1].forEach(j=>{const f=(j?620:830)*(1+k*.08);tone(f,.05+k*.34+j*.09,.24,.09,'triangle',f*1.75);tone(f*2,.05+k*.34+j*.09,.2,.025,'square',f*3.4)});[0,4,7,12,7,12,16,19].forEach((q,j)=>tone(523*2**(q/12),j*.11,.5,.11,'triangle'))}, open=()=>{hiss(0,.35,.2,1800,4200);[0,4,7,12].forEach((q,j)=>tone(659*2**(q/12),.25+j*.09,.5,.08))};
export const pop=()=>{hiss(0,.5,.4,900,200);hiss(.12,.5,.14,4200,2600)}, whoosh=()=>hiss(0,.18,.16,500,1500), thud=()=>{tone(130,0,.14,.16,'sine',70);hiss(0,.1,.1,500,200)};
// мотор: гудит тихо и повышает тон со скоростью
let mo=null;export function motor(v){if(!A)return;if(!mo){if(!v)return;const o=A.createOscillator(),o2=A.createOscillator(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o2.type='square';f.type='lowpass';f.frequency.value=320;g.gain.value=0;o.connect(f);o2.connect(f);f.connect(g).connect(out);o.start();o2.start();mo={o,o2,g}}const t=A.currentTime;mo.g.gain.setTargetAtTime(v?.045:0,t,.12);if(v){mo.o.frequency.setTargetAtTime(42+v*52,t,.1);mo.o2.frequency.setTargetAtTime(21+v*26,t,.1)}}
// музыкальная шкатулка: «Jingle Bells», 1857 год
export const jingle=()=>{const N=[[4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[7,1],[0,1.5],[2,.5],[4,4]];let t=.1;for(const[k,d]of N){tone(1047*2**(k/12),t,.6,.075);tone(2094*2**(k/12),t,.35,.02);hiss(t,.06,.05,7000,8000);t+=d*.21}};
// море у воды, тихий ветер зимой
export function place(k){if(!A||!sea)return;sea.gain.setTargetAtTime(k==='sea'?.16:.05,A.currentTime,.6)}
export const shutter=()=>{hiss(0,.05,.3,2200,3800);hiss(.09,.07,.22,1500,900)};
export const now=()=>A?A.currentTime:performance.now()/1000, live=()=>!!A, running=()=>!!A&&A.state==='running';
// насколько динамик отстаёт от часов звука: у беспроводных наушников это заметно
export const lag=()=>A?Math.min(.28,A.outputLatency||A.baseLatency||0):0;
// пианино для концерта: k в полутонах от до первой октавы, at — время в часах звука
const strike=(f,at,d,v)=>{if(!A)return;const g=A.createGain(),s=Math.max(A.currentTime,at);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.006);g.gain.exponentialRampToValueAtTime(v*.35,s+.18);g.gain.exponentialRampToValueAtTime(.0006,s+d);g.connect(out);for(const[m,a,t]of[[1,1,'triangle'],[2,.42,'sine'],[3,.16,'sine'],[4.02,.07,'sine']]){const o=A.createOscillator(),q=A.createGain();o.type=t;o.frequency.value=f*m;q.gain.value=a;o.connect(q).connect(g);o.start(s);o.stop(s+d+.05)}};
export const key=(k,at=0,d=1.1,v=.2)=>strike(261.63*2**(k/12),at,d,v), bass=(k,at)=>strike(261.63*2**((k-12)/12),at,.8,.1), bell=(at,v=.05)=>{if(!A)return;const s=Math.max(A.currentTime,at);for(const f of[5200,6900,8300]){const o=A.createOscillator(),g=A.createGain();o.type='square';o.frequency.value=f;g.gain.setValueAtTime(v*.2,s);g.gain.exponentialRampToValueAtTime(.0002,s+.09);o.connect(g).connect(out);o.start(s);o.stop(s+.1)}};
// зал подпевает: несколько голосов на «а», чуть вразнобой
export const choir=(k,at=0,d=.4)=>{if(!A||!on)return;const g=A.createGain(),s=Math.max(A.currentTime,at),f1=A.createBiquadFilter(),f2=A.createBiquadFilter(),g2=A.createGain();f1.type=f2.type='bandpass';f1.frequency.value=780;f1.Q.value=3.2;f2.frequency.value=1250;f2.Q.value=5;g2.gain.value=.6;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.15,s+.05);g.gain.setValueAtTime(.13,s+Math.max(.06,d*.7));g.gain.linearRampToValueAtTime(0,s+d+.05);f1.connect(g);f2.connect(g2).connect(g);g.connect(out);for(const[m,c]of[[.5,-9],[.5,8],[1,4],[1,-6]]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=261.63*2**(k/12)*m;o.detune.value=c+Math.random()*8-4;o.connect(f1);o.connect(f2);o.start(s);o.stop(s+d+.08)}};
export const crowd=()=>{hiss(0,1.2,.16,900,1700);hiss(.15,1.1,.1,2200,1300);[0,.09,.17,.3].forEach((t,i)=>tone(520+i*90,t,.32,.035,'triangle',900+i*120))};
// таксист бормочет: гласные через два фильтра, слов не разобрать
const VOW=[[730,1090],[570,840],[440,1020],[300,870],[530,1840],[640,1190]];
export function mumble(n=5,mad=1){if(!A||!on)return 0;let t=A.currentTime+.02;const t0=t;for(let i=0;i<n;i++){const d=.075+Math.random()*.09,[a,b]=VOW[Math.random()*VOW.length|0],p=(mad?132:108)*(1+.22*Math.random())*(i===n-1?.82:1),o=A.createOscillator(),e=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(p*1.12,t);o.frequency.exponentialRampToValueAtTime(p*.88,t+d);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(mad?.34:.2,t+.018);e.gain.setValueAtTime(mad?.34:.2,t+d*.6);e.gain.linearRampToValueAtTime(0,t+d);for(const[f,q,k]of[[a,7,1],[b,9,.7],[2500,8,.18]]){const x=A.createBiquadFilter(),g=A.createGain();x.type='bandpass';x.frequency.value=f*1.12;x.Q.value=q;g.gain.value=k;o.connect(x).connect(g).connect(e)}e.connect(out);o.start(t);o.stop(t+d+.02);if(Math.random()<.35)hiss(t-A.currentTime+d,.05,.05,2600,4200);t+=d+(Math.random()<.2?.09:.015)}return t-t0}
// сирена: мягкая, с волной вверх и вниз
export function siren(){if(!A)return()=>{};const o=A.createOscillator(),l=A.createOscillator(),lg=A.createGain(),f=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.value=520;l.frequency.value=.28;lg.gain.value=190;l.connect(lg).connect(o.frequency);f.type='lowpass';f.frequency.value=1100;g.gain.value=0;g.gain.setTargetAtTime(.075,A.currentTime,.5);o.connect(f).connect(g).connect(out);o.start();l.start();return()=>{g.gain.setTargetAtTime(0,A.currentTime,.35);o.stop(A.currentTime+2);l.stop(A.currentTime+2)}}
export const boom=()=>{hiss(0,.7,.6,700,90);tone(95,0,.45,.3,'sine',38)}, puff=()=>{hiss(0,.16,.32,1500,500);tone(220,0,.12,.09,'triangle',90)}, snowhit=()=>{hiss(0,.2,.3,3200,900);tone(880,0,.12,.07,'triangle',300)}, sizzle=()=>hiss(0,.9,.2,5200,3200), snore=i=>{hiss(0,.7,.07,i?300:520,i?520:260)}, buzzer=()=>{tone(95,0,.3,.05,'sawtooth',120)}, heavy=()=>{tone(150,0,.3,.12,'sawtooth',110);hiss(0,.3,.08,300,200)}, clink=()=>{tone(2093,0,.5,.08);tone(2794,.03,.6,.06)}, dreamy=()=>[0,2,4,7,9,12,14,16,19].forEach((q,j)=>tone(523*2**(q/12),j*.085,.9,.05)), drag=()=>hiss(0,.25,.1,260,420), zip=()=>{for(let i=0;i<9;i++)hiss(i*.035,.03,.18,1800+i*260,2200+i*300)};

export const drip=()=>{tone(900,0,.08,.09,'sine',1500);tone(1300,.07,.07,.05,'sine',900)}, splash=()=>{hiss(0,.5,.3,1500,500);hiss(.05,.35,.16,4200,2600)}, latch=()=>{tone(1800,0,.03,.14,'square');tone(700,.03,.07,.14,'triangle')}, zipper=(d=1.2)=>{for(let i=0;i<d*26;i++)hiss(i/26,.035,.13,1900+i*70,2400+i*70)}, tick=()=>tone(1250,0,.045,.09,'square'), leader=()=>{tone(1000,0,.09,.1)}, screw=()=>{for(let i=0;i<4;i++)hiss(i*.05,.035,.11,900+i*120,1400+i*120)}, sip=()=>hiss(0,.5,.12,900,2600), ice=()=>{for(let i=0;i<4;i++)tone(2400+Math.random()*1800,i*.07,.12,.05,'triangle')}, engine=(v,t=1.5)=>{if(!A)return()=>{};const n=A.createBufferSource(),b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.98+(Math.random()*2-1)*.02;d[i]=l*8}n.buffer=b;n.loop=true;const f=A.createBiquadFilter(),g=A.createGain();f.type='lowpass';f.frequency.value=420;g.gain.value=0;g.gain.setTargetAtTime(v,A.currentTime,t/3);n.connect(f).connect(g).connect(out);n.start();return()=>{g.gain.setTargetAtTime(0,A.currentTime,.4);n.stop(A.currentTime+2.5)}}, gun=k=>{hiss(0,k===2?.5:.22,k===2?.85:.6,k===2?1400:2600,k===2?120:300);tone(k===2?110:190,0,k===2?.35:.16,.4,'sine',45)}, racket=v=>{tone(420,0,.09,.22*v,'triangle',240);hiss(0,.06,.2*v,1800,900)}, bounce=()=>tone(210,0,.09,.12,'sine',120);
export const patter=()=>{const f=300+Math.random()*260;tone(f,0,.05,.05,'triangle',f*.6);hiss(0,.03,.06,1800,900)}, bill=()=>{hiss(0,.045,.1,5200,3000);hiss(.02,.03,.05,2400,1800)}, skid=()=>{hiss(0,.55,.2,2600,1100);tone(980,0,.42,.035,'sawtooth',560)}, horn=()=>{for(const t of[0,.22])for(const f of[466,587])tone(f,t,.16,.09,'square')};

export const knock=()=>{tone(190,0,.09,.3,'triangle',120);tone(520,0,.05,.12,'square',300);hiss(0,.06,.35,1500,700)};
// кошки: «мяу» голосом через бегущий фильтр и мурчание
export const meow=(k=1,v=.13)=>{if(!A||!on)return;const s=A.currentTime,d=.5/k,o=A.createOscillator(),b=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';o.frequency.setValueAtTime(430*k,s);o.frequency.linearRampToValueAtTime(690*k,s+d*.35);o.frequency.exponentialRampToValueAtTime(370*k,s+d);b.type='bandpass';b.Q.value=3.2;b.frequency.setValueAtTime(700,s);b.frequency.linearRampToValueAtTime(1900*k,s+d*.4);b.frequency.exponentialRampToValueAtTime(620,s+d);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.05);g.gain.setValueAtTime(v,s+d*.55);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(b).connect(g).connect(out);o.start(s);o.stop(s+d+.03)};
export const purr=()=>{for(let i=0;i<14;i++)hiss(i*.055,.045,.05,120,300)};

// This level uses the same audio clock and master mute as speech and effects.
export async function concertTrack(){
  unlock()
  if(!A)return null
  const res=await fetch('assets/stadium20.mp3')
  if(!res.ok)throw Error('concert track')
  const data=await res.arrayBuffer()
  return new Promise((ok,no)=>A.decodeAudioData(data,ok,no))
}
export function playConcert(buffer,period){
  if(!buffer||!A)return null
  const source=A.createBufferSource(),gain=A.createGain()
  source.buffer=buffer
  // Extend by whole bars for players who need another try. Skip the export chime.
  source.loop=true;source.loopEnd=66*period-.04;source.loopStart=source.loopEnd-32*period
  source.connect(gain).connect(out)
  const start=A.currentTime
  gain.gain.setValueAtTime(.62,start)
  source.start(start)
  let ended=false
  return {clock:()=>A.currentTime-start,stop(fade=.09){
    if(ended)return
    ended=true
    const t=A.currentTime
    gain.gain.setValueAtTime(.62,t);gain.gain.linearRampToValueAtTime(0,t+fade)
    source.stop(t+fade)
    source.onended=()=>{source.disconnect();gain.disconnect()}
  }}
}
