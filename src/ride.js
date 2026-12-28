// «Байк до Карона»: торг с таксистом, потом гонка. Три полосы, прыжок и пригнуться
import {X,$,wait,view,burst,confetti,cl,mix,sm,rnd,V,cam,GOLD,WHITE,PINK,TEAL,calm} from './core.js'; import * as snd from './sound.js'; import {load,TUK,CART,DOG,WORK,FLAG,GIFT,LAMP} from './street.js';
let ui,S,R=null; export const init=u=>ui=u; export {load};
const WORD={10:'тен',14:'фортин',15:'фифтин',16:'сикстин',17:'севентин',18:'эйтин',19:'найнтин',20:'твенти',21:'твенти уан',22:'твенти ту',23:'твенти сри',25:'твенти файв'}, up=s=>s[0].toUpperCase()+s.slice(1);

/* ───── торг ───── */
let D=null;
function line(t){return new Promise(ok=>{const p=$('dt'),t0=performance.now();let ls=0;clearInterval(D.ty);D.cat.talk=1;p.textContent='';const end=()=>{clearInterval(D.ty);p.textContent=t;D.cat.talk=0;$('deal').onpointerdown=null;ok()};D.ty=setInterval(()=>{const i=Math.floor((performance.now()-t0)/24);if(i>t.length)return end();p.textContent=t.slice(0,i);if(i>=ls+3&&t[i]!==' '){ls=i;snd.talk(i-4)}},26);$('deal').onpointerdown=end})}
const pick=list=>new Promise(ok=>{const b=$('db');b.className=list.length===4?'four':'';b.innerHTML=list.map((q,i)=>`<button type="button" class="${q.k||''}" data-i="${i}"><b>${q.t}</b>${q.s?`<small>${q.s}</small>`:''}</button>`).join('');b.onclick=e=>{const q=e.target.closest('button');if(!q)return;b.onclick=null;b.innerHTML='';snd.tap();ui.buzz('light');ok(list[+q.dataset.i])}});
const price=(p,was)=>{$('dp').innerHTML=p?`<b>${p} бат</b>${was?`<s>${was}</s>`:''}`:'';if(p){$('dp').classList.remove('pop');void $('dp').offsetWidth;$('dp').classList.add('pop')}}, nerve=n=>{$('dv').hidden=n<0;$('dv').querySelector('i').style.width=n*25+'%';$('dv').className=n<2?'low':''};
function rage(k=1){D.cat.angry=true;D.rage=1.1*k;snd.no();ui.buzz('medium');D.puff=.9*k}
export async function deal(){S=await load();view('deal');X.cover=false;const me=D={cat:S.cat,rage:0,puff:0,ty:0},ok=()=>D===me;S.cat.angry=false;X.game={frame:dealFrame};X.go=true;$('deal').hidden=false;price(0);nerve(-1);const say=async t=>{await line(t);return ok()};
  if(!await say('Хэллоу, май фрэнд! Мерри Кристмас, Хэппи Нью Йер! Вэр ю гоу?'))return;await pick([{t:'Карон бич, плиз!',k:'pri'}]);if(!ok())return;
  if(!await say('О, Карон! Вэри гуд бич, файв минэтс. Ван персон, тен бат!'))return;price(10);
  const how=await pick([{t:'Еду одна',s:'10 бат',k:'sec2'},{t:'Едем вдвоём',s:'монеты считаются за двоих',k:'pri'}]);if(!ok())return;
  if(how.t==='Еду одна'){X.he.sad=true;if(!await say('Окей-окей! Ван персон, тен бат. Хелмет, плиз, и гоу-гоу!'))return;await wait(500);if(!ok())return;X.he.sad=false;return{two:false,price:10}}
  rage(1.6);if(!await say('Ту персон?! Ноу-ноу-ноу! Байк смол, белка биг!'))return;await wait(500);if(!ok())return;let p=25,low=19,n=4,left=0;price(p,10);nerve(n);if(!await say('Ту персон... твенти файв бат! Файнал прайс, май фрэнд!'))return;
  for(let i=0;;i++){const list=[];if(n>0){for(const q of[15,20])if(q<p)list.push({t:`Мэйби ${WORD[q]}?`,s:q+' бат',v:q});if(p>17&&p-20!==1&&p>18&&!list.some(q=>q.v===18)&&p<21)list.push({t:'Мэйби эйтин?',s:'18 бат',v:18});if(left<2)list.push({t:'Ту мач! Уходим',s:'сделать вид',v:-1})}list.push({t:'Окей, дил!',s:p+' бат',v:p,k:'pri'});
    const a=await pick(list);if(!ok())return;
    if(a.v===p)break;
    if(a.v===-1){left++;D.away=1.6;if(left===1){X.she.happy=.6;if(!await say('Стоп-стоп-стоп! Май фрэнд, кам бэк! Фор ю спешл прайс!'))return;low=15;const o=p;p=Math.max(15,p-5);price(p,o);if(!await say(`${up(WORD[p]||''+p)} бат! Онли тудэй, Нью Йер дискаунт!`))return}else{n=1;nerve(n);if(!await say('Хе-хе. Ю но гоу. Ай си ю!'))return}continue}
    n--;nerve(n);if(a.v>=low){p=a.v;price(p,25);break}
    rage(.8);const o=p;p=Math.max(low,Math.round((p+a.v)/2)+(i?0:1));if(!WORD[p])p--;low=Math.max(15,low-2);price(p,o);if(!await say([`${up(WORD[a.v])}?! Ноу-ноу! Май фэмили, фо чилдрен, ван кэт! ${up(WORD[p]||''+p)}!`,`Ай-яй-яй! Петрол экспенсив! Окей... ${WORD[p]||p}!`,`Ю килинг ми, май фрэнд! ${up(WORD[p]||''+p)}, ласт прайс!`,`Ноу мор! ${up(WORD[p]||''+p)} энд гоу!`][Math.min(i,3)]))return}
  D.cat.angry=false;D.rage=0;X.she.happy=X.he.happy=1.4;snd.win();ui.buzz('success');burst(.4,2.2,1.5,30,{c:GOLD,s:2.2,up:2.4,g:4});if(!await say(p<=16?'Окей, дил! Ю а вэри стронг бизнес леди. Гоу-гоу-гоу!':'Дил! Гуд прайс фор ми, гуд прайс фор ю. Гоу-гоу-гоу!'))return;await wait(350);return ok()?{two:true,price:p}:undefined}
function dealFrame(dt,t){S.look(dt,t);const c=S.cat;D.rage=Math.max(0,D.rage-dt);if(!D.rage&&c.angry&&!c.talk)c.angry=false;D.puff=Math.max(0,D.puff-dt);if(D.puff&&Math.random()<dt*34){const s=Math.random()<.5?-1:1;c.HD.getWorldPosition(q0);burst(q0.x+s*.42,q0.y+.45,q0.z,1,{c:WHITE,s:.9,vx:s*1.1,up:1.6,g:-.6,L:.9,r:1.5})}
  const k=D.rage>0?1:0;c.look(.05+k*.06*Math.sin(t*31),.18*Math.sin(t*.9)+k*.3*Math.sin(t*24),k?.1*Math.sin(t*27):.05*Math.sin(t*2.1));c.uArm.value.set(k*(-.5+.35*Math.sin(t*26)),0,k);c.root.position.y=.55+(k?.05*Math.abs(Math.sin(t*22)):.012*Math.sin(t*3));S.lean.rotation.z=k*.03*Math.sin(t*30);c.face(c.blink<0,c.talk?Math.sin(t*19)>-.1:!c.angry);
  if(D.away>0){D.away-=dt;const w=Math.sin(cl(1-D.away/1.6)*Math.PI);X.she.bx=-1.18-w*1.1;X.he.bx=-.36-w*1.1;X.she.root.position.x=X.she.bx;X.he.root.position.x=X.he.bx}}
const q0=V(0,0,0);

/* ───── гонка ───── */
const LX=[-1.72,0,1.72], LEN=760, BLOCK={[TUK]:1.9,[CART]:.9,[DOG]:.7,[WORK]:.45,[FLAG]:.35};
export async function race(o){S=await load();view('road');X.cover=false;R={...o,l:1,x:0,y:0,vy:0,duck:0,dk:0,v:0,lives:3,coins:0,safe:0,t:0,next:46,row:0,ob:[],co:[],shown:0,end:0,lean:0,shk:0,last:1,combo:0,taught:{}};if(!o.two)S.r2.root.visible=false;S.r1.root.position.z=-.62;hud();X.game={tick,frame,R:()=>R};X.go=true;snd.motor(.2);ui.big('Гоу-гоу!');return new Promise(r=>R.done=r)}
const hud=()=>{$('lv').innerHTML=[0,1,2].map(i=>`<i class="${i<R.lives?'':'off'}"></i>`).join('');$('cn').textContent=R.coins};
const coins=(l,z,n,arc)=>{for(let i=0;i<n;i++)R.co.push({x:LX[l],z:z+i*1.55,y:.75+(arc?1.25*Math.sin(Math.PI*(i+.5)/n):0)})};
const add=(k,l,z)=>{const o=S.take(k);o.position.set(LX[l],0,-90);if(k===TUK)o.scale.setScalar(.82);if(k===CART){o.scale.setScalar(.8);o.rotation.y=rnd(-.15,.15)}if(k===DOG){o.scale.setScalar(1.05);o.rotation.y=rnd(-.4,.4)}if(k===WORK)o.scale.setScalar(.85);if(k===FLAG)o.scale.set(.66,.82,1);if(k===GIFT)o.position.y=.75;R.ob.push({o,k,l,z,y:o.position.y})};
const JUMP=()=>Math.random()<.45?DOG:WORK, WALL=()=>Math.random()<.6?TUK:CART;
function row(z){const n=R.row++,free=n<5?[1,1,0,2,1][n]:cl(R.last+[-1,1,1,-1,0][Math.random()*5|0],0,2),oth=[0,1,2].filter(l=>l!==free);
  if(n===0){add(WALL(),1,z);coins(0,z-3,5);coins(2,z-3,5);R.last=0;return}
  if(n===2){for(const l of[0,1,2])add(l===1?DOG:WORK,l,z);for(const l of[0,1,2])coins(l,z-2.6,4,1);return}
  if(n===4){for(const l of[0,1,2])add(FLAG,l,z);coins(R.last,z-2,4);return}
  const r=Math.random();if(r<.36){oth.forEach(l=>add(WALL(),l,z));coins(free,z-3.4,6)}else if(r<.6){add(WALL(),oth[0],z);add(JUMP(),oth[1],z);coins(free,z-1,3);coins(oth[1],z-2.6,4,1)}else if(r<.76){for(const l of[0,1,2])add(JUMP(),l,z);coins(free,z-2.6,4,1)}else if(r<.9){for(const l of[0,1,2])add(l===oth[0]?WALL():FLAG,l,z);coins(free,z-2,4)}else{add(WALL(),free===1?0:1,z);coins(free,z-4,7)}
  if(n>5&&n%5===0)add(GIFT,oth[0],z+R.v*.5);R.last=free}
export function move(k){if(!R||R.end||!X.go)return;if(k==='l'||k==='r'){const n=cl(R.l+(k==='l'?-1:1),0,2);if(n!==R.l){R.l=n;snd.whoosh();ui.buzz('light')}}else if(k==='u'){if(R.y<.02){R.vy=7.9;R.duck=0;snd.flap();ui.buzz('light')}else R.want=.18}else if(k==='d'){R.duck=.8;if(R.y>.02)R.vy=-13;snd.whoosh();ui.buzz('light')}R.taught[k]=1;if(k==='r')R.taught.l=1}
const HINT=[['l','Свайп влево или вправо: объезжай'],['u','Свайп вверх: прыжок'],['d','Свайп вниз: пригнись']];
function tick(dt){const r=R;if(!r)return;r.t+=dt;r.safe=Math.max(0,r.safe-dt);if(r.want>0){r.want-=dt;if(r.y<.02){r.want=0;r.vy=7.9;r.duck=0;snd.flap()}}
  const goal=r.end?Math.max(0,7*(1-r.end/1.6)):r.safe>1?6:Math.min(15.5,9.5+S.dist/LEN*7.5);r.v+=(goal-r.v)*Math.min(1,dt*(r.end?3:1.7));const dz=r.v*dt;S.move(dz);
  r.x+=(LX[r.l]-r.x)*Math.min(1,dt*13);r.vy-=22*dt;r.y+=r.vy*dt;if(r.y<=0){if(r.vy<-5){snd.thud();r.sq=.16}r.y=0;r.vy=0}r.duck=Math.max(0,r.duck-dt);
  if(r.end){r.end+=dt;return}
  while(r.next<S.dist+88&&r.next<LEN-26){row(r.next);r.next+=Math.max(13.5,Math.min(15.5,9.5+r.next/LEN*7.5)*(r.row<6?1.75:1.12))}
  if(!r.arch&&S.dist>LEN-88){r.arch=S.take(FLAG);r.arch.scale.set(2.45,1.75,1.6)}
  for(const c of r.co)if(!c.g){const z=S.dist-c.z;if(Math.abs(z+.2)<.95&&Math.abs(c.x-r.x)<1&&Math.abs(c.y-(r.y+.9))<1.15){c.g=1;r.coins+=o2();r.combo++;snd.coin(r.combo%8);burst(c.x,c.y+.3,.4,4,{c:GOLD,s:1.6,up:2,r:.8,vz:2});hud()}else if(z>1.4&&!c.m){c.m=1;r.combo=0}}
  for(const q of r.ob){if(q.hit)continue;const z=S.dist-q.z;if(Math.abs(z)>2.4||Math.abs(LX[q.l]-r.x)>1.02)continue;if(q.k===GIFT){if(Math.abs(z)<1.1){q.hit=1;q.got=1;r.coins+=10*o2();snd.win();ui.buzz('success');ui.big('Подарок! +'+10*o2()*UNIT);burst(r.x,1.4,.2,26,{c:PINK,s:2.4,up:3});burst(r.x,1.4,.2,14,{c:GOLD,s:2.4,up:3});hud()}continue}
    if(Math.abs(z)>BLOCK[q.k])continue;if((q.k===DOG||q.k===WORK)&&r.y>.5)continue;if(q.k===FLAG&&(r.duck>0||r.dk>.55))continue;q.hit=1;if(r.safe>0)continue;crash(q)}
  if(S.dist>=LEN){r.end=.01;finish()}}
const o2=()=>R.two?2:1; export const UNIT=2;
function crash(q){const r=R;r.lives=Math.max(0,r.lives-1);r.safe=2;r.v*=.35;r.shk=1;r.combo=0;S.cat.angry=true;r.mad=1.5;q.fly=1;snd.bump();ui.buzz('heavy');burst(LX[q.l],1,-.6,18,{c:WHITE,s:2.6,up:2.6});ui.big(['О май гад!','Аккуратно, май фрэнд!','Ай-яй-яй!'][2-Math.max(0,r.lives)]||'О май гад!');if(r.lives<=0){r.safe=3.2;setTimeout(()=>{if(R===r&&!r.end){r.lives=3;hud();ui.big('Окей-окей, едем дальше!')}},1100)}hud()}
async function finish(){const r=R;ui.big('Карон бич!');snd.motor(0);snd.cheer();ui.buzz('success');for(let i=0;i<6;i++)setTimeout(()=>{if(R===r){const x=rnd(-2.4,2.4),y=rnd(3.4,5.4);burst(x,y,-3,30,{c:[GOLD,PINK,TEAL,WHITE][i%4],s:3.4,up:.6,g:2.2,L:1.7,r:1.1});snd.pop()}},260*i);await wait(2300);if(R===r)r.done({coins:r.coins*UNIT})}
function frame(dt,t){const r=R;if(!r)return;S.look(dt,t);r.mad=Math.max(0,(r.mad||0)-dt);r.sq=Math.max(0,(r.sq||0)-dt);r.shk=Math.max(0,r.shk-dt*2.2);if(!r.mad)S.cat.angry=false;r.dk=mix(r.dk,r.duck>0?1:0,Math.min(1,dt*16));const dx=LX[r.l]-r.x;r.lean=mix(r.lean,dx,Math.min(1,dt*14));
  S.bike.position.set(r.x,r.y+.015*Math.sin(t*41),0);S.bike.rotation.set(0,Math.PI-r.lean*.2,0);S.lean.rotation.set(r.y>.02?cl(-r.vy*.035,-.24,.24)*-1:0,0,r.lean*.24);S.lean.scale.set(1+.1*r.dk,1-.42*r.dk-(r.sq?.12*Math.sin(r.sq/.16*Math.PI):0),1);S.sh.position.set(r.x,.03,.35);S.sh.material.opacity=1;S.sh.scale.set(1.6*(1-r.y*.2),3.4*(1-r.y*.2),1);S.bike.visible=!(r.safe>0&&!r.end&&Math.sin(t*34)>.45);
  const w=r.v/14;[S.cat,S.r1,S.r2].forEach((q,i)=>{const s=Math.sin(t*9+i);q.look(-.06-.05*w+.03*s,-r.lean*.28+(i&&r.t%7>5.6&&!calm?(i===1?2.5:-2.5)*sm(5.6,6,r.t%7)*sm(7,6.6,r.t%7):0),r.lean*.1+.03*s);q.uTail.value.set(.12*Math.sin(t*7+i)-r.lean*.2,-.08*w);q.face(q.blink<0,i?r.y>.3||r.combo>5||Math.sin(t*.8+i)>.2:q.angry||r.v>13)});
  let n=0;const m=S.m4||(S.m4=S.coins.matrix.clone());r.co=r.co.filter(c=>!c.g&&S.dist-c.z<7);for(const c of r.co){if(n>=90)break;const z=S.dist-c.z;if(z<-86)continue;const an=t*3.4+c.z*.35,cs=Math.cos(an),sn=Math.sin(an);m.set(cs,0,sn,c.x,0,1,0,c.y,-sn,0,cs,z,0,0,0,1);S.coins.setMatrixAt(n++,m)}S.coins.count=n;S.coins.instanceMatrix.needsUpdate=true;
  r.ob=r.ob.filter(q=>{const z=S.dist-q.z;if(z>8||q.got){S.give(q.o);return false}q.o.position.z=z;if(q.k===GIFT){q.o.rotation.y=t*2;q.o.position.y=.85+.12*Math.sin(t*4)}if(q.fly){q.fly+=dt;q.o.position.y=Math.max(0,3.2*(q.fly-1)-5*(q.fly-1)**2);q.o.position.x=LX[q.l]+(q.l>1?1:-1)*(q.fly-1)*4.5;q.o.rotation.y+=dt*3}return true});if(r.arch)r.arch.position.set(0,0,S.dist-LEN);
  if(r.v>8&&!r.end&&Math.random()<dt*9)burst(r.x+rnd(-.2,.2),.1,1.1,1,{c:[.85,.75,.8],s:.4,up:.8,g:1,vz:4,r:.8,L:.6});
  const s=calm?0:r.shk*r.shk*.16;X.cx=mix(X.cx||0,r.x*.64,Math.min(1,dt*7));cam.position.set(X.cx+s*Math.sin(t*61),4.2+r.y*.2+s*Math.sin(t*53),6.6);cam.rotation.z=calm?0:-r.lean*.012;const f=54+w*w*5;if(Math.abs(cam.fov-f)>.05){cam.fov=f;cam.updateProjectionMatrix()}snd.motor(r.end?0:.35+w*.65);
  $('pg').style.width=cl(S.dist/LEN)*100+'%';const nx=r.ob.find(q=>!q.hit&&q.k!==GIFT&&q.z>S.dist);let h='';if(r.row<8&&nx){const k=nx.k===TUK||nx.k===CART?0:nx.k===FLAG?2:1;if(!r.taught[HINT[k][0]]&&nx.z-S.dist<21)h=HINT[k][1]}if(h!==r.shown){r.shown=h;ui.hint(h)}}
export function stop(){if(D){clearInterval(D.ty);D.cat.angry=false;D.cat.talk=0;D=null}$('deal').hidden=true;if(R){for(const q of R.ob)S.give(q.o);if(R.arch)S.give(R.arch);R=null}snd.motor(0);X.game=null;X.go=false;X.cx=0;if(S)S.bike.visible=false}
export {R};
