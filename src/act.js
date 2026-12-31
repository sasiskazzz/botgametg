// Живой торг: у каждого своя сценка на каждую реплику, камера вздрагивает, над головами выскакивают комиксные слова.
// a.go({she,he,drv},сек) — кто что играет; a.pow(слово) — вспышка; a.come / a.leave — въезд с заносом и отъезд на заднем колесе
import {T,X,$,cam,V,burst,cl,mix,sm,rnd,calm,GOLD,WHITE,PINK} from './core.js'; import * as snd from './sound.js'; import {drive} from './poses.js'; import {mimic,unmimic} from './mimic.js'; import {road} from './world.js';
const S=Math.sin,A=Math.abs,q0=V(0,0,0),UP=(t,s=9)=>({h0:[-.62,1.6+.12*S(t*s),.25],h1:[.62,1.6-.12*S(t*s),.25]}),SM=[.88,.84,.86],DUST=[.85,.8,.85];
// f — гримаса, p(t — время сцены, e — от начала сценки, m — 1 у него, −1 у неё) — тело и лапы
const HERO={
  look:{p:t=>({ly:.12*S(t*.8),lz:.05*S(t*1.7)})},
  wave:{f:'smile',p:(t,e)=>({y:.16*A(S(t*7))*cl(1.6-e),h1:[.78+.16*S(t*13),1.55,.35],lz:.1*S(t*6)})},
  ask:{f:'smile',p:(t,e,m)=>({y:.1*A(S(t*8)),rz:-.05,ly:.2,h1:[.8,1.05+.1*S(t*9),.62],h0:[-.42,.8,.5]})},
  smug:{f:'smug',p:(t,e)=>({ly:-.15,lz:.12,rz:.05*S(t*4),y:.03*A(S(t*8)),h0:[-.6,.78,.32],h1:[.6,.78,.32]})},
  bid:{f:'mad',p:(t,e)=>({y:.3*S(cl(e/.35)*Math.PI),rx:.1*cl(e*4),ly:.25,h1:[.7,1.2+.14*A(S(t*11)),.72],h0:[-.6,.8,.3]})},
  beg:{f:'beg2',p:t=>({rx:.12,y:.05*A(S(t*9)),lz:.1*S(t*2.4),h0:[-.12,.95+.05*S(t*16),.85],h1:[.12,.95+.05*S(t*16),.85]})},
  shock:{f:'wow',p:(t,e)=>({y:.62*S(cl(e/.42)*Math.PI),x:-.26*sm(0,.3,e),rx:-.12*(1-sm(.5,1,e)),ry:.12*S(t*40)*(1-sm(0,.6,e)),...UP(t,22)})},
  fear:{f:'fear',p:(t,e)=>({x:-.22*sm(0,.25,e)+.018*S(t*55),rx:-.1,y:.02*A(S(t*30)),rz:.05,h0:[-.3,1.08,.72],h1:[.3,1.08,.72]})},
  think:{p:(t,e,m)=>({ly:.18*S(t*1.3)+m*.05,lz:.14*S(t*.9),h1:[.24,.96+.03*S(t*5),.72],h0:[-.36,.72,.5]})},
  sweat:{f:'fear',p:t=>({x:.02*S(t*34),y:.05*A(S(t*12)),h0:[-.34,1.02+.05*S(t*20),.7],h1:[.34,1.02-.05*S(t*20),.7]})},
  joy:{f:'joy',p:(t,e,m)=>({y:.5*A(S(t*6.4+(m>0?.7:0))),ry:sm(.1,.9,e)*Math.PI*2,rz:.09*S(t*6.4),...UP(t,17)})},
  love:{f:'love',p:t=>({y:.14*A(S(t*6)),rz:.08*S(t*3),h0:[-.18,.95,.8],h1:[.18,.95,.8]})},
  go:{f:'smug',p:(t,e)=>{const w=sm(0,.3,e)*(1-sm(1.35,1.7,e));return{x:-1.0*w,ry:-2.0*w,y:.12*A(S(t*11))*w,ly:e>.7&&e<1.4?.9:0,h0:[-.6,.8,.3+.2*S(t*11)*w],h1:[.6,.8,.3-.2*S(t*11)*w]}}},
  cry:{f:'cry',p:t=>({rx:.16,y:-.02,rz:.05*S(t*7),h0:[-.3,1.12+.04*S(t*15),.72],h1:[.3,1.12-.04*S(t*15),.72]})},
  rage:{f:'rage',p:t=>({y:.12*A(S(t*13)),rz:.07*S(t*13),ly:.2,h0:[-.62,.72+.2*A(S(t*13)),.42],h1:[.62,.72+.2*A(S(t*13+1.5)),.42]})},
  dizzy:{f:'dizzy',p:t=>({rz:.13*S(t*4),x:.09*S(t*4),lx:.05,lz:.16*S(t*4+1)})},
  bye:{f:'tongue',p:t=>({y:.22*A(S(t*8)),h1:[.8+.18*S(t*15),1.6,.3],lz:.12*S(t*8)})},
  cough:{f:'lemon',p:t=>({rx:.2*A(S(t*8)),x:-.08,h1:[.1,1.0,.82],h0:[-.75+.1*S(t*22),1.2,.5]})}};
// таксист: лицо, руки, тряска
const DRV={wave:{f:'smile',h1:t=>[.72+.16*S(t*12),1.62,.3],b:t=>.05*A(S(t*7))},shock:{f:'wow',h0:t=>[-.6,1.62,.2],h1:t=>[.6,1.62,.2],b:(t,e)=>.34*S(cl(e/.4)*Math.PI)},
  rage:{f:'rage',h0:t=>[-.6,1.1+.5*A(S(t*12)),.5],h1:t=>[.6,1.1+.5*A(S(t*12+1.4)),.5],b:t=>.11*A(S(t*17)),k:1},no:{f:'mad',h1:t=>[.3+.26*S(t*15),1.35,.75],b:t=>.03*A(S(t*15)),k:.4,ly:t=>.34*S(t*11)},
  ask:{f:'smug',h1:t=>[.5,1.28+.05*S(t*8),.72],b:t=>.03*A(S(t*6))},call:{f:'wow',h0:t=>[-.7,1.35+.2*S(t*13),.6],h1:t=>[.7,1.35+.2*S(t*13+1),.6],b:t=>.1*A(S(t*13))},
  joy:{f:'joy',h0:t=>[-.6,1.6+.12*S(t*16),.2],h1:t=>[.6,1.6-.12*S(t*16),.2],b:t=>.2*A(S(t*8)),k:.3},cry:{f:'cry',h0:t=>[-.26,1.3,.62],h1:t=>[.26,1.3,.62],b:()=>0},sulk:{f:'grump',b:t=>.02*A(S(t*9)),ly:t=>-.25+.1*S(t*2)}};
export function acting(D,W){const now={she:null,he:null,drv:null};let T0=0,tr=0,zo=0,zt=0,px=0,sus=0,hot=0,box=null,T_=[];const later=(f,ms)=>T_.push(setTimeout(()=>on&&f(),ms));let on=true;
  const sway=()=>D.drv?D.tuk:W.bike;
  const a={
    go(o,s=1.5){for(const k in o)now[k]=o[k]?{n:o[k],t:T0,s}:null},
    hit(k=1){if(!calm)tr=Math.min(1.2,tr+k)}, zoom(k,x=0){zt=k;px=x}, bump(k=1){sus=Math.max(sus,k)}, hot(k){hot=k}, later,
    pow(s,c='',x=36,y=24){const b=document.createElement('div');b.className='pow '+c;b.style.left=x+'%';b.style.top=y+'%';b.style.setProperty('--r',rnd(-9,9)+'deg');b.innerHTML='<i></i><b></b>';b.lastChild.textContent=s;$('stage').appendChild(b);setTimeout(()=>b.remove(),1150)},
    // въезд издалека: виляет по дороге, сигналит, в конце заносит и качает на тормозах
    come(o,H){const far=!!D.tuk&&o===D.tuk;return new Promise(ok=>{D.mv={k:'in',o,H,far,t:0,T:far?2.1:1.45,ok};if(far){for(const m of[150,620,1050])later(()=>{snd.horn();a.pow('БИП!','y',[62,48,66][(m/450)|0],[27,20,24][(m/450)|0])},m);later(()=>a.go({she:'shock',he:'shock'},1.6),820)}later(()=>{snd.skid();a.pow('СКРИ-И-ИП!','w',60,40)},far?1520:900)})},
    leave(o,H,G){return new Promise(ok=>{D.mv={k:'out',o,H,G,t:0,T:1.55,ok};snd.motor(1);later(()=>{snd.skid();a.hit(.5)},380);later(()=>a.pow('ВЖ-Ж-ЖУХ!','w',58,38),450)})},
    frame(dt,t){T0=t;const em={};for(const[k,q,m]of[['she',X.she,-1],['he',X.he,1]]){let n=now[k];if(n&&t-n.t>n.s)n=now[k]=null;const b=HERO[n?n.n:D.tick?D.pat<.35?'sweat':'think':'look'];em[k]=b.f||null;q.act=[b,n?t-n.t:0,m]}X.emo=em;
      const mv=D.mv;if(mv){mv.t=Math.min(1,mv.t+dt/mv.T);const o=mv.o,p=o.position,k=mv.t,[hx,hz,hy]=mv.H;let yaw,pit=0,rol=0,up=0;
        if(mv.k==='in'){if(mv.far){const e=1-(1-k)**2.1;p.z=mix(-27,hz,e);const w=(1-e)*S(k*13);p.x=mix(.2,hx,sm(0,1,e))+w*1.5;const s=sm(.7,.86,k),b=sm(.86,1,k);yaw=mix(mix(.75*Math.cos(k*13)*(1-e),-1.25,s),hy,b);rol=-.13*S(k*13)*(1-e)+.16*s*(1-b);pit=.1*s*(1-b)}
            else{const e=1-(1-k)**2.6;p.x=mix(6.4,hx,e);p.z=mix(.6,hz,e);const s=sm(.55,.75,k),b=sm(.75,1,k);yaw=mix(mix(-1.35,-1.75,s),hy,b);rol=.14*s*(1-b);pit=.12*s*(1-b)}
          if(k>.62&&p.z>-9&&Math.random()<dt*60)burst(p.x+rnd(-.6,.6),.15,p.z+rnd(-.5,.6),1,{c:DUST,s:.9,up:1.1,g:-.1,r:1.7,L:.9})}
        else{const g=mv.G,q=sm(0,.24,k),e=cl((k-.24)/.76)**2;p.x=mix(hx,g[0],e)-.22*q*(1-cl((k-.24)*8))+.03*S(t*60)*(1-e);p.z=mix(hz,g[1],e);yaw=mix(hy,g[2],sm(.2,.55,k));pit=-.42*S(cl((k-.2)/.7)*Math.PI);up=.75*A(S(pit));if(Math.random()<dt*70)burst(p.x-.5+rnd(-.4,.4),.15,p.z+rnd(-.3,.3),1,{c:SM,s:1,vx:-1,up:1.2,g:-.3,r:1.9,L:1})}
        p.y=up+.025*A(S(t*34));o.rotation.set(pit,yaw,rol,'YXZ');if(k>=1){D.mv=null;p.y=0;if(mv.k==='in'){sus=1;a.hit(.8);snd.thud();for(let i=0;i<14;i++)burst(p.x+rnd(-.9,.9),.12,p.z+.6,1,{c:DUST,s:1.6,up:1.3,g:1,r:1.7,L:.8})}mv.ok()}}
      // подвеска: после тормозов и криков качается и затихает
      else if(sway()){const o=sway();sus*=Math.exp(-dt*2.6);o.rotation.x=.11*sus*S(t*15);o.rotation.z=.035*sus*S(t*19);o.position.y=.06*sus*A(S(t*15))+(D.drv?.012*A(S(t*30)):0)}
      if(D.drv){const z=D.tuk.position.z-cam.position.z,z1=-1.5-cam.position.z;/* дорога на экране прогибается вдаль, водитель держится за кабину */D.drv.root.position.y=.43+road.bend.value.y*(z*z-z1*z1)/.8}
      if(hot>0){hot-=dt;if(Math.random()<dt*46){D.cat.HD.getWorldPosition(q0);const s=Math.random()<.5?-1:1;burst(q0.x+s*.4,q0.y+.4,q0.z,1,{c:Math.random()<.3?[1,.45,.3]:WHITE,s:.9,vx:s*1.5,up:1.8,g:-.6,r:1.6,L:.9})}}
      // камера: наезд и дрожь
      tr=Math.max(0,tr-dt*1.7);zo=mix(zo,calm?zt*.4:zt,1-Math.exp(-dt*5));const k=cl(.56/cam.aspect,.8,1.25),q=tr*tr*.09;cam.position.x=.3+px*zo*3+q*S(t*47);cam.position.y=2.2+q*S(t*61+1);cam.position.z=12*k;cam.rotation.z=q*.16*S(t*39);const f=36*(1-zo);if(A(cam.fov-f)>.02){cam.fov=f;cam.updateProjectionMatrix()}},
    // тело героев: после того, как core поставил их на места
    pose(dt,t){for(const q of[X.she,X.he])if(q.act){const[b,e,m]=q.act;drive(q,b.p(t,e,m),dt,13)}},
    // таксист поверх обычной мимики
    driver(dt,t,c,base){let n=now.drv;if(n&&t-n.t>n.s)n=now.drv=null;const b=n&&DRV[n.n],e=n?t-n.t:0;const r=c.rig;if(c===W.cat){r.to(2,-.43,.24,.35);r.to(3,.43,.24,.35)}const h=(i,f)=>f?r.to(i,...f(t,e)):c===W.cat&&r.to(i,i?.43:-.43,.93,.53);h(0,b&&b.h0);h(1,b&&b.h1);r.solve(dt);if(b){c.root.position.y+=b.b(t,e)*(c===W.cat?.7:.4);if(b.k)a.bump(b.k*.55);const y=b.ly?b.ly(t):.1*S(t*6);c.look(b.f==='cry'?.18:-.04,(c===W.cat?0:-.2)+y,.09*S(t*(b.k?21:5)))}mimic(c,b?b.f:null,t,dt);a.last=c;c.flexDetails?.()},
    end(){on=false;T_.forEach(clearTimeout);X.emo=null;X.pose=null;for(const q of[X.she,X.he]){q.act=null;q.A=null}for(const c of[W.cat,...W.walk])if(c.mm){mimic(c,null,0);unmimic(c)}{const r=W.cat.rig;r.to(0,-.43,.93,.53);r.to(1,.43,.93,.53);r.to(2,-.43,.24,.35);r.to(3,.43,.24,.35);r.snap();r.solve(1);const w=W.walk[0].rig;w.clear();w.solve(1)}W.bike.rotation.z=W.bike.rotation.x=0;cam.rotation.z=0;document.querySelectorAll('.pow').forEach(e=>e.remove())}};return a}
