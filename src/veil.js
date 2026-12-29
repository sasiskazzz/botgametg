// Переходы. Быстрый: картинка мягко расплывается и тает. Долгий: экран засыпает снегом, а потом снег осыпается.
// Размытие — крошечный снимок, растянутый на экран; снег рисуется на одном холсте. Тяжёлых фильтров нет
import {X,$,calm,wait,rnd} from './core.js'; import * as snd from './sound.js';
const box=()=>$('veil'), ease='cubic-bezier(.4,0,.3,1)', an=(e,k,ms,delay=0,f=ease)=>e.animate(k,{duration:calm?1:ms,delay:calm?0:delay,easing:f,fill:'both'}).finished.catch(()=>0), cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
// снимок того, что сейчас на экране: 3D или карта
function shot(){const w=92,h=Math.round(w*X.H/X.W),c=cv(w,h),x=c.getContext('2d'),m=cv(w*3,h*3),y=m.getContext('2d'),map=$('map');x.imageSmoothingQuality=y.imageSmoothingQuality='high';const I=!map.hidden&&map.querySelector('#mi>img');try{if(I&&I.complete&&I.naturalWidth){const k=I.naturalWidth/I.clientWidth,r=I.getBoundingClientRect(),s=$('stage').getBoundingClientRect();y.fillStyle='#8f8fd0';y.fillRect(0,0,m.width,m.height);const ry=(r.top-s.top)*m.height/X.H,rx=(r.left-s.left)*m.width/X.W;y.drawImage(I,0,0,I.naturalWidth,I.naturalHeight,rx,ry,I.clientWidth*m.width/X.W,I.clientHeight*m.height/X.H)}else{X.once(0);y.drawImage($('c'),0,0,m.width,m.height)}}catch(e){}
  x.drawImage(m,0,0,w,h);for(const d of[1,2]){x.globalAlpha=.5;for(const[a,b]of[[d,0],[0,d],[-d,0],[0,-d]])x.drawImage(c,a,b)}x.globalAlpha=1;c.className='vb';return c}
let A=null,S=null;
export const busy=()=>!!(A||S);
export async function blurIn(){const b=box();b.className='on';A=shot();b.appendChild(A);await an(A,[{opacity:0,transform:'scale(1.02)'},{opacity:1,transform:'scale(1.07)'}],340)}
export async function blurOut(){const b=box(),a=A,n=shot();A=null;if(!a){n.remove();idle();return}b.insertBefore(n,a);an(n,[{opacity:1,transform:'scale(1.07)'},{opacity:0,transform:'scale(1.02)'}],620,170).then(()=>{n.remove();idle()});await an(a,[{opacity:1},{opacity:0}],400);a.remove();if(b.className==='on')b.className='on free'}
const idle=()=>{const b=box();if(!A&&!S&&!b.querySelector('.vb'))b.className=''};
// комок снега: из мягких шариков, снизу чуть сиреневый
let SP=null;const sprites=()=>SP||(SP=[0,1,2,3].map(n=>{const c=cv(128,128),x=c.getContext('2d'),L=n===3?[[64,64,46]]:Array.from({length:9},(_,i)=>{const a=i*2.4+n,r=i?rnd(14,34):0;return[64+Math.cos(a)*r,64+Math.sin(a)*r*.8,rnd(17,29)]});for(const[dy,q]of[[5,'205,214,243'],[0,'252,253,255']])for(const[a,b,r]of L){const g=x.createRadialGradient(a,b+dy,r*.35,a,b+dy,r);g.addColorStop(0,`rgba(${q},1)`);g.addColorStop(1,`rgba(${q},0)`);x.fillStyle=g;x.fillRect(a-r,b+dy-r,r*2,r*2)}return c}));
const wv=(x,s)=>Math.sin(x*.011+s)*.5+Math.sin(x*.027+s*2.3)*.3+Math.sin(x*.063+s*4.1)*.2, SAY=['Снега намело','Откапываем следующую сцену','Ещё пара лопат','Почти раскопали'];
const make=()=>{const b=box();b.className='on snow';const W=X.W,H=X.H,c=cv(W,H),g=cv(W,H),t=document.createElement('p');c.className='vs';b.append(c,t);S={c,x:c.getContext('2d'),g,y:g.getContext('2d'),t,W,H,s:rnd(0,60),ph:'in',t0:performance.now(),n:0,F:Array.from({length:90},()=>({x:rnd(0,W),y:rnd(-H,H),v:rnd(260,620),r:rnd(5,17),k:rnd(-1,1)*50})),C:[]};S.done=new Promise(ok=>S.full=ok);return S};
const band=(q,f,col,edge)=>{const{x,W,H}=q;x.beginPath();x.moveTo(0,H+2);for(let a=0;a<=W+8;a+=8)x.lineTo(a,f(a));x.lineTo(W+8,H+2);x.closePath();x.fillStyle=col;x.fill();if(edge){x.beginPath();for(let a=0;a<=W+8;a+=8)a?x.lineTo(a,f(a)+2):x.moveTo(a,f(a)+2);x.strokeStyle=edge;x.lineWidth=5;x.stroke()}};
// пушистая кромка: комки вдоль гребня
const crest=(q,f,k=0)=>{const P=sprites();for(let a=-6,i=0;a<q.W+20;a+=17,i++){const r=13+5*Math.sin(i*2.3+q.s);q.x.drawImage(P[i%3],a-r,f(a)-r*.78+k,r*2,r*2)}};
const solid=q=>{const g=q.x.createLinearGradient(0,0,0,q.H);g.addColorStop(0,'#fbfcff');g.addColorStop(.55,'#f1f4fe');g.addColorStop(1,'#e3e9fa');return g};
function draw(q,now){const{x,W,H,s}=q,P=sprites(),dt=Math.min(.05,(now-(q.l||now))/1000);q.l=now;const k=(now-q.t0)/(q.ph==='in'?(q.fast?620:980):1050);
  if(q.ph==='hold'){if(q.still)return;q.still=1;x.fillStyle=solid(q);x.fillRect(0,0,W,H);for(let i=0;i<5;i++)band(q,a=>H*(.16+.2*i)+wv(a+i*170,s+i)*26,`rgba(214,222,246,${.2+.03*i})`,'rgba(255,255,255,.9)');return}
  x.clearRect(0,0,W,H);
  if(q.ph==='in'){const e=Math.min(1,k),n=Math.floor(e*e*95);while(q.n<n){q.n++;const r=rnd(26,62)+e*66;q.y.globalAlpha=.94;q.y.drawImage(P[q.n%3],rnd(-r*.5,W-r*.5),rnd(-r*.5,H*.9),r,r)}x.drawImage(q.g,0,0);const up=e*e*(3-2*e),y0=H*1.06-(H*1.06+58)*up;
    for(const f of q.F){f.y+=f.v*dt;f.x+=f.k*dt;if(f.y>H+20){f.y=-20;f.x=rnd(0,W)}x.drawImage(P[3],f.x-f.r,f.y-f.r,f.r*2,f.r*2)}const f1=a=>y0-26+wv(a+90,s+3)*34,f2=a=>y0+wv(a,s)*30;band(q,f1,'#dde4f9');x.globalAlpha=.75;crest(q,f1);x.globalAlpha=1;band(q,f2,solid(q));crest(q,f2);if(k>=1){q.ph='hold';q.full()}}
  else{const f=(a,d)=>{const u=Math.max(0,k*1.45-(.15+.12*wv(a*.75,s+5))-d);return -30+(H+120)*u*u*1.05+(u>0?wv(a*2.1,s)*17*Math.min(1,u*5):0)};
    band(q,a=>f(a,-.05),'rgba(221,228,249,.9)');band(q,a=>f(a,0),solid(q));crest(q,a=>f(a,0));
    if(k<.8)for(let i=0;i<5;i++){const a=rnd(0,W);q.C.push({x:a,y:f(a,0)+rnd(-8,14),vx:rnd(30,190),vy:rnd(-120,60),r:rnd(3,15),l:0,L:rnd(.4,.9)})}for(const p of q.C){p.l+=dt;p.vy+=620*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;const o=1-p.l/p.L;if(o>0){x.globalAlpha=Math.min(1,o*1.8);x.drawImage(P[p.r>9?1:3],p.x-p.r,p.y-p.r,p.r*2,p.r*2)}}x.globalAlpha=1;if(k>.66&&!q.op){q.op=1;box().className='on free';q.open()}if(k>=1.2){kill(q)}}}
const kill=q=>{q.off=1;q.c.remove();q.t.remove();if(q.b)q.b.remove();if(S===q)S=null;idle()}, run=q=>{const f=n=>{if(q.off)return;draw(q,n);requestAnimationFrame(f)};requestAnimationFrame(f)};
// засыпает; resolve — когда экран закрыт целиком
export function snowIn(fast){if(S&&S.ph!=='out')return S.done;if(S)kill(S);const b=shot(),q=make();q.b=b;q.fast=fast;box().insertBefore(b,q.c);an(b,[{opacity:0},{opacity:1}],420);snd.land();if(calm){q.t0=-9e9}run(q);let i=Math.random()*SAY.length|0;const say=()=>{if(q.off||q.ph==='out')return;q.t.textContent=SAY[i++%SAY.length];q.t.className='';void q.t.offsetWidth;q.t.className='on';setTimeout(say,2600)};setTimeout(say,1500);return q.done}
// сразу полный экран снега: для первой загрузки
export function snowFull(){const q=make();q.ph='hold';q.full();draw(q,performance.now());run(q)}
export async function snowOut(){const q=S;if(!q)return;await q.done;if(q.b)q.b.remove();q.t.className='';q.ph='out';q.t0=performance.now();q.l=0;snd.paper();if(calm)return kill(q);await new Promise(ok=>{q.open=ok;setTimeout(ok,1600)})}
export const snowing=()=>!!S&&S.ph!=='out';
export const note=t=>{if(S)S.t.textContent=t};
// шлепок снега по стеклу для меню: рыхлая лепёшка с брызгами
export function splash(z=300){const c=cv(z,z),x=c.getContext('2d'),P=sprites(),h=z/2,put=(a,d,r,o=1)=>{x.globalAlpha=o;x.drawImage(P[Math.random()*3|0],h+Math.cos(a)*d-r,h+Math.sin(a)*d-r,r*2,r*2)};for(let i=0;i<13;i++){const a=i*.483*1.02+rnd(-.2,.2),l=rnd(.34,.47)*z;for(let k=.4;k<1;k+=.13)put(a,l*k,z*.062*(1.25-k),.95)}for(let i=0;i<30;i++)put(i*2.4,z*.27*Math.sqrt(i/30),rnd(.085,.13)*z);for(let i=0;i<16;i++)put(rnd(0,6.28),rnd(.3,.47)*z,rnd(.012,.032)*z);x.globalAlpha=1;x.globalCompositeOperation='source-atop';const g=x.createRadialGradient(h*.8,h*.7,z*.05,h,h*1.1,z*.48);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.55,'rgba(238,242,255,.25)');g.addColorStop(1,'rgba(168,182,228,.5)');x.fillStyle=g;x.fillRect(0,0,z,z);return c}
