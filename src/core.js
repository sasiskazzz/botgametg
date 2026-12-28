// Общая 3D-сцена: загрузка, камеры, герои, частицы, цикл
import * as T from 'three'; import {cl,mix,sm,V,time,rnd,makeSquirrel,backdrop,Balls,makeSnow} from './world.js'; import * as snd from './sound.js';
export const VER='3', $=i=>document.getElementById(i), wait=ms=>new Promise(r=>setTimeout(r,ms)), calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const X={mode:'load',shift:0,pan:0,W:0,H:0,game:null,cover:false,frames:0,shake:0};
export const WHITE=[1,1,1],GOLD=[1,.8,.28],PINK=[1,.36,.42],TEAL=[.45,.9,.7];
const TIER=[[2.5,16,8],[2,13,7],[1.7,10,6],[1.4,8,5],[1.15,6,4],[1,4,3]]; let tier=0,ren,ready=false,last=0,ft=0,fn=0; const stage=$('stage');
export const cam=new T.PerspectiveCamera(36,1,.1,160), scene=new T.Scene();
const GZ='DecompressionStream' in window;
export const get=(u,k)=>{const z=GZ&&k==='arrayBuffer';return fetch('assets/'+u+(z?'.gz':'')+'?v='+VER).then(r=>{if(!r.ok)throw new Error(u);return r[k]()}).then(b=>{if(!z)return b;const h=new Uint8Array(b,0,2);return h[0]===31&&h[1]===139?new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b})};
export const im=(u,s)=>new Promise((ok,no)=>new T.TextureLoader().load('assets/'+u+'?v='+VER,t=>{t.colorSpace=s?T.SRGBColorSpace:T.NoColorSpace;t.generateMipmaps=!!s;t.minFilter=s?T.LinearMipmapLinearFilter:T.LinearFilter;ok(t)},0,()=>no(new Error(u))));
export async function load(step){
  ren=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'}); ren.toneMapping=T.NeutralToneMapping; ren.toneMappingExposure=1.05; resize();
  const [meta,bin,n]=await Promise.all([step(get('belki.json','json')),step(get('belki.bin','arrayBuffer')),step(im('bg-n.webp')),step(Promise.all(['400 20px Yeseva One','600 20px Onest'].map(f=>document.fonts.load(f,'Наш 2026'))).catch(()=>0))]);
  X.meta=meta; X.bin=bin; X.env=envMap(); lights(); X.bgN=backdrop(n,1080/1460); X.bg=[X.bgN]; scene.add(X.bgN);
  X.she=makeSquirrel(meta[0],bin,X.env,16); X.he=makeSquirrel(meta[1],bin,X.env,16); X.ticket=makeTicket(); X.ticket.position.set(0,.74,.64); X.ticket.rotation.set(-.1,0,-.04); X.he.root.add(X.ticket); scene.add(X.she.root,X.he.root);
  X.fx=new Balls(300); X.fx.p=[]; scene.add(X.fx.mesh); X.sh=[blob(),blob()]; scene.add(...X.sh); X.snow=makeSnow(260,[-.6,-.2,-11],[6.6,6.6,-2.5]); scene.add(X.snow); ready=true}
// Пхукет грузится отдельно: фон бара и всё для байка
let phu=null; export const phuket=()=>phu||(phu=im('bg-b.webp').then(b=>{X.bgB=backdrop(b,1);X.bgB.visible=false;X.bg.push(X.bgB);scene.add(X.bgB)}).catch(e=>{phu=null;throw e}));
export function start(){view('home');ren.compile(scene,cam);frame(0);requestAnimationFrame(t=>{last=t;requestAnimationFrame(loop)})}
export const warm=()=>ren.compile(scene,cam);
function lights(){const h=new T.HemisphereLight('#fff','#fff',1);scene.add(h);X.L=[h];for(const p of[[-7,12,11],[9,6,-9],[4,3,14]]){const l=new T.DirectionalLight('#fff',1);l.position.set(...p);scene.add(l);X.L.push(l)}}
const MOOD={night:[['#a9baff',1.25,'#c98f8a'],['#dfe4ff',1.75],['#ffb066',2.6],['#ffcfa0',1.15]],eve:[['#c9b0ff',1.2,'#ff9a80'],['#ffd09a',2.35],['#c08aff',1.7],['#ffd2b8',.8]]};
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

/* сцены: home и dress зимой у домика, solo, duo и exchange вечером у моря, deal и road на улице */
const ROAD=m=>m==='deal'||m==='road', NIGHT=m=>m==='home'||m==='dress'||m==='load';
export const ground=()=>ROAD(X.mode)?0:-.13;
export function view(m){X.mode=m;const N=NIGHT(m),S=ROAD(m),{she,he}=X;X.bgN.visible=N;if(X.bgB)X.bgB.visible=!N&&!S;if(X.street)X.street.show(m);X.snow.visible=N;X.fx.p.length=0;X.ticket.visible=m==='solo'||m==='duo';X.shake=0;
  she.root.visible=m!=='solo'&&m!=='road';he.root.visible=m!=='road';she.cheer=he.cheer=0;she.root.rotation.set(0,.28,0);he.root.rotation.set(0,-.05,0);lit(N?'night':'eve');for(const q of[she,he]){q.warm=!N;q.parts.bn.visible=!!q.neck&&N}for(const s of X.sh)s.material.uniforms.c.value.set(N?'#23306e':S?'#241630':'#6a2a4c');
  if(X.bgB)X.bgB.material.uniforms.pal.value[0].z=calm?0:.17;X.shift=0;X.pan=0;X.lift=0;
  const put=(q,x,y,z,s)=>{q.bx=x;q.by=y;q.bz=z;q.bs=s;q.root.position.set(x,y,z);q.root.scale.setScalar(s)};
  if(m==='home'){put(she,2.55,-.13,-8.1,.66);put(he,3.62,-.13,-8.35,.68);he.root.rotation.y=-.2;X.shift=-.185;X.lift=.235}
  if(m==='solo')put(he,3.12,-.13,-8.4,1.42);
  if(m==='duo'){put(she,2.38,-.13,-8.1,1.02);put(he,3.86,-.13,-8.5,1.02);he.root.rotation.y=-.22}
  if(m==='exchange'){put(she,2.42,-.13,-8.1,.8);put(he,3.78,-.13,-8.5,.8);he.root.rotation.y=-.2;X.shift=-.27}
  if(m==='dress'){const q=X.who==='he'?he:she;she.root.visible=q===she;he.root.visible=q===he;put(q,q===she?3.4:3.0,-.13,-8.4,1.0);X.shift=-.215}
  if(m==='deal'){put(she,-1.18,0,1.9,.72);put(he,-.36,0,.7,.76);X.shift=-.17}
  if(m==='road')for(const s of X.sh)s.visible=false;
  resize()}
function mood(q,dt,t){q.happy=Math.max(0,q.happy-dt);q.blink-=dt;if(q.blink<-.13)q.blink=rnd(1.6,4.2);const he=q===X.he,closed=q.cheer>0||q.blink<0||q.happy>.25;q.face(closed,q.talk?Math.sin(t*19)>-.1:q.happy>0||q.cheer>0||(!q.sad&&(!he||Math.sin(t*.5)>-.3)))}
function frame(dt){const t=time.value,{she,he}=X,m=X.mode;
  if(X.game&&X.game.frame)X.game.frame(dt,t);
  // победный танец: прыжок с разворотом, потом подскоки
  const hop=q=>{if(q.cheer>0){q.cheer=Math.max(0,q.cheer-dt);const e=q.cL-q.cheer;q.spin=sm(0,.75,e-q.cd)*Math.PI*2;return e<q.cd?0:e<q.cd+.75?Math.sin((e-q.cd)/.75*Math.PI)*.95:Math.abs(Math.sin((e-q.cd-.75)*6.5))*.42}q.spin=0;return q.happy>0?Math.abs(Math.sin(q.happy*8))*.28:0};
  if(m!=='road'){he.root.position.y=he.by+hop(he);he.root.scale.y=he.bs*(1+.012*Math.sin(t*2.4));she.root.position.y=she.by+hop(she);she.root.scale.y=she.bs*(1-.012*Math.sin(t*2.4+1));const k=she.happy>0?2:.5,up=she.up=mix(she.up||0,she.cheer>0?1:0,Math.min(1,dt*9)),dr=m==='dress',de=m==='deal';she.uArm.value.set(-.25-.75*up+.2*Math.sin(t*(5+7*up))*k,.25+.75*up-.2*Math.sin(t*(5+7*up))*k,1);
    she.root.rotation.y=(dr?-.12+.25*Math.sin(t*.7)+(X.turn||0):de?.5:.28)+she.spin;he.root.rotation.y=(dr?.1+.25*Math.sin(t*.7)+(X.turn||0):m==='solo'?-.05:de?.62:-.2)+he.spin;she.uTail.value.set(0,0);she.look(0,.12,.05*Math.sin(t*1.6));he.look(he.talk?.05*Math.sin(t*6):.02*Math.sin(t*1.8),he.talk?.08*Math.sin(t*1.7):0,.05*Math.sin(t*(he.happy>0?9:1.4)));he.uArm.value.set(0,0,0);
    [she,he].forEach((q,i)=>{X.sh[i].visible=q.root.visible;X.sh[i].position.set(q.bx,q.by+.03,q.bz+.1);X.sh[i].scale.set(1.75*q.bs,.8*q.bs,1)});mood(she,dt,t);mood(he,dt,t)}
  drawFx(dt);
  for(const b of X.bg){const u=b.material.uniforms;u.a.value=X.W/X.H;u.sh.value.set(X.pan,X.shift+(X.lift||0))} ren.render(scene,cam)}
function loop(now){requestAnimationFrame(loop);const raw=(now-last)/1000;last=now;if(document.hidden||raw<=0||X.cover||X.hold)return;const dt=Math.min(.05,raw);time.value+=dt;
  if(raw<.25){ft+=raw;fn++;if(fn>=45){const a=ft/fn;ft=fn=0;if(a>.0215&&tier<TIER.length-1){tier++;quality()}}} X.frames++;if(X.game&&X.game.tick&&X.go){X.acc=(X.acc||0)+dt;while(X.acc>=1/120){X.game.tick(1/120);X.acc-=1/120}}frame(dt)}
X.once=(dt=.03,q)=>{if(q!==undefined){tier=q;quality()}time.value+=dt;frame(dt)}; // для проверок: один кадр
export function quality(){const q=TIER[tier],d=Math.min(devicePixelRatio||1,q[0]);ren.setPixelRatio(d);X.snow.material.uniforms.px.value=X.H*d*1.5;X.she.shells(q[1]);X.he.shells(q[1]);if(X.street)X.street.shells(X.mode==='deal'?q[1]:q[2])}
export function offset(){cam.setViewOffset(X.W,X.H,0,-X.shift*X.H,X.W,X.H)}
export function resize(){X.H=innerHeight;X.W=Math.min(innerWidth,Math.round(X.H*.75));stage.style.width=X.W+'px';stage.style.height=X.H+'px';stage.style.setProperty('--h',X.H+'px');if(!ren)return;ren.setSize(X.W,X.H,false);cam.aspect=X.W/X.H;const m=X.mode;cam.up.set(0,1,0);
  if(m==='road'){cam.fov=54;cam.position.set(0,4.2,6.6);cam.lookAt(0,.95,-7)}else if(m==='deal'){cam.fov=36;const k=cl(.56/cam.aspect,.8,1.25);cam.position.set(.3,2.2,12*k);cam.lookAt(-.02,1.3,0)}else{cam.fov=36;cam.position.set(2.6,2.35,1.3);cam.lookAt(3.05,1,-8.4)}cam.updateMatrixWorld();offset();if(ready)quality()}
addEventListener('resize',resize); document.addEventListener('visibilitychange',()=>{snd.sleep(document.hidden);last=performance.now()});
export {T,V,cl,mix,sm,rnd,time};
