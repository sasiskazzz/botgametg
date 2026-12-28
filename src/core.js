// Общая 3D-сцена: загрузка, камеры, бельчата, частицы, цикл
import * as T from 'three'; import {cl,mix,sm,V,time,rnd,makeSquirrel,makeSolid,backdrop,Wave,Balls} from './world.js'; import * as snd from './sound.js';
export const $=i=>document.getElementById(i), wait=ms=>new Promise(r=>setTimeout(r,ms)), calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const X={mode:'load',shift:0,pan:0,W:0,H:0,game:null,cover:false,frames:0};
export const WHITE=[1,1,1],GOLD=[1,.8,.28],PINK=[1,.42,.55],TEAL=[.62,.97,.96];
const TIER=[[2.5,16,8],[2,13,7],[1.7,10,6],[1.4,8,5],[1.15,6,4],[1,4,3]]; let tier=0,ren,ready=false,last=0,ft=0,fn=0; const stage=$('stage');
export const cam=new T.PerspectiveCamera(36,1,.1,100), scene=new T.Scene();
export async function load(step){
  ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'}); ren.toneMapping=T.NeutralToneMapping; ren.toneMappingExposure=1.05; resize();
  const GZ='DecompressionStream' in window,get=(u,k)=>{const z=GZ&&k==='arrayBuffer';return step(fetch('assets/'+u+(z?'.gz':'')+'?v=2').then(r=>{if(!r.ok)throw new Error(u);return r[k]()}).then(b=>{if(!z)return b;const h=new Uint8Array(b,0,2);return h[0]===31&&h[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b}))}, im=(u,s)=>step(new Promise((ok,no)=>new T.TextureLoader().load('assets/'+u+'?v=2',t=>{t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=!!s;t.minFilter=s?T.LinearMipmapLinearFilter:T.LinearFilter;ok(t)},0,no)));
  const [meta,bin,rm,rb,a,b,bt]=await Promise.all([get('belki.json','json'),get('belki.bin','arrayBuffer'),get('rocks.json','json'),get('rocks.bin','arrayBuffer'),im('bg-a.webp'),im('bg-b.webp'),im('board.webp',1),step(Promise.all(['800 20px Nunito','900 20px Nunito'].map(f=>document.fonts.load(f,'Волна 5'))).catch(()=>0))]);
  const env=X.env=envMap(); lights(); X.bgA=backdrop(a,1080/1460); X.bgB=backdrop(b,1); scene.add(X.bgA,X.bgB);
  X.she=makeSquirrel(meta[0],bin,env,16); X.he=makeSquirrel(meta[1],bin,env,16); X.ticket=makeTicket(); X.ticket.position.set(0,.74,.64); X.ticket.rotation.set(-.1,0,-.04); X.he.root.add(X.ticket); scene.add(X.she.root,X.he.root);
  X.rock=[0,1].map(i=>makeSolid(rm[i].parts.b,rb,env)); X.wave=new Wave(); scene.add(X.wave.mesh); X.foam=new Balls(420); scene.add(X.foam.mesh); for(let i=0;i<340;i++)FOAM.push({x:Math.random()*12.4,t:rnd(.34,.49),r:rnd(.05,.1)+.1*Math.random()**3,j:[rnd(-.05,.05),rnd(-.03,.09),rnd(-.08,.12)],ph:Math.random()*6});
  X.fx=new Balls(300); X.fx.p=[]; scene.add(X.fx.mesh); X.ride=new T.Group(); X.board=makeBoard(bt,env); X.ride.add(X.board); scene.add(X.ride);
  X.sh=[blob(),blob()]; scene.add(...X.sh); X.tex=1; ready=true; }
export function start(){ // прогреть обе сцены, чтобы первая не дёрнулась
  for(const m of['home','duo']){view(m);ren.compile(scene,cam);frame(0)} requestAnimationFrame(t=>{last=t;requestAnimationFrame(loop)})}
function lights(){scene.add(new T.HemisphereLight('#cbbcff','#ff9f88',1.35)); const k=(c,i,...p)=>{const l=new T.DirectionalLight(c,i);l.position.set(...p);scene.add(l)}; k('#ffe2b0',2.7,-7,12,11); k('#ff9fd0',1.5,9,6,-9); k('#ffd9d0',.8,4,3,14)}
function envMap(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);[[0,'#8ea2ff'],[.3,'#d9a8f5'],[.48,'#ffd9a8'],[.52,'#6fd0d8'],[1,'#7a5fc0']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,256,128);const h=x.createRadialGradient(165,35,2,165,35,35);h.addColorStop(0,'#fffff0');h.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=h;x.fillRect(0,0,256,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;const p=new T.PMREMGenerator(ren),e=p.fromEquirectangular(t).texture;p.dispose();return e}
const blob=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float d=1.-length(u);gl_FragColor=vec4(.42,.16,.3,.5*smoothstep(0.,.8,d));}'}));m.rotation.x=-Math.PI/2;return m};
function makeTicket(){const c=document.createElement('canvas');c.width=550;c.height=330;const x=c.getContext('2d');x.scale(.5,.5);x.fillStyle='#fff7e6';x.fillRect(0,0,1100,660);x.strokeStyle='#ff5a6c';x.lineWidth=12;x.strokeRect(34,34,1032,592);x.lineWidth=8;x.setLineDash([22,20]);x.beginPath();x.moveTo(800,50);x.lineTo(800,610);x.stroke();const k=150,cx=415,cy=395;x.beginPath();x.moveTo(cx,cy+k);x.bezierCurveTo(cx-k*1.9,cy-k*.15,cx-k*.95,cy-k*1.35,cx,cy-k*.45);x.bezierCurveTo(cx+k*.95,cy-k*1.35,cx+k*1.9,cy-k*.15,cx,cy+k);x.fillStyle='#ff3f58';x.fill();x.fillStyle='#c22440';x.font='900 128px Nunito';x.textAlign='center';x.fillText('КУПОН',415,190);x.translate(935,330);x.rotate(Math.PI/2);x.font='900 92px Nunito';x.fillText('ДЛЯ НАС',0,30);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshBasicMaterial({map:t,toneMapped:false}),e=new T.MeshBasicMaterial({color:'#f3dcc0',toneMapped:false});return new T.Mesh(new T.BoxGeometry(.8,.48,.03),[e,e,e,e,m,m])}
function makeBoard(tex,env){const nx=40,ns=16,v=[],uv=[],id=[];for(let i=0;i<=nx;i++){const u=-1+2*i/nx,Q=u*1.97,w=.47*Math.sqrt(Math.max(0,1-Math.abs(u)**2.6))+.012,rk=.05*u*u+(u>0?.2*u*u*u*u:0);for(let j=0;j<ns;j++){const a=j/ns*2*Math.PI,cz=Math.cos(a),sy=Math.sin(a),zz=Math.sign(cz)*Math.abs(cz)**.45*w;v.push(Q,rk+Math.sign(sy)*Math.abs(sy)**.7*.07*Math.min(1,w*5),zz);uv.push((Q+2)/4,sy>=-.05?1-(zz+.6)/1.2:.99)}}for(let i=0;i<nx;i++)for(let j=0;j<ns;j++){const a=i*ns+j,b=i*ns+(j+1)%ns;id.push(a,a+ns,b,b,a+ns,b+ns)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(id);g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshStandardMaterial({map:tex,roughness:.22,envMap:env,envMapIntensity:.7,side:T.DoubleSide}));o.frustumCulled=false;return o}

/* пена на гребне и частицы */
const FOAM=[],pq=V();
export function drawFoam(sc,extra){let n=0;for(const f of FOAM){const x=((f.x-sc)%12.4+12.4)%12.4-6.2;X.wave.at(x,f.t,pq);X.foam.set(n++,x+f.j[0],pq.y+f.j[1],pq.z+f.j[2],f.r*(.9+.14*Math.sin(time.value*3+f.ph))*sm(6.2,5.4,Math.abs(x)))}for(const e of extra||[])if(n<X.foam.n)X.foam.set(n++,...e);while(n<X.foam.n)X.foam.set(n++,0,0,0,0);X.foam.flush()}
export const cheer=()=>[X.she,X.he].forEach((q,i)=>{q.cL=q.cheer=3.4+i*.2;q.cd=i*.22;q.happy=3.6});
export function burst(x,y,z,n,o={}){const q=X.fx.p;for(let i=0;i<n;i++){if(q.length>=290)q.shift();const a=Math.random()*6.28,s=(o.s??2)*rnd(.4,1);q.push({x,y,z,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s*.7+(o.up??1.6)*rnd(.5,1.2),vz:rnd(-.6,1.2)*(o.dz??1),r:rnd(.03,.09)*(o.r||1),l:0,L:rnd(.45,.95)*(o.L||1),g:o.g??7,c:o.c||WHITE})}}
function drawFx(dt){const f=X.fx;for(const p of f.p){p.l+=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}f.p=f.p.filter(p=>p.l<p.L);for(let i=0;i<f.n;i++){const p=f.p[i];if(p){f.set(i,p.x,p.y,p.z,p.r*Math.min(1,(1-p.l/p.L)*2.2));f.c.set(p.c,i*3)}else f.set(i,0,0,0,0)}f.flush(true)}
export const confetti=(x0=1.6,x1=4.6,y=3,z=-7.4)=>{for(let i=0;i<5;i++)burst(rnd(x0,x1),y+rnd(-.6,.6),z,22,{c:[GOLD,PINK,TEAL,WHITE,PINK][i],s:2.2,up:2.6,g:3.2,L:2,r:.8})};

/* сцены: home — пляж издалека, duo и solo — крупно у бара, flight — полёт */
export function view(m){X.mode=m;const A=m==='home'||m==='flight',{she,he}=X;X.bgA.visible=A;X.bgB.visible=!A;X.wave.mesh.visible=X.foam.mesh.visible=A;X.ride.visible=m==='flight';X.fx.p.length=0;X.ticket.visible=m!=='exchange';scene.add(she.root);she.root.visible=m!=='solo';he.root.visible=true;she.cheer=he.cheer=0;she.root.rotation.set(0,.28,0);he.root.rotation.set(0,-.05,0);
  const pals=calm?[0,0,0]:A?[.075,.095,.12]:[.17,0,0];(A?X.bgA:X.bgB).material.uniforms.pal.value.forEach((v,i)=>v.z=pals[i]);X.shift=0;X.pan=0;
  const put=(q,x,y,z,s)=>{q.bx=x;q.by=y;q.bz=z;q.bs=s;q.root.position.set(x,y,z);q.root.scale.setScalar(s)};
  if(m==='home'){put(she,.5,-.13,-8.1,1.36);put(he,2.5,-.13,-8.4,1.42);he.root.rotation.y=-.15;X.shift=-.1;X.pan=.1}
  if(m==='solo')put(he,3.12,-.13,-8.4,1.42);
  if(m==='duo'){put(she,2.38,-.13,-8.1,1.02);put(he,3.86,-.13,-8.5,1.02);he.root.rotation.y=-.22}
  if(m==='exchange'){put(she,2.42,-.13,-8.1,.8);put(he,3.78,-.13,-8.5,.8);he.root.rotation.y=-.2;X.shift=-.27}
  if(m==='dress'){const q=X.who==='he'?he:she;she.root.visible=q===she;he.root.visible=q===he;put(q,q===she?3.4:3.0,-.13,-8.4,1.0);X.ticket.visible=false;X.shift=-.215}
  if(m==='flight'){put(he,3.24,-.13,-8.4,1.42);X.ride.add(she.root);she.root.scale.setScalar(1.36);she.root.position.set(.05,.16,.02);she.root.rotation.set(-.06,-.12,.1);X.shift=.17}
  resize()}
function mood(q,dt,t,ouch){q.happy=Math.max(0,q.happy-dt);q.blink-=dt;if(q.blink<-.13)q.blink=rnd(1.6,4.2);const he=q===X.he,closed=ouch||q.cheer>0||q.blink<0||(he?!(q.talk&&Math.sin(t*1.3)>.2)&&X.mode!=='dress':q.happy>.25&&X.mode!=='flight');q.face(closed,q.talk?Math.sin(t*19)>-.1:q.happy>0||q.cheer>0||ouch||(!he&&!q.sad))}
function frame(dt){const t=time.value,{she,he}=X,m=X.mode;
  if(X.game&&X.game.frame)X.game.frame(dt,t);
  // победный танец: прыжок с разворотом, потом подскоки
  const hop=q=>{if(q.cheer>0){q.cheer=Math.max(0,q.cheer-dt);const e=q.cL-q.cheer;q.spin=sm(0,.75,e-q.cd)*Math.PI*2;return e<q.cd?0:e<q.cd+.75?Math.sin((e-q.cd)/.75*Math.PI)*.95:Math.abs(Math.sin((e-q.cd-.75)*6.5))*.42}q.spin=0;return q.happy>0?Math.abs(Math.sin(q.happy*8))*.28:0};
  if(m==='home'){X.wave.update();drawFoam(t*.35)}
  if(m!=='flight'){he.root.position.y=he.by+hop(he);he.root.scale.y=he.bs*(1+.012*Math.sin(t*2.4));she.root.position.y=she.by+hop(she);she.root.scale.y=she.bs*(1-.012*Math.sin(t*2.4+1));const k=she.happy>0?2:.5,up=she.up=mix(she.up||0,she.cheer>0?1:0,Math.min(1,dt*9));she.uArm.value.set(-.25-.75*up+.2*Math.sin(t*(5+7*up))*k,.25+.75*up-.2*Math.sin(t*(5+7*up))*k,1);she.root.rotation.y=(m==='dress'?-.12+.25*Math.sin(t*.7)+(X.turn||0):.28)+she.spin;he.root.rotation.y=(m==='dress'?.1+.25*Math.sin(t*.7)+(X.turn||0):m==='solo'?-.05:-.2)+he.spin;she.uTail.value.set(0,0);she.look(0,.12,.05*Math.sin(t*1.6));[she,he].forEach((q,i)=>{X.sh[i].visible=q.root.visible;X.sh[i].position.set(q.bx,-.1,q.bz+.1);X.sh[i].scale.set(1.75*q.bs,.8*q.bs,1)})}
  else{X.sh[0].visible=false;X.sh[1].position.set(he.root.position.x,-.1,he.bz+.1);X.sh[1].scale.set(2.5,1.1,1);he.root.position.y=he.by+hop(he)}
  he.look(he.talk?.05*Math.sin(t*6):.02*Math.sin(t*1.8),he.talk?.08*Math.sin(t*1.7):0,.05*Math.sin(t*(he.happy>0?9:1.4)));he.uArm.value.set(0,0,0);mood(she,dt,t,X.ouch);mood(he,dt,t);drawFx(dt);
  for(const b of[X.bgA,X.bgB]){const u=b.material.uniforms;u.a.value=X.W/X.H;u.sh.value.set(X.pan,X.shift)} ren.render(scene,cam)}
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(document.hidden||raw<=0||X.cover||X.hold)return;const dt=Math.min(.05,raw);time.value+=dt;
  if(raw<.25){ft+=raw;fn++;if(fn>=45){const a=ft/fn;ft=fn=0;if(a>.0215&&tier<TIER.length-1){tier++;quality()}}} X.frames++;if(X.game&&X.game.tick&&X.go){X.acc=(X.acc||0)+dt;while(X.acc>=1/120){X.game.tick(1/120);X.acc-=1/120}}frame(dt)}
X.once=(dt=.03,q)=>{if(q!==undefined){tier=q;quality()}time.value+=dt;frame(dt)}; // для проверок: один кадр
function quality(){const q=TIER[tier];ren.setPixelRatio(Math.min(devicePixelRatio||1,q[0]));X.she.shells(q[1]);X.he.shells(X.mode==='flight'||X.mode==='home'?q[2]:q[1])}
export function offset(){cam.setViewOffset(X.W,X.H,0,-X.shift*X.H,X.W,X.H)}
export function resize(){X.H=innerHeight;X.W=Math.min(innerWidth,Math.round(X.H*.75));stage.style.width=X.W+'px';stage.style.height=X.H+'px';stage.style.setProperty('--h',X.H+'px');if(!ren)return;ren.setSize(X.W,X.H,false);cam.aspect=X.W/X.H;const A=X.mode==='home'||X.mode==='flight'||X.mode==='load';if(A){cam.position.set(.5,4.5,16.5);cam.lookAt(.15,2.5,0)}else{cam.position.set(2.6,2.35,1.3);cam.lookAt(3.05,1,-8.4)}cam.updateMatrixWorld();offset();if(ready)quality()}
addEventListener('resize',resize); document.addEventListener('visibilitychange',()=>{snd.sleep(document.hidden);last=performance.now()});
export {T,V,cl,mix,sm,rnd,time};
