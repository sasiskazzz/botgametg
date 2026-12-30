// Физика «схватил, потряс, бросил»: тела на плоскости экрана, маятник под пальцем, отскок, сплющивание с сохранением объёма.
// Мир:  W=world({x0,x1,floor,top}); W.add(тело); W.step(dt); W.grab(палец,тело,x,y); W.move(палец,x,y); W.drop(палец); W.on.land/bump — отклик.
// Герой: d=doll(q,W,{x,z,s}); d.pose=t=>набор как у drive; каждый кадр из X.pose: W.step(dt), d.update(dt,t). Из X.after: d.st, d.dizzy — для мимики. d.free() в конце.
import {X,V,cl,mix,sm} from './core.js'; import {heroShape} from './heroShape.js';
const H=1/240, G=13, TAU=Math.PI*2, norm=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
// тело: x,y — центр масс, a — наклон, c — круги [x,y,r] от центра, m — масса, e — упругость, gr — доля тяжести, up — сам держится ровно, lay — слой: разные слои не сталкиваются
export const body=o=>{const b={x:0,y:0,a:0,vx:0,vy:0,va:0,m:1,e:.42,mu:.6,gr:1,air:.12,up:0,lay:0,c:[[0,0,.3]],sq:0,sv:0,str:0,stv:0,ax:0,ay:0,ground:0,wl:0,rest:0,held:0,still:0,...o};b.R=Math.max(...b.c.map(q=>Math.hypot(q[0],q[1])+q[2]));b.I=o.I||b.m*(b.R*.62)**2;return b};
export function world(o){const W={B:[],P:new Map(),on:{},acc:0,floor:0,top:9,x0:-9,x1:9,...o};
  const kick=(b,rx,ry,jx,jy)=>{b.vx+=jx/b.m;b.vy+=jy/b.m;b.va+=(rx*jy-ry*jx)/b.I};
  // удар о стену или пол: n — куда отталкивает, p — точка касания от центра
  const wall=(b,rx,ry,nx,ny,pen,name)=>{b.x+=nx*pen*.8;b.y+=ny*pen*.8;const vx=b.vx-b.va*ry,vy=b.vy+b.va*rx,vn=vx*nx+vy*ny;if(ny>0)b.ground=.06;else b.wl=.08;if(vn>=0)return;const rn=rx*ny-ry*nx,k=1/b.m+rn*rn/b.I,j=-(1+(vn<-.9?b.e:0))*vn/k;kick(b,rx,ry,nx*j,ny*j);const tx=-ny,ty=nx,vt=vx*tx+vy*ty,rt=rx*ty-ry*tx,jt=cl(-vt/(1/b.m+rt*rt/b.I),-b.mu*j,b.mu*j);kick(b,rx,ry,tx*jt,ty*jt);const hit=-vn;if(hit>1.1){b.sv+=Math.min(9,hit*1.15)*(ny?1:-.6);W.on.land&&W.on.land(b,hit,name)}};
  const pair=(a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,R=a.R+b.R;if(dx*dx+dy*dy>R*R)return;const ca=Math.cos(a.a),sa=Math.sin(a.a),cb=Math.cos(b.a),sb=Math.sin(b.a);let best=null,bp=0;a.c.forEach((p,i)=>{const ax=ca*p[0]-sa*p[1],ay=sa*p[0]+ca*p[1];b.c.forEach((q,j)=>{const bx=cb*q[0]-sb*q[1],by=sb*q[0]+cb*q[1],ex=dx+bx-ax,ey=dy+by-ay,d=Math.hypot(ex,ey),pen=p[2]+q[2]-d,nx=d>1e-7?ex/d:1,ny=d>1e-7?ey/d:0;if(pen>bp){bp=pen;best=[nx,ny,ax+nx*p[2],ay+ny*p[2],bx-nx*q[2],by-ny*q[2],i,j]}})});if(!best)return;
    const[nx,ny,ax,ay,bx,by,i,j]=best,ia=a.still?.35/a.m:1/a.m,ib=b.still?.35/b.m:1/b.m,ja=a.still?0:1/a.I,jb=b.still?0:1/b.I,t=ia+ib,k=Math.min(.03,bp)*.6;const vx=b.vx-b.va*by-(a.vx-a.va*ay),vy=b.vy+b.va*bx-(a.vy+a.va*ax),vn=vx*nx+vy*ny;
    if(!a.still||Math.abs(nx)>.4){a.x-=nx*k*ia/t;if(!a.still)a.y-=ny*k*ia/t}if(!b.still||Math.abs(nx)>.4){b.x+=nx*k*ib/t;if(!b.still)b.y+=ny*k*ib/t}if(vn>=0)return;const ra=ax*ny-ay*nx,rb=bx*ny-by*nx,J=-(1+(vn<-1?Math.min(a.e,b.e)+.1:0))*vn/(ia+ib+ra*ra*ja+rb*rb*jb);
    // стоящего лёгкий толчок только качнёт, сильный сбивает с ног
    for(const[q,s,rx,ry]of[[a,-1,ax,ay],[b,1,bx,by]]){if(q.still){if(J/q.m>q.still)q.still=0;else{q.sway=(q.sway||0)+s*nx*J*.05;q.vx+=s*nx*J*.35/q.m;continue}}kick(q,rx,ry,s*nx*J,s*ny*J);q.rest=0}
    if(ny>.5)b.ground=.06;else if(ny<-.5)a.ground=.06;if(-vn>.8)W.on.bump&&W.on.bump(a,b,-vn,i,j,a.x+ax,a.y+ay)};
  const sub=()=>{for(const b of W.B){if(b.off)continue;if(b.still){b.vx*=Math.exp(-9*H);b.x+=b.vx*H;b.vy=b.va=0;continue}if(b.rest>.4&&!b.held)continue;const ox=b.vx,oy=b.vy;b.vy-=G*b.gr*H;let F=0;
      for(const g of W.P.values())if(g.b===b){const c=Math.cos(b.a),s=Math.sin(b.a),rx=c*g.x-s*g.y,ry=s*g.x+c*g.y,K=620*b.m,D=36*b.m;let fx=K*(g.tx-b.x-rx)-D*(b.vx-b.va*ry),fy=K*(g.ty-b.y-ry)-D*(b.vy+b.va*rx);const f=Math.hypot(fx,fy),mx=420*b.m;if(f>mx){fx*=mx/f;fy*=mx/f}F+=Math.min(f,mx);kick(b,rx,ry,fx*H,fy*H)}
      if(b.held&&b.up)b.va-=(norm(b.a)*b.up*60+b.va*b.up*9)*H;else if(b.fly)b.va-=(norm(b.a)*70+b.va*11)*H;const da=Math.exp(-(b.held?1.5:b.ground>0?3.2:.35)*H),dl=Math.exp(-b.air*H);b.va=cl(b.va*da,-16,16);b.vx=cl(b.vx*dl,-15,15);b.vy=cl(b.vy*dl,-17,15);
      b.stT=b.held?cl(F/(b.m*G)*.055,0,b.wl>0?.05:.24):0;b.wl-=H;b.ax=mix(b.ax,(b.vx-ox)/H,.04);b.ay=mix(b.ay,(b.vy-oy)/H,.04);b.x+=b.vx*H;b.y+=b.vy*H;b.a+=b.va*H;b.ground-=H;
      const c=Math.cos(b.a),s=Math.sin(b.a);for(const q of b.c){const rx=c*q[0]-s*q[1],ry=s*q[0]+c*q[1],r=q[2];let p;if((p=W.floor-(b.y+ry-r))>0)wall(b,rx,ry-r,0,1,p,'floor');if((p=W.x0-(b.x+rx-r))>0)wall(b,rx-r,ry,1,0,p,'wall');if((p=b.x+rx+r-W.x1)>0)wall(b,rx+r,ry,-1,0,p,'wall');if((p=b.y+ry+r-W.top)>0)wall(b,rx,ry+r,0,-1,p,'top')}
      b.rest=b.ground>0&&Math.abs(b.vx)+Math.abs(b.vy)+Math.abs(b.va)*.4<.16?b.rest+H:0;if(b.rest>.4)b.vx=b.vy=b.va=0}
    for(let i=0;i<W.B.length;i++)for(let j=i+1;j<W.B.length;j++){const a=W.B[i],b=W.B[j];if(a.off||b.off||a.lay!==b.lay||(a.still&&b.still)||a.pal===b||b.pal===a||(a.rest>.4&&b.rest>.4))continue;pair(a,b)}
    // пружины сплющивания и растяжения
    for(const b of W.B){b.sv+=(-260*b.sq-15*b.sv)*H;b.sq=cl(b.sq+b.sv*H,-.3,.42);b.stv+=(300*((b.stT||0)-b.str)-17*b.stv)*H;b.str=cl(b.str+b.stv*H,-.2,.34)}};
  W.add=b=>{W.B.push(b);return b};W.remove=b=>{W.B=W.B.filter(q=>q!==b);for(const[k,g]of W.P)if(g.b===b)W.drop(k)};
  W.step=dt=>{if(!Number.isFinite(dt)||dt<=0)return;W.acc=Math.min(.06,W.acc+dt);while(W.acc>=H){sub();W.acc-=H}};
  // взять телом за точку: дальше тело висит под пальцем
  W.grab=(id,b,x,y,lx,ly)=>{if(W.P.has(id))W.drop(id);const c=Math.cos(b.a),s=Math.sin(b.a),dx=x-b.x,dy=y-b.y;const g={b,x:lx??c*dx+s*dy,y:ly??-s*dx+c*dy,tx:x,ty:y};W.P.set(id,g);b.held++;b.rest=0;return g};
  W.move=(id,x,y)=>{const g=W.P.get(id);if(g){g.tx=cl(x,W.x0-.1,W.x1+.1);g.ty=cl(y,W.floor-.1,W.top)}return g};
  W.drop=id=>{const g=W.P.get(id);if(!g)return null;W.P.delete(id);const b=g.b;b.held=Math.max(0,b.held-1);const v=Math.hypot(b.vx,b.vy),m=9.5;if(v>m){b.vx*=m/v;b.vy*=m/v}return b};
  // ближайшее тело к точке; pad — запас под палец
  W.pick=(x,y,pad=.16,ok)=>{let r=null,rd=pad;for(const b of W.B){if(b.off||ok&&!ok(b))continue;const c=Math.cos(b.a),s=Math.sin(b.a);for(const q of b.pc||b.c){const d=Math.hypot(b.x+c*q[0]-s*q[1]-x,b.y+s*q[0]+c*q[1]-y)-q[2]+(b.bias||0);if(d<rd){rd=d;r=b}}}return r};
  return W}

const K=['x','y','z','rx','ry','rz','lx','ly','lz','hs'], q0=V(0,0,0), STAR=[[-.7,.45],[.7,.45],[-.34,-.3],[.34,-.3]];
/* Герой. Состояния: stand — стоит и делает позу, held — в пальцах, air — летит, down — лежит, up — встаёт */
export function doll(q,W,o){const s=o.s||.7,w=q===X.he?'he':'she',profile=heroShape(q),C=profile.center,REST=q.rig.CH.map(x=>[x.S.x,x.S.y,x.S.z]),shape=profile.circles,b=W.add(body({m:w==='he'?1.08:1,c:shape.map(([x,y,r])=>[x*s,(y-C)*s,r*s]),x:o.x,y:W.floor+C*s,still:2.6,e:.36,mu:.55,air:.1}));b.I=b.m*((w==='he'?.65:.69)*s)**2;const side=q===X.she?-1:1;
  // Пальцы цепляют реальные лапы и уши, а не невидимый старый пушистый хвост.
  const updatePick=()=>{b.pc=[...b.c,...q.rig.L.map((l,i)=>{const v=l.w>.002?l.H:l.c.H;return[v.x*s,(v.y-C)*s,(i<2?.16:.17)*s]})];if(profile.tail&&Math.abs(q.root.rotation.y)>.75){const [x,y,,r]=profile.tail;b.pc.push([x*s,(y-C)*s,r*s])}};updatePick();
  const d={q,b,s,w,cy:C,profile,z:o.z||-8.2,st:'stand',t:0,pose:null,sup:null,A:Object.fromEntries(K.map(n=>[n,0])),dizzy:0,walk:0,to:null,face:0,k:8,limb:null},L=[0,1,2,3].map(i=>({x:0,y:0,vx:0,vy:0,w:i<2?15:18})),T={x:0,y:0,vx:0,vy:0};b.doll=d;q.root.rotation.order='ZXY';q.calm=1;
  const root=()=>{const c=Math.cos(b.a),n=Math.sin(b.a);return[b.x+n*C*s,b.y-c*C*s]};
  const set=(st)=>{d.st=st;d.t=0;if(st==='stand'||st==='up'){}else b.still=0};
  // из позы в свободное тело: ничего не прыгает, наклон и сдвиг переходят в физику
  d.loose=st=>{if(d.st==='stand'){const p=q.root.position,A=d.A;b.a=A.rz;A.rz=0;const c=Math.cos(b.a),n=Math.sin(b.a);b.x=p.x-n*C*s;b.y=p.y+c*C*s;A.x=A.y=0}else if(d.st==='up'){b.vx=b.vy=b.va=0}b.a=norm(b.a);b.still=0;b.fly=0;b.rest=0;d.sup=null;d.to=null;set(st)};
  d.hold=()=>{if(d.st!=='held'){d.loose('held')}};
  // подпрыгнуть самому: настоящая дуга, в полёте держится ровно
  d.jump=(v=5.4,vx=0)=>{if(d.st!=='stand')return false;d.loose('air');b.vy=v;b.vx=vx;b.fly=1;b.sv-=3;return true};
  d.toss=(vx,vy,va=0)=>{d.loose('air');b.vx=vx;b.vy=vy;b.va=va};
  const land=()=>{const p=root();b.still=2.6;b.fly=0;b.vx*=.3;d.A.rz=norm(b.a);d.A.x=0;d.A.y=Math.max(0,p[1]-W.floor);b.x=p[0];b.y=W.floor+C*s;b.a=0;set('stand')};
  const rise=()=>{const v=Math.random()*3|0;d.rise={a:norm(b.a),y:b.y,v,T:[.6,.95,.75][v],hop:[.42,.12,.3][v]};b.vx=b.vy=b.va=0;b.still=2.6;set('up')};
  d.update=(dt,t)=>{d.t+=dt;d.dizzy=Math.max(0,d.dizzy-dt);const r=q.root,A=d.A,e=1-Math.exp(-dt*d.k),cx=W.floor;
    if(!b.still&&(d.st==='stand'||d.st==='up'))d.loose(b.held?'held':'air');if(b.held&&d.st!=='held')d.loose('held');if(d.st==='held'&&!b.held)set('air');
    if(d.st==='air'){if(b.ground>0&&b.vy<.6){const up=Math.abs(norm(b.a))<.42;if(up&&(b.fly||Math.abs(b.va)<2.4)&&b.vy>-1.2)land();else if(!up&&Math.abs(b.vx)<1.1&&Math.abs(b.va)<2.2)set('down')}}
    else if(d.st==='down'){if(b.ground<=-.12&&Math.abs(b.vy)>1)set('air');else if(d.t>(d.nap||.55)){d.nap=.4+Math.random()*.4;rise()}}
    const o=d.st==='stand'?(d.pose?d.pose(t,d):{}):{};
    if(d.st==='stand'){// опора: пол, стул или чужая голова
      let bx=b.x,by=W.floor,bz=d.z,ba=0;if(d.sup){const u=d.sup();if(!u){d.loose('air');b.vy=1.6;return d.update(0,t)}bx=u[0];by=u[1];ba=u[2]||0;bz=u[3]??bz;b.x=bx;b.y=by+C*s}
      let run=0;if(d.to!==null&&!d.sup){const dx=d.to-b.x,v=Math.min(Math.abs(dx),dt*2.7);b.x+=Math.sign(dx)*v;bx=b.x;run=Math.abs(dx)>.03?1:0;if(!run)d.to=null;else d.dir=Math.sign(dx)}d.walk+=(run-d.walk)*Math.min(1,dt*12);b.x=cl(b.x,W.x0+.5*s,W.x1-.5*s);if(!d.sup)bx=b.x;
      for(const n of K)A[n]+=((o[n]||0)-A[n])*(n==='ry'&&o.spin?1:e);b.sway=(b.sway||0)*Math.exp(-dt*5);
      r.position.set(bx+A.x,by+Math.max(A.y,d.sup?-9:0)+.05*d.walk*Math.abs(Math.sin(t*12)),bz+A.z);r.rotation.set(A.rx,A.ry+d.walk*(d.dir||0)*.9,A.rz+ba+cl(b.sway*3,-.35,.35)*Math.cos(t*11));q.uRun.value.set(.8*d.walk,t*12);q.uTail.value.x=T.x*=Math.exp(-dt*4);q.uTail.value.y=T.y*=Math.exp(-dt*4);
      {const z=Math.exp(-dt*7);for(const l of L){l.x*=z;l.y*=z}}if(d.walk<.5){const g=(i,h,hw)=>{if(h)q.rig.to(i,h[0],h[1],h[2],o.ho);else if(hw){r.updateMatrixWorld(true);r.worldToLocal(q0.set(hw[0],hw[1],hw[2]));q.rig.to(i,q0.x,q0.y,q0.z,o.ho)}};g(0,o.h0,o.w0);g(1,o.h1,o.w1);g(2,o.f0);g(3,o.f1)}}
    else if(d.st==='up'){const R=d.rise,k=cl(d.t/R.T),e2=k*k*(3-2*k),wig=R.v===1?(1-k)*Math.sin(d.t*26)*.12:0;b.a=R.a*(1-e2)+wig;b.y=mix(R.y,W.floor+C*s,e2)+R.hop*Math.sin(k*Math.PI);for(const n of K)A[n]*=1-e;const p=root();r.position.set(p[0]+A.x,Math.max(W.floor,p[1]),d.z+A.z);r.rotation.set(A.rx,A.ry,b.a);if(R.v===1){q.rig.to(0,-.4,.5,.5);q.rig.to(1,.4,.5,.5)}else{q.rig.to(0,-.85,1.3,.3);q.rig.to(1,.85,1.3,.3)}if(k>=1){b.a=0;b.sv+=3.2;d.A.rz=0;b.y=W.floor+C*s;set('stand')}}
    else{for(const n of K)A[n]*=1-e;const p=root();
      // лапы и хвост догоняют тело: сила в системе самого героя
      const c=Math.cos(b.a),n=Math.sin(b.a),ex=-b.ax*.055,ey=-1-b.ay/G,gx=cl(ex,-1.5,1.5),gy=cl(ey,-1.7,1.2),lx=c*gx+n*gy,ly=-n*gx+c*gy,f=cl(Math.hypot(gx,gy));const h=Math.min(dt,.05)/4;
      for(let z=0;z<4;z++){L.forEach((l,i)=>{const len=i<2?.72:.44,fl=(1-f)*.12*Math.sin(t*(17+i*2.3)+i*2),X_=lx*len*f+STAR[i][0]*(1-f*.62)+fl,Y_=ly*len*f+STAR[i][1]*(1-f)+fl;l.vx+=((X_-l.x)*l.w*l.w-l.vx*l.w*.62)*h;l.vy+=((Y_-l.y)*l.w*l.w-l.vy*l.w*.62)*h;l.x+=l.vx*h;l.y+=l.vy*h});T.vx+=((cl(lx*.62,-.95,.95)-T.x)*70-T.vx*5)*h;T.vy+=((cl(ly,-1,.2)*.22-T.y)*70-T.vy*6)*h;T.x+=T.vx*h;T.y+=T.vy*h}
      r.position.set(p[0]+A.x,p[1]+A.y,d.z+A.z);r.rotation.set(A.rx,A.ry,b.a);q.uTail.value.set(T.x,T.y);q.uRun.value.x=0;
      if(b.fly&&o)[[-.74,1.85,.25],[.74,1.85,.25],[-.42,.3,-.05],[.42,.3,.15]].forEach((p,i)=>q.rig.to(i,...(d.leap&&d.leap[i]||p)));else L.forEach((l,i)=>q.rig.to(i,REST[i][0]+l.x,Math.max(.02,REST[i][1]+l.y),REST[i][2]+.18,{fast:1}));
      if(d.limb){r.updateMatrixWorld(true);r.worldToLocal(q0.set(d.limb.g.tx,d.limb.g.ty,d.z+.12));q.rig.to(d.limb.i,q0.x,q0.y,q0.z,{fast:1})}
      q.look(.05+(b.fly?0:-.12*f),0,cl(-T.vx*.05-b.va*.05,-.4,.4)+(d.st==='down'?.1*Math.sin(t*9):0))}
    if(d.st==='stand'||d.st==='up')q.look(A.lx+.02*Math.sin(t*1.8+side),A.ly,A.lz+.02*Math.sin(t*1.5+side));
    // объём сохраняется: сплющило по высоте, раздало вширь
    const c=Math.cos(b.a),n=Math.sin(b.a),q2=b.sq,sy=(1+b.str)*(1-q2*c*c+.5*q2*n*n),sx=(1-q2*n*n+.5*q2*c*c)/Math.sqrt(1+b.str);r.scale.set(s*sx,s*sy,s/Math.sqrt(Math.max(.4,sx*sy)));if(q2&&d.st!=='stand'&&d.st!=='up'){const h=b.y-W.floor;if(h<1.1*s){const p=root(),k=1-q2*.55;r.position.y=W.floor+(b.y-W.floor)*k-c*C*s*sy+A.y;r.position.x=b.x+n*C*s*sy+A.x}}
    const hs=1+A.hs;q.HD.scale.setScalar(q.plush==='he'?cl(hs,.91,1.10):cl(hs,.68,1.3));updatePick()};
  // за что взяли: лапа тянется за пальцем, остальное — точкой хвата
  d.take=(id,x,y)=>{const r=q.root;r.updateMatrixWorld(true);r.worldToLocal(q0.set(x,y,d.z+.1));const lx=q0.x,ly=q0.y;let li=-1,bd=.25;q.rig.L.forEach((l,i)=>{const v=l.w>.002?l.H:l.c.H,e=Math.hypot(v.x-lx,v.y-ly);if(e<bd){bd=e;li=i}});d.hold();let g,part=ly>profile.faceY&&Math.abs(lx)<.66?'head':'belly';
    if(profile.ears.length&&ly>2.04&&Math.abs(lx)<.52)part='ear';
    if(profile.tail&&Math.abs(r.rotation.y)>.75){const p=V(...profile.tail.slice(0,3)).applyMatrix4(r.matrixWorld);if(Math.hypot(p.x-x,p.y-y)<.20*s)part='tail'}
    if(li>=0&&Math.abs(q.root.rotation.x)<.5){part=li<2?'paw':'foot';const l=q.rig.L[li],tip=l.w>.002?l.H:l.c.H;g=W.grab(id,b,x,y,tip.x*s,(tip.y-C)*s);d.limb={i:li,g,id}}else g=W.grab(id,b,x,y);d.part=part;g.part=part;return part};
  d.drop=id=>{if(d.limb&&d.limb.id===id)d.limb=null;W.drop(id)};
  d.free=()=>{W.remove(b);q.root.rotation.order='YXZ';q.root.rotation.set(0,0,0);q.HD.scale.setScalar(1);q.calm=0;q.rig.clear();q.uRun.value.set(0,0);q.uTail.value.set(0,0)};
  return d}
