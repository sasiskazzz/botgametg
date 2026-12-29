// Общая 3D-сцена: загрузка, камеры, герои, частицы, цикл
import * as T from 'three'; import {cl,mix,sm,V,time,rnd,makeSquirrel,backdrop,frontdrop,Balls,makeSnow} from './world.js'; import * as snd from './sound.js';
export const VER='4', $=i=>document.getElementById(i), wait=ms=>new Promise(r=>setTimeout(r,ms)), calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const X={mode:'load',shift:0,pan:0,W:0,H:0,game:null,cover:false,frames:0,shake:0};
export const WHITE=[1,1,1],GOLD=[1,.8,.28],PINK=[1,.36,.42],TEAL=[.45,.9,.7];
const TIER=[[2.5,16,8],[2,13,7],[1.7,10,6],[1.4,8,5],[1.15,6,4],[1,4,3]]; let tier=0,ren,ready=false,last=0,ft=0,fn=0; const stage=$('stage');
export const cam=new T.PerspectiveCamera(36,1,.1,160), scene=new T.Scene();
const GZ='DecompressionStream' in window;
export const get=(u,k)=>{const z=GZ&&k==='arrayBuffer';return fetch('assets/'+u+(z?'.gz':'')+'?v='+VER).then(r=>{if(!r.ok)throw new Error(u);return r[k]()}).then(b=>{if(!z)return b;const h=new Uint8Array(b,0,2);return h[0]===31&&h[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b})};
export const im=(u,s,pm)=>new Promise((ok,no)=>new T.TextureLoader().load('assets/'+u+'?v='+VER,t=>{t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=!!s;t.premultiplyAlpha=!!pm;t.minFilter=s?T.LinearMipmapLinearFilter:T.LinearFilter;ok(t)},0,()=>no(new Error(u))));
export async function load(step){
  ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'}); ren.toneMapping=T.NeutralToneMapping; ren.toneMappingExposure=1.05; resize();
  const [meta,bin,n]=await Promise.all([step(get('belki.json','json')),step(get('belki.bin','arrayBuffer')),step(im('bg-n.webp')),step(Promise.all(['400 20px Yeseva One','600 20px Onest'].map(f=>document.fonts.load(f,'Наш 2026'))).catch(()=>0))]);
  X.meta=meta; X.bin=bin; X.env=envMap(); lights(); X.bgN=backdrop(n,1080/1460); X.bg=[X.bgN]; scene.add(X.bgN);
  X.she=makeSquirrel(meta[0],bin,X.env,16); X.he=makeSquirrel(meta[1],bin,X.env,16); X.ticket=makeTicket(); X.ticket.position.set(0,.74,.64); X.ticket.rotation.set(-.1,0,-.04); X.he.root.add(X.ticket); scene.add(X.she.root,X.he.root);
  X.fx=new Balls(300); X.fx.p=[]; scene.add(X.fx.mesh); X.sh=[blob(),blob()]; scene.add(...X.sh); X.snow=makeSnow(260,[-.6,-.2,-11],[6.6,6.6,-2.5]); scene.add(X.snow); ready=true}
// места действия: картинка сзади, иногда ещё одна спереди (fz: где она стоит), и свет
export const SETS={bar:{mood:'eve',pal:.17},studio:{mood:'studio'},cafeout:{mood:'night',snow:1},cafe:{mood:'warm',fz:-.05},room:{mood:'warm'},air:{mood:'day',fz:-1.0},atm:{mood:'eve'},city:{mood:'eve',fz:-1.2},grill:{mood:'eve',fz:.75},tub:{mood:'night',fz:.7},cabin:{mood:'tv',fz:.05},stage:{mood:'candle'},roof:{mood:'night',part:1080/1460,snow:1},office:{mood:'warm'}};
const have=[];export async function setLoad(...ns){await Promise.all(ns.map(async n=>{if(have.some(q=>q.n===n))return;const c=SETS[n],[b,f]=await Promise.all([im('bg-'+n+'.webp'),c.fz!==undefined?im('fg-'+n+'.webp',0,1):0]);if(have.some(q=>q.n===n))return;const q={n,c,b:backdrop(b,c.part||1)};q.b.visible=false;scene.add(q.b);X.bg.push(q.b);if(f){q.f=frontdrop(f);q.f.visible=false;scene.add(q.f)}have.push(q)}));
  while(have.length>5){const k=have.findIndex(q=>!ns.includes(q.n)&&q!==X.set);if(k<0)break;const q=have.splice(k,1)[0];for(const o of[q.b,q.f])if(o){scene.remove(o);o.material.uniforms.m.value.dispose();o.material.dispose();o.geometry.dispose()}X.bg=X.bg.filter(o=>o!==q.b)}}
export function start(){view('home');ren.compile(scene,cam);frame(0);requestAnimationFrame(t=>{last=t;requestAnimationFrame(loop)})}
export const warm=()=>ren.compile(scene,cam);
function lights(){const h=new T.HemisphereLight('#fff','#fff',1);scene.add(h);X.L=[h];for(const p of[[-7,12,11],[9,6,-9],[4,3,14]]){const l=new T.DirectionalLight('#fff',1);l.position.set(...p);scene.add(l);X.L.push(l)}}
const MOOD={night:[['#a9baff',1.25,'#c98f8a'],['#dfe4ff',1.75],['#ffb066',2.6],['#ffcfa0',1.15]],eve:[['#c9b0ff',1.2,'#ff9a80'],['#ffd09a',2.35],['#c08aff',1.7],['#ffd2b8',.8]],studio:[['#fff0f0',1.35,'#e08a90'],['#fff2e2',2.5],['#ffb0b8',1.6],['#fff0e8',1.2]],warm:[['#ffe6d0',1.2,'#c08a78'],['#ffe0b4',2.2],['#ffb070',1.5],['#ffe4cc',1.0]],day:[['#dfe4ff',1.3,'#c8b8c8'],['#fff2dc',2.2],['#a8b8ff',1.3],['#ffeedd',.9]],tv:[['#a0a8f0',.95,'#6a4a4a'],['#9fe0d0',1.5],['#ffa060',2.3],['#a8e8d8',.8]],candle:[['#8a90e0',.6,'#c07a40'],['#ffb868',1.5],['#ff9a40',2.8],['#ffcf98',1.15]],dark:[['#7f8ce0',.75,'#4a3a6a'],['#a8b8ff',.9],['#6a7aff',1.0],['#a8b0f0',.4]]};
export const mood3=k=>lit(k)
const lit=k=>MOOD[k].forEach(([c,i,g],n)=>{X.L[n].color.set(c);X.L[n].intensity=i;if(g)X.L[n].groundColor.set(g)});
function envMap(){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,128);[[0,'#5a6ac0'],[.3,'#a98ad0'],[.48,'#ffc890'],[.52,'#c8b8d8'],[1,'#6a5a98']].forEach(q=>g.addColorStop(...q));x.fillStyle=g;x.fillRect(0,0,256,128);const h=x.createRadialGradient(165,35,2,165,35,35);h.addColorStop(0,'#fffff0');h.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=h;x.fillRect(0,0,256,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping;const p=new T.PMREMGenerator(ren),e=p.fromEquirectangular(t).texture;p.dispose();return e}
export const blob=()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{c:{value:new T.Color(.42,.16,.3)}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform vec3 c;void main(){float d=1.-length(u);gl_FragColor=vec4(c,.52*smoothstep(0.,.8,d));}'}));m.rotation.x=-Math.PI/2;return m};
function makeTicket(){const c=document.createElement('canvas');c.width=550;c.height=330;const x=c.getContext('2d');x.scale(.5,.5);x.fillStyle='#fdf3dd';x.fillRect(0,0,1100,660);x.strokeStyle='#b3202f';x.lineWidth=10;x.strokeRect(34,34,1032,592);x.lineWidth=7;x.setLineDash([22,20]);x.beginPath();x.moveTo(800,50);x.lineTo(800,610);x.stroke();const k=140,cx=415,cy=410;x.beginPath();x.moveTo(cx,cy+k);x.bezierCurveTo(cx-k*1.9,cy-k*.15,cx-k*.95,cy-k*1.35,cx,cy-k*.45);x.bezierCurveTo(cx+k*.95,cy-k*1.35,cx+k*1.9,cy-k*.15,cx,cy+k);x.fillStyle='#b3202f';x.fill();x.font='400 118px Yeseva One';x.textAlign='center';x.fillText('Купон',415,190);x.translate(935,330);x.rotate(Math.PI/2);x.font='400 96px Yeseva One';x.fillText('2026',0,30);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.MeshBasicMaterial({map:t,toneMapped:false}),e=new T.MeshBasicMaterial({color:'#e8cfa8',toneMapped:false});return new T.Mesh(new T.BoxGeometry(.8,.48,.03),[e,e,e,e,m,m])}

/* частицы */
export const cheer=()=>[X.she,X.he].forEach((q,i)=>{q.cL=q.cheer=3.4+i*.2;q.cd=i*.22;q.happy=3.6});
export function burst(x,y,z,n,o={}){const q=X.fx.p;for(let i=0;i<n;i++){if(q.length>=290)q.shift();const a=Math.random()*6.28,s=(o.s??2)*rnd(.4,1);q.push({x,y,z,vx:Math.cos(a)*s+(o.vx||0),vy:Math.sin(a)*s*.7+(o.up??1.6)*rnd(.5,1.2),vz:rnd(-.6,1.2)*(o.dz??1)+(o.vz||0),r:rnd(.03,.09)*(o.r||1),l:0,L:rnd(.45,.95)*(o.L||1),g:o.g??7,c:o.c||WHITE})}}
function drawFx(dt){const f=X.fx;for(const p of f.p){p.l+=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}f.p=f.p.filter(p=>p.l<p.L);for(let i=0;i<f.n;i++){const p=f.p[i];if(p){f.set(i,p.x,p.y,p.z,p.r*Math.min(1,(1-p.l/p.L)*2.2));f.c.set(p.c,i*3)}else f.set(i,0,0,0,0)}f.flush(true)}
export const confetti=(x0=1.6,x1=4.6,y=3,z=-7.4)=>{for(let i=0;i<5;i++)burst(rnd(x0,x1),y+rnd(-.6,.6),z,22,{c:[GOLD,PINK,TEAL,WHITE,GOLD][i],s:2.2,up:2.6,g:3.2,L:2,r:.8})};

/* сцены: home и dress зимой у домика, set: любое место из SETS, deal и road на улице */
const ROAD=m=>m==='deal'||m==='road', NIGHT=m=>m==='home'||m==='dress'||m==='load';
// o: {set, she:[x,y,z,масштаб,поворот], he:[…], shift, pan, lift, warm}; координаты от середины сцены
export function view(m,o={}){X.mode=m;X.o=o;X.pose=null;const N=NIGHT(m),S=ROAD(m),{she,he}=X;X.set=m==='set'?have.find(q=>q.n===o.set):null;X.bgN.visible=N;for(const q of have){q.b.visible=q===X.set;if(q.f)q.f.visible=q===X.set}const cs=X.set&&X.set.c;if(X.street)X.street.show(m);X.snow.visible=N||!!(cs&&cs.snow);X.fx.p.length=0;X.ticket.visible=!!o.ticket;X.shake=0;
  for(const q of[she,he]){q.root.visible=true;q.cheer=0;q.sleep=0;q.sad=false;q.talk=0;q.uRun.value.x=0;q.root.rotation.set(0,0,0);q.ry=0}lit(N?'night':S?'eve':o.mood||cs.mood);for(const q of[she,he]){q.warm=!(N||(cs&&cs.snow)||o.warm);q.parts.bn.visible=!!q.neck&&!q.warm}for(const s of X.sh)s.material.uniforms.c.value.set(N||(cs&&cs.snow)?'#23306e':S?'#241630':'#4a1f2c');
  if(X.set)X.set.b.material.uniforms.pal.value[0].z=calm?0:cs.pal||0;X.shift=o.shift||0;X.pan=o.pan||0;X.lift=o.lift||0;
  const put=(q,x,y,z,s,ry)=>{q.bx=x;q.by=y;q.bz=z;q.bs=s;q.ry=ry;q.root.position.set(x,y,z);q.root.scale.setScalar(s)};
  if(m==='set')for(const[q,p]of[[she,o.she],[he,o.he]]){q.root.visible=!!p;if(p)put(q,3.1+p[0],-.13+p[1],-8.4+p[2],p[3],p[4]||0)}
  if(m==='home'){put(she,2.48,-.13,-8.1,.8,.28);put(he,3.72,-.13,-8.4,.82,-.2);X.shift=o.shift??-.12;X.lift=o.lift??.19}
  if(m==='dress'){const q=X.who==='he'?he:she;she.root.visible=q===she;he.root.visible=q===he;put(q,q===she?3.4:3.0,-.13,-8.4,1.0,q===she?-.12:.1);X.shift=-.215}
  if(m==='deal'){put(she,-1.18,0,1.9,.72,.5);put(he,-.36,0,.7,.76,.62);X.shift=-.17}
  if(m==='road'){she.root.visible=he.root.visible=false;for(const s of X.sh)s.visible=false}
  resize()}
function mood(q,dt,t){q.happy=Math.max(0,q.happy-dt);q.blink-=dt;if(q.blink<-.13)q.blink=rnd(1.6,4.2);const he=q===X.he,closed=q.sleep||q.cheer>0||q.blink<0||q.happy>.25;q.face(closed,q.sleep?false:q.talk?Math.sin(t*19)>-.1:q.happy>0||q.cheer>0||(!q.sad&&(!he||Math.sin(t*.5)>-.3)))}
function frame(dt){const t=time.value,{she,he}=X,m=X.mode;
  // победный танец: прыжок с разворотом, потом подскоки
  const hop=q=>{if(q.cheer>0){q.cheer=Math.max(0,q.cheer-dt);const e=q.cL-q.cheer;q.spin=sm(0,.75,e-q.cd)*Math.PI*2;return e<q.cd?0:e<q.cd+.75?Math.sin((e-q.cd)/.75*Math.PI)*.95:Math.abs(Math.sin((e-q.cd-.75)*6.5))*.42}q.spin=0;return q.happy>0?Math.abs(Math.sin(q.happy*8))*.28:0};
  if(m!=='road'){const dr=m==='dress',sway=dr?.25*Math.sin(t*.7)+(X.turn||0):0;for(const q of[she,he]){const s=q===she?1:-1,k=q.happy>0?2:.5,br=q.sleep?.02*Math.sin(t*1.5):.012*Math.sin(t*2.4+s);q.root.position.set(q.bx,q.by+hop(q),q.bz);q.root.rotation.set(0,q.ry+sway+q.spin,0);q.root.scale.set(q.bs,q.bs*(1+br),q.bs);q.uTail.value.set(0,0);q.up=mix(q.up||0,q.cheer>0?1:0,Math.min(1,dt*9));
      if(q===she)q.uArm.value.set(-.25-.75*q.up+.2*Math.sin(t*(5+7*q.up))*k,.25+.75*q.up-.2*Math.sin(t*(5+7*q.up))*k,1);else q.uArm.value.set(0,0,0);
      q.look(q.sleep?.16:q.talk?.05*Math.sin(t*6):.02*Math.sin(t*1.8+s),(q.talk?.08*Math.sin(t*1.7):0)+(q===she?.12:0)+(q.turn||0),.05*Math.sin(t*(q.happy>0?9:1.5)+s)+(q.sleep?s*.12:0))}}
  if(X.game&&X.game.frame)X.game.frame(dt,t);if(X.pose)X.pose(dt,t);
  if(m!=='road'){[she,he].forEach((q,i)=>{const p=q.root.position,h=Math.max(0,p.y-q.by);X.sh[i].visible=q.root.visible&&!X.o.nosh;X.sh[i].position.set(p.x,q.by+.03,p.z+.1);const k=q.bs*(1-Math.min(.5,h*.35));X.sh[i].scale.set(1.75*k,.8*k,1)});mood(she,dt,t);mood(he,dt,t);if(X.after)X.after(dt,t)}
  drawFx(dt);
  for(const b of X.bg){const u=b.material.uniforms;u.a.value=X.W/X.H;u.sh.value.set(X.pan,X.shift+(X.lift||0))}if(X.set&&X.set.f){const u=X.set.f.material.uniforms;u.a.value=X.W/X.H;u.sh.value.set(X.pan,X.shift+(X.lift||0))} if(!X.dry)ren.render(scene,cam)}
X.snap=(w,h)=>{frame(0);const c=document.createElement('canvas');c.width=w;c.height=h;const g=ren.domElement,k=Math.max(w/g.width,h/(g.height*.5)),W=w/k,H=h/k;c.getContext('2d').drawImage(g,(g.width-W)/2,g.height*(X.cut??.17),W,H,0,0,w,h);return c.toDataURL('image/jpeg',.78)};
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(document.hidden||raw<=0||X.cover||X.hold)return;const dt=Math.min(.05,raw);time.value+=dt;
  if(raw<.25){ft+=raw;fn++;if(fn>=45){const a=ft/fn;ft=fn=0;if(a>.0215&&tier<TIER.length-1){tier++;quality()}}} X.frames++;if(X.game&&X.game.tick&&X.go){X.acc=(X.acc||0)+dt;while(X.acc>=1/120){X.game.tick(1/120);X.acc-=1/120}}frame(dt)}
X.held=n=>{for(let i=0;i<n;i++){time.value+=.05;if(X.game&&X.game.tick&&X.go)for(let k=0;k<6;k++)X.game.tick(1/120);X.dry=1;frame(.05);X.dry=0}};
X.bg0=c=>{scene.background=new T.Color(c?'#ffffff':'#000000');for(const q of X.sh)q.scale.set(0,0,0);X.o.nosh=1};X.time0=()=>{time.value=1};
X.once=(dt=.03,q)=>{if(q!==undefined){tier=q;quality()}time.value+=dt;frame(dt)}; // для проверок: один кадр
export function quality(){const q=TIER[tier],d=Math.min(devicePixelRatio||1,q[0]);ren.setPixelRatio(d);X.snow.material.uniforms.px.value=X.H*d*1.5;X.she.shells(q[1]);X.he.shells(q[1]);if(X.street)X.street.shells(X.mode==='road'?q[2]:q[1])}
export function offset(){cam.setViewOffset(X.W,X.H,X.pan*X.H*.75,-X.shift*X.H,X.W,X.H)}
export function resize(){X.H=innerHeight;X.W=Math.min(innerWidth,Math.round(X.H*.75));stage.style.width=X.W+'px';stage.style.height=X.H+'px';stage.style.setProperty('--h',X.H+'px');if(!ren)return;ren.setSize(X.W,X.H,false);cam.aspect=X.W/X.H;const m=X.mode;cam.up.set(0,1,0);
  if(m==='road'){cam.fov=54;cam.position.set(0,4.2,6.6);cam.lookAt(0,.95,-7)}else if(m==='deal'){cam.fov=36;const k=cl(.56/cam.aspect,.8,1.25);cam.position.set(.3,2.2,12*k);cam.lookAt(-.02,1.3,0)}else if(m==='set'&&X.o.set==='office'){cam.fov=50;cam.position.set(3.1,5.1,2.6);cam.lookAt(3.1,.95,-8)}else{cam.fov=36;cam.position.set(2.6,2.35,1.3);cam.lookAt(3.05,1,-8.4)}cam.updateMatrixWorld();offset();if(X.set&&X.set.f)X.set.f.material.uniforms.z.value=V(3.1,.9,-8.4+X.set.c.fz).project(cam).z;if(ready)quality()}
addEventListener('resize',resize); document.addEventListener('visibilitychange',()=>{snd.sleep(document.hidden);last=performance.now()});
export {T,V,cl,mix,sm,rnd,time};
