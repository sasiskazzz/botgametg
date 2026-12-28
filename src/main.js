// «Волна»: первая игра календаря. Сцены: берег (разговор) → волна (игра) → берег (купон)
import * as T from 'three'; import {cl,mix,sm,V,time,rnd,makeSquirrel,backdrop,Wave,Balls} from './world.js'; import * as snd from './sound.js';
const $=i=>document.getElementById(i), NEED=5, KEY='volna-test-1', G={scene:'load',caught:0,hearts:0};
let TG=null; const tg=()=>window.Telegram&&window.Telegram.WebApp;
window.onTg=()=>{TG=tg(); if(!TG)return; TG.ready(); TG.expand(); const v=k=>TG.isVersionAtLeast&&TG.isVersionAtLeast(k); if(v('7.7'))TG.disableVerticalSwipes(); if(v('6.1'))TG.setHeaderColor('#7f86ee')}; if(tg())onTg();
const buzz=k=>{if(TG&&TG.isVersionAtLeast&&TG.isVersionAtLeast('6.1')){k==='success'?TG.HapticFeedback.notificationOccurred(k):TG.HapticFeedback.impactOccurred(k)}};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches, bar=k=>$('bar').style.width=k*100+'%';
const stage=$('stage'),cv=$('c'); let W=0,H=0,ren,cam=new T.PerspectiveCamera(36,1,.1,100);
const TIER=[[2.5,16,8],[2,13,7],[1.7,10,6],[1.4,8,5],[1.15,6,4],[1,4,3]]; let tier=0;
const scene=new T.Scene(), sea=new T.Group(), shore=new T.Group(); scene.add(sea,shore);
let bgA,bgB,she,he,board,ride,wave,foam,fx,ticket,sheShadow,heShadow,ready=false;

/* ───── загрузка ───── */
async function load(){
  try{ren=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){$('load').innerHTML='<p>Здесь не работает 3D.<br>Обнови Telegram или открой на другом телефоне.</p>';return}
  ren.toneMapping=T.NeutralToneMapping; ren.toneMappingExposure=1.05; resize();
  let done=0; const step=p=>p.then(r=>{bar(.08+.8*(++done/6));return r}), get=(u,k)=>step(fetch('assets/'+u).then(r=>{if(!r.ok)throw new Error(u);return r[k]()})), im=(u,srgb)=>step(new Promise((ok,no)=>new T.TextureLoader().load('assets/'+u,t=>{t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=!!srgb;t.minFilter=srgb?T.LinearMipmapLinearFilter:T.LinearFilter;ok(t)},0,no)));
  const [meta,bin,a,b,bt]=await Promise.all([get('belki.json?v=1','json'),get('belki.bin?v=1','arrayBuffer'),im('bg-a.webp?v=1'),im('bg-b.webp?v=1'),im('board.webp?v=1',1),step(Promise.all(['800 20px Nunito','900 20px Nunito'].map(f=>document.fonts.load(f,'Волна 5'))).catch(()=>0))]);
  const env=envMap(); lights(); bgA=backdrop(a); bgB=backdrop(b); scene.add(bgA,bgB);
  bgA.material.uniforms.pal.value=[new T.Vector4(.39,.745,.055,0),new T.Vector4(.525,.74,.075,0),new T.Vector4(.8,.86,.09,0)]; bgB.material.uniforms.pal.value=[new T.Vector4(.1,.98,.13,0),new T.Vector4(),new T.Vector4()];
  she=makeSquirrel(meta[0],bin,env,TIER[0][1]); he=makeSquirrel(meta[1],bin,env,TIER[0][2]); he.face(true,false);
  ticket=makeTicket(); ticket.position.set(0,.74,.64); ticket.rotation.set(-.1,0,-.04); he.root.add(ticket);
  wave=new Wave(); sea.add(wave.mesh); foam=new Balls(440); sea.add(foam.mesh); seedFoam(); fx=new Balls(260); scene.add(fx.mesh); fx.p=[];
  ride=new T.Group(); board=makeBoard(bt,env); ride.add(board); makeItems(env);
  const sg=new T.PlaneGeometry(1,1),sh=()=>{const m=new T.Mesh(sg,new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float d=1.-length(u);gl_FragColor=vec4(.42,.16,.3,.5*smoothstep(0.,.8,d));}'}));m.rotation.x=-Math.PI/2;return m}; sheShadow=sh(); heShadow=sh(); scene.add(sheShadow,heShadow);
  bar(.94); toShore(false); ren.compile(scene,cam); sea.visible=true; ren.compile(scene,cam); sea.visible=false; ready=true; bar(1); requestAnimationFrame(loop);
  setTimeout(()=>{$('load').style.opacity=0; setTimeout(()=>$('load').remove(),460); intro()},150)}
function lights(){scene.add(new T.HemisphereLight('#cbbcff','#ff9f88',1.35)); const k=(c,i,...p)=>{const l=new T.DirectionalLight(c,i);l.position.set(...p);scene.add(l)}; k('#ffe2b0',2.7,-7,12,11); k('#ff9fd0',1.5,9,6,-9); k('#ffd9d0',.8,4,3,14)}
function envMap(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);[[0,'#8ea2ff'],[.3,'#d9a8f5'],[.48,'#ffd9a8'],[.52,'#6fd0d8'],[1,'#7a5fc0']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,256,128);const h=x.createRadialGradient(165,35,2,165,35,35);h.addColorStop(0,'#fffff0');h.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=h;x.fillRect(0,0,256,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;const p=new T.PMREMGenerator(ren),e=p.fromEquirectangular(t).texture;p.dispose();return e}
function heartShape(k){const h=new T.Shape();h.moveTo(0,-1*k);h.bezierCurveTo(-1.75*k,.1*k,-1*k,1.25*k,0,.45*k);h.bezierCurveTo(1*k,1.25*k,1.75*k,.1*k,0,-1*k);return h}
function makeTicket(){const c=document.createElement('canvas');c.width=550;c.height=330;const x=c.getContext('2d');x.scale(.5,.5);x.fillStyle='#fff7e6';x.fillRect(0,0,1100,660);x.strokeStyle='#ff5a6c';x.lineWidth=12;x.strokeRect(34,34,1032,592);x.lineWidth=8;x.setLineDash([22,20]);x.beginPath();x.moveTo(800,50);x.lineTo(800,610);x.stroke();const k=150,cx=415,cy=395;x.beginPath();x.moveTo(cx,cy+k);x.bezierCurveTo(cx-k*1.9,cy-k*.15,cx-k*.95,cy-k*1.35,cx,cy-k*.45);x.bezierCurveTo(cx+k*.95,cy-k*1.35,cx+k*1.9,cy-k*.15,cx,cy+k);x.fillStyle='#ff3f58';x.fill();x.fillStyle='#c22440';x.font='900 128px Nunito';x.textAlign='center';x.fillText('КУПОН',415,190);x.translate(935,330);x.rotate(Math.PI/2);x.font='900 92px Nunito';x.fillText('ДЛЯ НАС',0,30);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshBasicMaterial({map:t,toneMapped:false,side:T.DoubleSide}),o=new T.Mesh(new T.BoxGeometry(.8,.48,.03),[0,0,0,0,m,m].map(q=>q||new T.MeshBasicMaterial({color:'#f3dcc0',toneMapped:false})));return o}
function makeBoard(tex,env){const nx=40,ns=16,v=[],uv=[],id=[];for(let i=0;i<=nx;i++){const u=-1+2*i/nx,X=u*1.97,w=.47*Math.sqrt(Math.max(0,1-Math.abs(u)**2.6))+.012,rk=.05*u*u+(u>0?.2*u*u*u*u:0);for(let j=0;j<ns;j++){const a=j/ns*2*Math.PI,cz=Math.cos(a),sy=Math.sin(a),zz=Math.sign(cz)*Math.abs(cz)**.45*w;v.push(X,rk+Math.sign(sy)*Math.abs(sy)**.7*.07*Math.min(1,w*5),zz);uv.push((X+2)/4,sy>=-.05?1-(zz+.6)/1.2:.99)}}for(let i=0;i<nx;i++)for(let j=0;j<ns;j++){const a=i*ns+j,b=i*ns+(j+1)%ns;id.push(a,a+ns,b,b,a+ns,b+ns)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,roughness:.22,envMap:env,envMapIntensity:.7,side:T.DoubleSide}));o.frustumCulled=false;return o}

/* ───── предметы на волне ───── */
const items=[]; let heartG,heartM,buoyT;
function makeItems(env){heartG=new T.ExtrudeGeometry(heartShape(.15),{depth:.06,bevelEnabled:true,bevelSize:.045,bevelThickness:.05,bevelSegments:5,curveSegments:10});heartG.translate(0,0,-.03);heartM=new T.MeshStandardMaterial({color:'#ff3f62',roughness:.2,envMap:env,emissive:'#ff2a50',emissiveIntensity:.25});
  buoyT=new T.Group();const m=(c,r=.35)=>new T.MeshStandardMaterial({color:c,roughness:r,envMap:env}),ad=(g,c,y)=>{const o=new T.Mesh(g,m(c));o.position.y=y;buoyT.add(o)};const pr=[[0,-.2],[.26,-.16],[.33,0],[.27,.16],[.12,.2],[.1,.55],[0,.58]].map(q=>new T.Vector2(...q));ad(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(22),22),'#ff7a2e',0);ad(new T.TorusGeometry(.3,.05,10,26).rotateX(Math.PI/2),'#fff6ea',.03);ad(new T.CylinderGeometry(.115,.13,.1,18),'#fff6ea',.36);ad(new T.SphereGeometry(.075,14,10),'#ffd23f',.62)}
const put=(k,o)=>{const m=k==='heart'?new T.Mesh(heartG,heartM):buoyT.clone();sea.add(m);items.push({k,m,on:true,ph:Math.random()*6,...o})};
const clearItems=()=>{for(const i of items)sea.remove(i.m);items.length=0};

/* ───── пена и частицы ───── */
const FOAM=[];
function seedFoam(){for(let i=0;i<440;i++){const k=true;FOAM.push({x:Math.random()*12.4,t:rnd(.335,.475),r:rnd(.05,.1)+.13*Math.random()**3,j:[rnd(-.05,.05),rnd(-.03,.1),rnd(-.08,.12)],ph:Math.random()*6,k})}}
const pq=V(),pn=V();
function drawFoam(){FOAM.forEach((f,i)=>{let x=((f.x-G.sc*(f.k?.8:1))%12.4+12.4)%12.4-6.2;wave.at(x,f.t,pq);const e=f.k?mix(.5,1.15,sm(2.6,-3.4,x))*(1+.6*wave.sa*Math.exp(-(((x-wave.sx)/.9)**2))):.8*sm(3.5,-2,x);foam.set(i,x+f.j[0],pq.y+f.j[1]*e,pq.z+f.j[2],f.r*e*(.9+.14*Math.sin(time.value*3+f.ph))*sm(6.2,5.4,Math.abs(x)))});foam.flush()}
const WHITE=[1,1,1],GOLD=[1,.8,.28],PINK=[1,.42,.55],TEAL=[.5,.96,.92];
function burst(x,y,z,n,o={}){for(let i=0;i<n;i++){if(fx.p.length>=250)fx.p.shift();const a=Math.random()*6.28,s=(o.s||2)*rnd(.4,1);fx.p.push({x,y,z,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s*.7+(o.up||1.6)*rnd(.5,1.2),vz:rnd(-.6,1.2),r:rnd(.03,.09)*(o.r||1),l:0,L:rnd(.45,.95)*(o.L||1),g:o.g??7,c:o.c||WHITE})}}
function drawFx(dt){for(const p of fx.p){p.l+=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}fx.p=fx.p.filter(p=>p.l<p.L);for(let i=0;i<fx.n;i++){const p=fx.p[i];if(p){fx.set(i,p.x,p.y,p.z,p.r*Math.min(1,(1-p.l/p.L)*2.2));fx.c.set(p.c,i*3)}else fx.set(i,0,0,0,0)}fx.flush(true)}

/* ───── сцены ───── */
const swap=async f=>{const c=$('cur');c.className='in';snd.land();await wait(530);f();await wait(90);c.className='out';await wait(560);c.className=''},wait=ms=>new Promise(r=>setTimeout(r,ms));
function pals(on){for(const [b,r]of[[bgA,[.075,.095,.12]],[bgB,[.17,0,0]]])b.material.uniforms.pal.value.forEach((v,i)=>v.z=on&&!calm?r[i]:0)}
function toShore(both){G.scene='shore';G.both=both;sea.visible=false;bgA.visible=false;bgB.visible=true;fx.p.length=0;pals(true);shore.add(he.root);he.arms=0;ride.removeFromParent();
  if(both){shore.add(she.root);she.root.scale.setScalar(1.02);she.root.rotation.set(0,.28,0);he.root.rotation.set(0,-.22,0);she.root.position.set(2.38,-.13,-8.1);he.root.position.set(3.86,-.13,-8.5);he.root.scale.setScalar(1.02)}else{she.root.removeFromParent();he.root.rotation.set(0,-.05,0);he.root.position.set(3.12,-.13,-8.4);he.root.scale.setScalar(1.42)} resize()}
function toSea(){G.scene='sea';sea.visible=true;bgA.visible=true;bgB.visible=false;fx.p.length=0;clearItems();shore.add(he.root);he.root.rotation.set(0,-.1,0);he.root.scale.setScalar(1.42);ride.add(she.root);she.root.scale.setScalar(1.36);she.root.position.set(.05,.16,.02);she.root.rotation.set(-.06,-.12,.1);ride.scale.setScalar(.66);sea.add(ride);
  Object.assign(G,{caught:0,hearts:0,sc:0,v:.35,tv:.35,x:-.35,tx:-.35,air:0,vy:0,spin:0,wob:0,miss:0,t:0,sp:0,streak:0,lastH:0,over:false,sw:null,next:7,pat:1.2,slow:1,hintUp:false,moved:0}); hud(); resize()}
function hud(){$('hud').hidden=G.scene!=='sea';$('hn').textContent=G.hearts;const w=$('waves');if(!w.children.length)w.innerHTML='<svg viewBox="0 0 24 24"><path d="M1 20C3 9 10 3 17 5c4 1.200 5.500 4.500 5 7-1.500-2.500-4.500-3-6.500-1.500S13.500 16 16 17.500c2 1.200 4.500.8 7-.5v3z"/></svg>'.repeat(NEED);[...w.children].forEach((e,i)=>e.classList.toggle('on',i<G.caught))}
const big=s=>{const b=$('big');b.textContent=s;b.className='';void b.offsetWidth;b.className='on'};
let sayT=0;const say=s=>{$('say').textContent=s;$('say').hidden=true;void $('say').offsetWidth;$('say').hidden=false;sayT=1.9};

/* ───── разговор ───── */
let typing=null;
function talk(text,btn,who=he){return new Promise(ok=>{$('card').hidden=false;const p=$('tx'),b=$('go');b.textContent=btn;let i=0,fin=false,mt=0;clearInterval(typing);p.textContent='';const full=()=>{fin=true;clearInterval(typing);p.textContent=text;who.talk=0};who.talk=1;
  const t0=performance.now();let ls=0;typing=setInterval(()=>{i=Math.floor((performance.now()-t0)/27);if(i>text.length)return full();p.textContent=text.slice(0,i);if(i>=ls+3&&text[i]!==' '){ls=i;snd.talk(i)}},26);
  p.parentNode.onpointerdown=e=>{snd.unlock();if(!fin&&e.target!==b)full()};b.onclick=()=>{snd.unlock();snd.tap();buzz('light');full();b.onclick=null;ok()}})}
const saved=()=>{try{return localStorage.getItem(KEY)}catch(e){return null}};
async function intro(){await talk(saved()?'Снова на волну? Купон у тебя уже есть, но покататься можно сколько хочешь.':'Привет! Смотри, что у меня есть. Это купон, и он может стать твоим.','А что нужно сделать?');
  await talk('Поймай 5 больших волн! Веди пальцем вверх, к самому гребню, и волна тебя подбросит.','Поехали');play()}
async function play(){await swap(()=>{$('card').hidden=true;toSea()});G.go=true}
async function finish(){G.over=true;await wait(1500);await swap(()=>{G.go=false;$('hint').hidden=true;$('say').hidden=true;toShore(true);hud()});snd.win();buzz('success');confetti();she.happy=he.happy=3;
  await talk('Пять волн, вот это ты каталась! Сердечек поймано: '+G.hearts+'. Держи, купон теперь твой.','Взять купон');$('card').hidden=true;ticket.visible=false;$('coupon').hidden=false;snd.win();confetti();
  await new Promise(ok=>$('take').onclick=()=>{snd.tap();buzz('success');ok()});try{localStorage.setItem(KEY,String(Date.now()))}catch(e){}$('coupon').hidden=true;await talk('Купон сохранён. Хочешь прокатиться ещё раз?','Ещё раз');await swap(()=>{$('card').hidden=true;ticket.visible=true;toSea()});G.go=true}
const confetti=()=>{for(let i=0;i<5;i++)burst(rnd(1.6,4.6),rnd(2.2,3.6),-7.4,22,{c:[GOLD,PINK,TEAL,WHITE,PINK][i],s:2.2,up:2.6,g:3.2,L:2,r:.8})};

/* ───── игра ───── */
const TT=v=>mix(.8,.5,v), P=V(),N=V();
function pattern(){const k=G.pn=(G.pn||0)+1,x=4.6,dir=k%2?1:-1;for(let i=0;i<7;i++)put('heart',{x:x+i*.62,v:cl(.45+dir*.36*Math.sin(i*.75+.3),.06,.9)});if(G.caught>=1&&k%2===0)put('buoy',{x:x+5.4,v:k%4?.25:.62});G.pat=G.t+(G.caught>=1?5.6:4.6)}
function step(dt){ // dt постоянный, 1/120
  G.t+=dt;G.sp=mix(G.sp,3.5+.22*G.caught,dt*1.2);const sp=G.sp*G.slow;G.sc+=sp*dt;
  if(!G.over){
    if(!G.sw&&G.t>G.next){G.sw={x:7.4,done:false};G.warn=false}
    if(G.t>G.pat&&(!G.sw||G.sw.done||G.sw.x>9)&&G.next-G.t>1.6)pattern();
  }
  const s=G.sw;if(s){s.x-=sp*dt;wave.sx=s.x;wave.sa=sm(6.4,3,s.x)*sm(-5.6,-3.6,s.x);
    if(!s.a&&s.x<6.2){s.a=1;for(let i=0;i<5;i++){const a=(i-2)/2;put('heart',{air:true,dx:a*1.15+.55,h:1.72-.62*a*a,x:9,v:1})}}
    if(!G.warn&&s.x<4){G.warn=true;if(G.caught<2||G.miss)hint('Вверх, к гребню!')}
    const need=.68-.09*Math.min(3,G.miss);
    if(!s.done&&Math.abs(s.x-G.x)<.5&&!G.air&&!G.wob&&!G.over&&G.v>need){s.done=true;G.miss=0;G.air=1;G.vy=5.3;G.h=0;G.spin=0;G.slow=.62;snd.jump();buzz('medium');hint();wave.at(G.x,TT(1),P);burst(P.x,P.y+.1,P.z,34,{s:2.6,up:3})}
    else if(!s.done&&s.x<G.x-.7){s.done=true;G.miss++;hint(G.miss>1?'Держись у самого верха':'Чуть выше! Сейчас придёт ещё');G.hintT=2.2;G.next=G.t+4.2}
    if(s.x<-5.8){G.sw=null;wave.sa=0;wave.sx=99}}
  if(G.drag&&!G.wob){}
  G.v+=(G.tv-G.v)*Math.min(1,dt*(G.wob?2:8.5));G.x+=(G.tx-G.x)*Math.min(1,dt*6);G.dv=mix(G.dv||0,(G.tv-G.v)*3,dt*9);
  if(G.air){G.vy-=7.6*dt;G.h+=G.vy*dt*1.0;G.spin=Math.min(1,G.spin+dt/1.02);G.tv=Math.max(G.tv,.72);if(G.h<=0&&G.vy<0){G.air=0;G.h=0;G.spin=0;G.slow=1;G.squash=1;G.caught++;hud();snd.land();snd.wave(G.caught);buzz('heavy');wave.at(G.x,TT(G.v),P);burst(P.x,P.y+.1,P.z+.2,46,{s:3.2,up:2.6});burst(P.x,P.y+.8,P.z+.4,18,{c:GOLD,s:2.4,up:2.4,g:4});she.happy=1.5;he.happy=2;big(G.caught<NEED?'Волна '+G.caught+' из '+NEED:'Все волны твои!');say(['Одна есть!','Вот это прыжок!','Половина позади!','Ещё одна, и всё!','Ура-а-а!'][G.caught-1]);G.next=G.t+5.4;G.pat=G.t+.5;G.tv=Math.min(G.tv,.6);if(G.caught>=NEED)finish()}}
  if(G.wob){G.wob=Math.max(0,G.wob-dt)} if(G.squash)G.squash=Math.max(0,G.squash-dt*2.6);
  for(const i of items){if(i.air&&G.sw)i.x=G.sw.x+i.dx;else i.x-=sp*dt;if(!i.on)continue;const dx=i.x-G.x;
    if(i.k==='heart'){const hit=i.air?(G.air&&Math.abs(dx)<.45):(Math.abs(dx)<.44&&Math.abs(i.v-G.v)<.24&&!G.air);if(hit){i.on=false;G.hearts++;G.streak=G.t-G.lastH<1.3?G.streak+1:0;G.lastH=G.t;$('hn').textContent=G.hearts;snd.heart(G.streak);buzz('light');burst(i.m.position.x,i.m.position.y,i.m.position.z+.2,9,{c:PINK,s:1.7,up:1.2,g:4,r:.7});she.happy=Math.max(she.happy,.5)}}
    else if(Math.abs(dx)<.42&&Math.abs(i.v-G.v)<.2&&!G.air&&!G.wob){i.on=false;i.hit=1;G.wob=.95;G.tv=cl(G.v+(G.v>i.v?.2:-.2),.05,.95);snd.bump();buzz('heavy');say('Ой! Держись!');burst(i.m.position.x,i.m.position.y,i.m.position.z,20,{s:2.4,up:2.2})}}
}
function hint(s){const h=$('hint');if(!s){h.hidden=true;return}h.querySelector('span').textContent=s;h.querySelector('i').style.display=G.moved>60&&!/Вверх/.test(s)?'none':'';h.hidden=false;G.hintT=2.6}
function drawSea(dt,t){
  wave.U.sc.value=G.sc;wave.update();wave.at(G.x,TT(G.v),P,N);const off=G.air?G.h:0,sq=Math.sin((1-(G.squash||0))*9)*(G.squash||0);
  ride.position.copy(P).addScaledVector(N,.16);ride.position.y+=off+.03*Math.sin(t*2.6)+.04;ride.position.z+=.25;
  const w=G.wob?Math.sin(G.wob*17)*G.wob*.45:0,ez=G.spin?sm(0,1,G.spin):0;ride.rotation.set(.2+N.z*.12-(G.air?.25*Math.sin(G.spin*3.14):0),.16+ez*Math.PI*2,-.1-cl(-(G.dv||0),-1,1)*-.42+w+.035*Math.sin(t*2.1)+(G.air?.25*(1-2*G.spin):0));ride.scale.set(.66*(1+.09*sq),.66*(1-.14*sq),.66*(1+.09*sq));
  wave.U.sh.value.set(P.x+.15,P.y-.1,P.z+.25,G.air?cl(1-off*.45,.25,1):1);
  if(!G.air&&G.sp>1){G.spray=(G.spray||0)+dt*G.slow*46;while(G.spray>1){G.spray--;burst(P.x-1.1+rnd(-.12,.1),P.y+.02+rnd(0,.1)-(G.dv||0)*.1,P.z+.32,1,{vx:-2.4,s:.7,up:1.3+Math.abs(G.dv||0),g:6,L:.75,r:.95})}}
  for(let q=items.length;q--;){const i=items[q];if(i.x<-4.6||(!i.on&&i.k==='heart')){sea.remove(i.m);items.splice(q,1);continue}wave.at(i.x,TT(i.v),pq,pn);if(i.k==='heart'){const y=i.air?i.h:.42;i.m.position.set(i.x,pq.y+y+.05*Math.sin(t*3+i.ph),pq.z+(i.air?.45:.35));i.m.rotation.set(0,Math.sin(t*2.2+i.ph)*.6,0);const k=sm(5.6,4.4,i.x)*(i.air?1.12:1);i.m.scale.setScalar(k||.001);i.m.visible=!i.air||wave.sa>.05}else{i.hit=i.hit?i.hit+dt:0;i.m.position.set(i.x,pq.y+.1+(i.hit?i.hit*1.6:0),pq.z+.3);i.m.rotation.set(.1,0,.16*Math.sin(t*2.4+i.ph)+i.hit*4);i.m.scale.setScalar(.95)}}
  drawFoam();
  // бельчонок на берегу стоит у правого края, где бы он ни был
  he.root.position.set(Math.min(3.3,.9+7.9*(W/H)-1.15),-.13+Math.max(0,Math.sin(he.happy*9))*.3*(he.happy>0?1:0),-8.4);heShadow.position.set(he.root.position.x,-.1,-8.35);heShadow.scale.set(2.5,1.1,1);
  if(sayT>0){sayT-=dt;if(sayT<=0)$('say').hidden=true;else{pq.set(he.root.position.x,3.45,-8.4).project(cam);const e=$('say'),bw=e.offsetWidth;e.style.transform=`translate(${Math.min(W-bw-10,(pq.x*.5+.5)*W-bw+44)}px,${(.5-pq.y*.5)*H-46}px)`}}
  if(G.hintT>0){G.hintT-=dt;if(G.hintT<=0)$('hint').hidden=true}
  $('hint').classList.toggle('w',true)}
function mood(q,dt,t,big){q.happy=Math.max(0,q.happy-dt);q.blink-=dt;if(q.blink<-.13)q.blink=rnd(1.6,4.2);const wob=big&&G.wob>0,closed=q===he?!(q.talk&&Math.sin(t*1.3)>.2):(q.happy>.25&&!big)||q.blink<0||wob;q.face(closed,q.talk?Math.sin(t*19)>-.1:q.happy>0||wob||(q===she));}

let last=0,acc=0,ft=0,fn=0;
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(document.hidden||raw<=0)return;const dt=Math.min(.05,raw);time.value+=dt;const t=time.value;
  // подстройка под телефон: если тормозит, снижаем чёткость и густоту меха
  if(raw<.25){ft+=raw;fn++;if(fn>=45){const a=ft/fn;ft=fn=0;if(a>.0215&&tier<TIER.length-1){tier++;quality()}}}
  if(G.scene==='sea'){if(G.go){acc+=dt;while(acc>=1/120){step(1/120);acc-=1/120}}drawSea(dt,t);const c=she;c.uArm.value.set(-.12+.16*Math.sin(t*3.1)+(G.dv||0)*.35+(G.air?-.55:0)+(G.wob?Math.sin(t*26)*.5:0),.1+.16*Math.sin(t*3.1+1.4)+(G.dv||0)*.35+(G.air?.55:0)+(G.wob?Math.sin(t*26+2)*.5:0),1);c.uTail.value.set(-(G.dv||0)*.35-(G.air?.15:0),G.air?.12:0);c.look(-.05-(G.dv||0)*.14+.03*Math.sin(t*2),.1+(G.air?-.1:0),.04*Math.sin(t*1.7)-(G.dv||0)*.1)}
  else{const j=q=>q.happy>0?Math.abs(Math.sin(q.happy*8))*.28:0;const b=.012*Math.sin(t*2.4);he.root.position.y=-.13+j(he);he.root.scale.y=(G.both?1.02:1.42)*(1+b);heShadow.position.set(he.root.position.x,-.1,he.root.position.z+.1);heShadow.scale.set(2.5*(G.both?.85:1),1.15,1);if(G.both){she.root.position.y=-.13+j(she);she.root.scale.y=1.02*(1-b);sheShadow.position.set(she.root.position.x,-.1,she.root.position.z+.1);sheShadow.scale.set(2.2,1,1);she.uArm.value.set(-.25+.2*Math.sin(t*5)*(she.happy>0?2:.5),.25-.2*Math.sin(t*5)*(she.happy>0?2:.5),1);she.look(0,.12,.05*Math.sin(t*1.6))}}
  sheShadow.visible=G.scene==='shore'&&!!G.both;he.look(he.talk?.05*Math.sin(t*6):.02*Math.sin(t*1.8),he.talk?.08*Math.sin(t*1.7):0,.05*Math.sin(t*(he.happy>0?9:1.4)));he.uArm.value.set(0,0,0);
  mood(she,dt,t,G.scene==='sea');mood(he,dt,t,false);drawFx(dt);ren.render(scene,cam);G.frames=(G.frames||0)+1}
function quality(){const q=TIER[tier];ren.setPixelRatio(Math.min(devicePixelRatio||1,q[0]));she.shells(q[1]);he.shells(G.scene==='shore'?q[1]:q[2])}
function resize(){const vw=innerWidth,vh=window.visualViewport&&!TG?innerHeight:innerHeight;H=vh;W=Math.min(vw,Math.round(vh*.75));stage.style.width=W+'px';stage.style.height=H+'px';if(!ren)return;ren.setPixelRatio(Math.min(devicePixelRatio||1,TIER[tier][0]));ren.setSize(W,H,false);cam.aspect=W/H;if(G.scene==='shore'){cam.position.set(2.6,2.35,1.3);cam.lookAt(3.05,1,-8.4)}else{cam.position.set(.5,4.5,16.5);cam.lookAt(.15,2.5,0)}cam.updateProjectionMatrix();cam.updateMatrixWorld();if(bgA)bgA.material.uniforms.a.value=bgB.material.uniforms.a.value=W/H;if(ready)quality()}
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{snd.sleep(document.hidden);last=performance.now()});

/* ───── управление: палец ведёт доску ───── */
stage.addEventListener('pointerdown',e=>{snd.unlock();if(G.scene==='sea'&&!e.target.closest('button')){G.drag={y:e.clientY,x:e.clientX,id:e.pointerId};try{stage.setPointerCapture(e.pointerId)}catch(q){}}});
stage.addEventListener('pointermove',e=>{const d=G.drag;if(!d||d.id!==e.pointerId)return;const dy=e.clientY-d.y,dx=e.clientX-d.x;d.y=e.clientY;d.x=e.clientX;G.moved+=Math.abs(dy);G.tv=cl(G.tv-dy/(H*.24),0,1);G.tx=cl(G.tx+dx/(W*.42),-1,.55)});
for(const k of['pointerup','pointercancel'])stage.addEventListener(k,()=>G.drag=null);
addEventListener('keydown',e=>{if(G.scene!=='sea')return;if(e.key==='ArrowUp')G.tv=cl(G.tv+.16);if(e.key==='ArrowDown')G.tv=cl(G.tv-.16);if(e.key==='ArrowLeft')G.tx=cl(G.tx-.25,-1,.55);if(e.key==='ArrowRight')G.tx=cl(G.tx+.25,-1,.55)});
const icon=()=>$('snd').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#3a2030" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#3a2030"/>'+(snd.on?'<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>')+'</svg>';icon();$('snd').onclick=()=>{snd.unlock();snd.toggle();icon()};
window.GAME=G; G.step=step; G.draw=()=>{wave.update()}; G.items=()=>items; // для проверок
load().catch(e=>{console.error(e);$('load').innerHTML='<p>Не получилось загрузить волну.<br>Проверь интернет и открой ещё раз.</p>'});
