// Руки и ноги, которые гнутся: веса считаются при загрузке, кости двигает простая обратная кинематика
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// цепочки покоя: точка и толщина. Порядок: левая рука, правая рука, левая нога, правая нога (лево — где x меньше нуля)
const ARM={she:[[[-.2,1,.02,.1],[-.46,.9,.1,.098],[-.72,.98,.2,.09],[-.88,1.2,.25,.062]],[[.2,1,.03,.1],[.48,.88,.14,.098],[.72,.92,.3,.088],[.88,1.13,.36,.062]]],he:[[[-.2,1,.02,.1],[-.5,.86,.12,.095],[-.56,.66,.34,.085],[-.44,.7,.56,.06]],[[.2,1,.03,.1],[.5,.86,.12,.095],[.56,.66,.34,.085],[.44,.7,.56,.06]]]};
const LEG={she:[[[-.19,.5,.02,.19],[-.42,.42,.14,.175],[-.5,.22,.08,.095],[-.52,.1,.03,.08]],[[.19,.5,.02,.19],[.43,.43,.16,.175],[.52,.22,.1,.095],[.54,.1,.05,.08]]],he:[[[-.17,.46,.02,.18],[-.24,.34,.08,.16],[-.23,.18,.04,.09],[-.23,.09,0,.08]],[[.17,.46,.02,.18],[.24,.34,.08,.16],[.23,.18,.04,.09],[.23,.09,0,.08]]]};
const run=c=>{const s=[0];for(let i=1;i<c.length;i++)s.push(s[i-1]+Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1],c[i][2]-c[i-1][2]));return s};
export function chains(w){return [...ARM[w],...LEG[w]].map((c,i)=>{const s=run(c),L=s[3],arm=i<2,e=arm?L*.46:s[1]+.02,k=s.findIndex(v=>v>=e),f=(e-s[k-1])/(s[k]-s[k-1]),E=V(...[0,1,2].map(j=>c[k-1][j]+(c[k][j]-c[k-1][j])*f)),S=V(...c[0].slice(0,3)),H=V(...c[3].slice(0,3));return{c,s,L,arm,e,S,E,H,a:S.distanceTo(E),b:E.distanceTo(H)}})}
// веса вершин: плечо, локоть, бедро, колено. Считаем путь по поверхности от ладони и ступни, поэтому живот за рукой не тянется
export function weigh(pos,nor,n,sc,lo,CH,idx,ni){const P=new Float32Array(n*3),W=new Float32Array(n*4);for(let i=0;i<n;i++)for(let j=0;j<3;j++)P[i*3+j]=pos[i*4+j]/65535*sc+lo[j];
  const deg=new Uint32Array(n+1);for(let t=0;t<ni;t++)deg[idx[t]+1]+=2;for(let i=0;i<n;i++)deg[i+1]+=deg[i];const adj=new Uint32Array(ni*2),at=deg.slice();for(let t=0;t<ni;t+=3)for(let a=0;a<3;a++){const i=idx[t+a],j=idx[t+(a+1)%3];adj[at[i]++]=j;adj[at[j]++]=i}
  const D=new Float32Array(n);CH.forEach((q,ci)=>{D.fill(9);let b=0,bd=9;for(let i=0;i<n;i++){const d=Math.hypot(P[i*3]-q.H.x,P[i*3+1]-q.H.y,P[i*3+2]-q.H.z);if(d<bd){bd=d;b=i}}const lim=q.L*1.25,Q=[[b]],st=.02;D[b]=0;
    for(let k=0;k<Q.length;k++){const l=Q[k];if(!l)continue;for(let u=0;u<l.length;u++){const i=l[u];if(Math.floor(D[i]/st)<k)continue;for(let e=deg[i];e<deg[i+1];e++){const j=adj[e],d=D[i]+Math.hypot(P[i*3]-P[j*3],P[i*3+1]-P[j*3+1],P[i*3+2]-P[j*3+2]);if(d<D[j]-1e-4&&d<lim){D[j]=d;const c=Math.floor(d/st);(Q[c]=Q[c]||[]).push(j)}}}}
    const o=q.arm?0:2,L=q.L,g0=L-q.e;for(let i=0;i<n;i++){const g=D[i];if(g>8)continue;const w=q.arm?1-sm(L*.8,L*1.1,g):1-sm(L*.8,L*1.2,g),k=1-sm(g0-.08,g0+.08,g);if(w>W[i*4+o]){W[i*4+o]=w;W[i*4+o+1]=Math.min(w,w*k)}}});
  const nb=new Float32Array(n*4);for(let r=0;r<4;r++){nb.fill(0);for(let i=0;i<n;i++){const c=deg[i+1]-deg[i];if(!c)continue;for(let e=deg[i];e<deg[i+1];e++)for(let k=0;k<4;k++)nb[i*4+k]+=W[adj[e]*4+k]/c}for(let i=0;i<n*4;i++)W[i]=W[i]*.4+nb[i]*.6}
  for(let i=0;i<n;i++){const a=W[i*4]+W[i*4+2];if(a>1)for(let k=0;k<4;k++)W[i*4+k]/=a}return pack(W)}
const pack=W=>{const O=new Uint8Array(W.length);for(let i=0;i<W.length;i++)O[i]=Math.round(cl(W[i])*255);return O};
// одежда повторяет вес ближайшей точки тела
export function copyW(pos,n,sc,lo,B){const S=.12,key=(x,y,z)=>(Math.floor(x/S)+50)*10000+(Math.floor(y/S)+50)*100+Math.floor(z/S)+50,G=B.grid||(B.grid=(()=>{const g=new Map();for(let i=0;i<B.n;i++){const k=key(...[0,1,2].map(j=>B.pos[i*4+j]/65535*B.sc+B.lo[j]));let a=g.get(k);if(!a)g.set(k,a=[]);a.push(i)}return g})()),O=new Uint8Array(n*4),p=[0,0,0];
  for(let i=0;i<n;i++){for(let j=0;j<3;j++)p[j]=pos[i*4+j]/65535*sc+lo[j];let sw=0;const w=[0,0,0,0];for(let dx=-1;dx<2;dx++)for(let dy=-1;dy<2;dy++)for(let dz=-1;dz<2;dz++){const a=G.get(key(p[0]+dx*S,p[1]+dy*S,p[2]+dz*S));if(a)for(const v of a){const d=(B.pos[v*4]/65535*B.sc+B.lo[0]-p[0])**2+(B.pos[v*4+1]/65535*B.sc+B.lo[1]-p[1])**2+(B.pos[v*4+2]/65535*B.sc+B.lo[2]-p[2])**2,q=1/(d*d+1e-7);sw+=q;for(let k=0;k<4;k++)w[k]+=B.W[v*4+k]*q}}if(sw)for(let k=0;k<4;k++)O[i*4+k]=w[k]/sw}return O}
// ладонь: у каждой лапы своё направление пальцев d и сторона ладони n в позе покоя
const PALM={she:[[.407,-.276,.871],[-.408,-.313,.857]],he:[[.912,-.011,-.41],[-.929,-.041,-.368]]}, S0=.1;
const q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),q4=new T.Quaternion(),q5=new T.Quaternion(),m=new T.Matrix4(),t1=V(0,0,0),t2=V(0,0,0),t3=V(0,0,0),t4=V(0,0,0),t5=V(0,0,0),t6=V(0,0,0),t7=V(0,0,0);
const bone=(M,to,q,from,k)=>{M.makeRotationFromQuaternion(q);if(k!==1)M.scale(t4.set(k,k,k));m.makeTranslation(-from.x,-from.y,-from.z);M.multiply(m);M.elements[12]+=to.x;M.elements[13]+=to.y;M.elements[14]+=to.z};
// голова и туловище для лап твёрдые: точку изнутри выталкиваем наружу по кратчайшему пути
const SOLID=[[0,1.5,.08,.69,.5,.57],[0,.62,0,.41,.54,.34]];
const out=(p,r)=>{let hit=0;for(const[x,y,z,a,b,c]of SOLID){const A=a+r,B=b+r,C=c+r;t7.set((p.x-x)/A,(p.y-y)/B,(p.z-z)/C);const d=t7.length();if(d>=1||d<1e-4)continue;hit=1;t7.set(t7.x/A,t7.y/B,t7.z/C+.25/C).normalize();for(let k=0,h=.02;k<40;k++){p.addScaledVector(t7,h);if(((p.x-x)/A)**2+((p.y-y)/B)**2+((p.z-z)/C)**2>=1)break}}return hit};
// цели в координатах модели; w сам плавно растёт и гаснет
export function makeRig(who){const CH=chains(who),B={value:Array.from({length:8},()=>new T.Matrix4())},on={value:0},L=CH.map((c,i)=>({c,i,w:0,tw:0,t:c.H.clone(),g:c.H.clone(),p:V(0,0,0),H:c.H.clone(),P:c.H.clone(),hd:null,k:0,Q:new T.Quaternion(),av:V(0,0,0)}));
  const D=[0,1].map(i=>t1.subVectors(CH[i].H,V(...CH[i].c[2].slice(0,3))).normalize().clone()),N=[0,1].map(i=>{const n=V(...PALM[who][i]);return n.addScaledVector(D[i],-n.dot(D[i])).normalize()}),F0=[0,1].map(i=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(D[i],N[i],V(0,0,0).crossVectors(D[i],N[i]))).invert());
  const HU={uHp:{value:[CH[0].H,CH[1].H]},uHd:{value:D},uHn:{value:N},uHq:{value:[new T.Vector4(0,0,0,1),new T.Vector4(0,0,0,1)]},uHt:{value:new T.Vector2()},uHc:{value:new T.Vector2()}};
  // поставить запястье в точку W: считает плечо, локоть и кость предплечья (поворот остаётся в q2)
  const place=(l,W,M1,M2)=>{const{c,i}=l,H=l.H.copy(W),d=t1.subVectors(H,c.S);let D=d.length(),k1=1;const mx=(c.a+c.b)*.985;if(D>mx){k1=Math.min(1.35,D/mx);if(D>mx*1.35)D=mx*1.35;d.setLength(D);H.copy(c.S).add(d)}const a=c.a*k1,b=c.b*k1;D=Math.max(D,Math.abs(a-b)+.02);d.normalize();
    const x=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-x*x)),s=i%2?1:-1,P=t2;if(l.pole)P.set(l.pole[0]*s,l.pole[1],l.pole[2]);else c.arm?P.set(s*.9,-.8,-.25):P.set(s*.5,.35,1);P.addScaledVector(d,-P.dot(d)).normalize();
    const E=t3.copy(c.S).addScaledVector(d,x).addScaledVector(P,h);q1.setFromUnitVectors(t1.subVectors(c.E,c.S).normalize(),t2.subVectors(E,c.S).normalize());bone(M1,c.S,q1,c.S,k1);q2.setFromUnitVectors(t1.subVectors(c.H,c.E).normalize(),t2.subVectors(H,E).normalize());bone(M2,E,q2,c.E,1)};
  // повернуть кисть к предмету: a — ось, вокруг которой смыкаются пальцы, n — куда смотрит ладонь
  const aim=l=>{const i=l.i,h=l.hd,n=t1,a=t2,d=t3;if(!h)return q4.identity();const n1=t5.copy(N[i]).applyQuaternion(q2),a1=t6.crossVectors(D[i],N[i]).applyQuaternion(q2);a.copy(h.a);if(h.n){n.copy(h.n);a.addScaledVector(n,-a.dot(n))}else{n.copy(n1).addScaledVector(a,-n1.dot(a));if(n.lengthSq()<.02)n.set(0,0,1).addScaledVector(a,-a.z)}a.normalize();n.normalize();if(a.dot(a1)<0)a.negate();d.crossVectors(n,a);
    return q4.copy(q2).invert().multiply(q3.setFromRotationMatrix(m.makeBasis(d,n,a))).multiply(F0[i])};
  const palm=(l,M2,o)=>{const i=l.i;return o.copy(D[i]).multiplyScalar(S0).addScaledVector(N[i],l.R||.09).applyQuaternion(l.Q).add(CH[i].H).applyMatrix4(M2)};
  const R={B,on,L,CH,HU,sp:9,palm,
    // i: 0 левая рука, 1 правая, 2 левая нога, 3 правая; pole — куда смотрит локоть или колено; pal — цель для ладони, а не для запястья; in — можно касаться себя
    to(i,x,y,z,o){const l=L[i];if(l.w<.001)l.g.set(x,y,z);l.t.set(x,y,z);l.tw=o&&o.w!==undefined?o.w:1;l.pole=o&&o.pole;l.fast=o&&o.fast;l.pal=o&&o.pal;l.free=o&&o.in},
    snap(){for(const l of L){l.w=l.tw;l.g.copy(l.t)}},
    clear(){for(const l of L){l.tw=0;l.w=0;l.hd=null;l.k=0;l.Q.identity()}HU.uHc.value.set(0,0);HU.uHt.value.set(0,0);for(const q of HU.uHq.value)q.set(0,0,0,1);on.value=0},
    solve(dt){let any=0;const k=Math.min(1,dt*R.sp),A=[];for(const l of L){l.w+=(l.tw-l.w)*k;if(l.w<.002)l.w=0;l.g.lerp(l.t,l.fast?1:Math.min(1,k*1.6));l.tw=0;const{c,i}=l,M1=B.value[i*2],M2=B.value[i*2+1];if(!l.w){M1.identity();M2.identity();l.hd=null;l.k=0;if(c.arm){l.Q.identity();HU.uHc.value.setComponent(i,0);HU.uHt.value.setComponent(i,0);HU.uHq.value[i].set(0,0,0,1);l.H.copy(c.H);palm(l,M2,l.P)}continue}any=1;
        if(!c.arm){place(l,t6.copy(c.H).lerp(l.g,l.w),M1,M2);continue}
        A.push(l);const h=l.hd,G=l.g,W=l.W||(l.W=V(0,0,0));l.R=h?h.r+.04:.09;W.copy(c.H).lerp(G,l.w);l.e=1-Math.exp(-dt*14);place(l,W,M1,M2);l.Q.slerp(aim(l),h&&l.fresh?1:l.e);l.fresh=0;
        if(l.pal)for(let z=0;z<4;z++){W.add(t5.copy(G).sub(palm(l,M2,l.P)).multiplyScalar(l.w));place(l,W,M1,M2);l.Q.copy(aim(l))}
        // лапа не проходит сквозь свою голову и живот
        if(!l.free)for(let z=0;z<3;z++){const p=palm(l,M2,l.P),q=l.o1||(l.o1=V(0,0,0)),w=l.o2||(l.o2=V(0,0,0));q.copy(p);let f=out(q,h?.05:.07);q.sub(p);w.copy(l.H);f|=out(w,.06);w.sub(l.H);if(!f)break;W.add(q.lengthSq()>w.lengthSq()?q:w);place(l,W,M1,M2);if(h)l.Q.copy(aim(l))}
        palm(l,M2,l.P)}
      // и лапы не проходят друг сквозь друга
      if(A.length===2&&!(A[0].pal&&A[1].pal))for(let z=0;z<3;z++){const[a,b]=A,d=t5.subVectors(b.P,a.P),n=d.length();if(n>.17)break;if(d.x<.02)d.x=.02;d.setLength((.18-n)*.5);const u=d.clone();a.W.sub(u);b.W.add(u);for(const l of A){place(l,l.W,B.value[l.i*2],B.value[l.i*2+1]);palm(l,B.value[l.i*2+1],l.P)}}
      for(const l of A){const i=l.i,h=l.hd;l.k+=((h?h.k??1/l.R:0)-l.k)*l.e;l.hd=null;
        const Q=l.Q,dd=D[i],pr=Q.x*dd.x+Q.y*dd.y+Q.z*dd.z;let a=2*Math.atan2(pr,Q.w);if(a>Math.PI)a-=2*Math.PI;if(a<-Math.PI)a+=2*Math.PI;q5.setFromAxisAngle(dd,a).invert();q5.premultiply(Q);if(q5.w<0)q5.set(-q5.x,-q5.y,-q5.z,-q5.w);HU.uHq.value[i].set(q5.x,q5.y,q5.z,q5.w);HU.uHt.value.setComponent(i,a);HU.uHc.value.setComponent(i,l.k)}
      on.value=any;return any}};return R}
export const RIGV=`attribute vec4 aW;uniform mat4 uB[8];uniform float uRig;uniform vec3 uHp[2],uHd[2],uHn[2];uniform vec4 uHq[2];uniform vec2 uHt,uHc;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
// пальцы сгибаются дугой, кисть поворачивается в запястье, скрутка расходится по предплечью
void paw(inout vec3 P,inout vec3 N,vec4 w){if(uRig<.5||w.y<.02)return;int i=P.x>=0.?1:0;float k=i==1?uHc.y:uHc.x,tw=i==1?uHt.y:uHt.x;vec3 D=i==1?uHd[1]:uHd[0],n=i==1?uHn[1]:uHn[0],H=i==1?uHp[1]:uHp[0],q=P-H;vec4 Q=i==1?uHq[1]:uHq[0];float s=dot(q,D);
 if(k>.01&&s>.1){float t=min(k*(s-.1),2.75),h=dot(q,n),R=1./k,c=cos(t),S=sin(t),a=dot(N,D),b=dot(N,n);q+=D*(.1+(R-h)*S-s)+n*(R-(R-h)*c-h);N+=D*(a*c-b*S-a)+n*(a*S+b*c-b);}
 float g=tw*smoothstep(-.34,-.02,s)*.5;vec4 A=vec4(D*sin(g),cos(g)),B=normalize(mix(vec4(0.,0.,0.,1.),Q,smoothstep(-.08,.05,s)));P=H+qrot(B,qrot(A,q));N=qrot(B,qrot(A,N));}`;
export const RIGM=`mat4 rg=mat4(1.);if(uRig>.5){bool rt=position.x*uS+uLo.x>=0.;mat4 I=mat4(1.);mat4 a1=rt?uB[2]:uB[0],a2=rt?uB[3]:uB[1],l1=rt?uB[6]:uB[4],l2=rt?uB[7]:uB[5];float wa=max(0.,1.-aW.x-aW.z);rg=I*wa+a1*(aW.x-aW.y)+a2*aW.y+l1*(aW.z-aW.w)+l2*aW.w;}`;
