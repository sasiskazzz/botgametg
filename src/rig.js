// Руки и ноги, которые гнутся: веса считаются при загрузке, кости двигает простая обратная кинематика
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// цепочки покоя: точка и толщина. Порядок: левая рука, правая рука, левая нога, правая нога (лево — где x меньше нуля)
const ARM={she:[[[-.2,1,.02,.1],[-.46,.9,.1,.098],[-.72,.98,.2,.09],[-.88,1.2,.25,.062]],[[.2,1,.03,.1],[.48,.88,.14,.098],[.72,.92,.3,.088],[.88,1.13,.36,.062]]],he:[[[-.2,1,.02,.1],[-.5,.86,.12,.095],[-.56,.66,.34,.085],[-.44,.7,.56,.06]],[[.2,1,.03,.1],[.5,.86,.12,.095],[.56,.66,.34,.085],[.44,.7,.56,.06]]]};
const LEG={she:[[[-.19,.5,.02,.19],[-.42,.42,.14,.175],[-.5,.22,.08,.095],[-.52,.1,.03,.08]],[[.19,.5,.02,.19],[.43,.43,.16,.175],[.52,.22,.1,.095],[.54,.1,.05,.08]]],he:[[[-.17,.46,.02,.18],[-.24,.34,.08,.16],[-.23,.18,.04,.09],[-.23,.09,0,.08]],[[.17,.46,.02,.18],[.24,.34,.08,.16],[.23,.18,.04,.09],[.23,.09,0,.08]]]};
const run=c=>{const s=[0];for(let i=1;i<c.length;i++)s.push(s[i-1]+Math.hypot(c[i][0]-c[i-1][0],c[i][1]-c[i-1][1],c[i][2]-c[i-1][2]));return s};
export function chains(w,custom){return (custom||[...ARM[w],...LEG[w]]).map((c,i)=>{const s=run(c),L=s[3],arm=i<2,e=arm?L*.46:s[1]+.02,k=s.findIndex(v=>v>=e),f=(e-s[k-1])/(s[k]-s[k-1]),E=V(...[0,1,2].map(j=>c[k-1][j]+(c[k][j]-c[k-1][j])*f)),S=V(...c[0].slice(0,3)),H=V(...c[3].slice(0,3));return{c,s,L,arm,e,S,E,H,a:S.distanceTo(E),b:E.distanceTo(H)}})}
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
const q1=new T.Quaternion(),q2=new T.Quaternion(),m=new T.Matrix4(),t1=V(0,0,0),t2=V(0,0,0),t3=V(0,0,0),t4=V(0,0,0),t5=V(0,0,0),t6=V(0,0,0),t7=V(0,0,0);
const bone=(M,to,q,from,k)=>{M.makeRotationFromQuaternion(q);if(k!==1)M.scale(t4.set(k,k,k));m.makeTranslation(-from.x,-from.y,-from.z);M.multiply(m);M.elements[12]+=to.x;M.elements[13]+=to.y;M.elements[14]+=to.z};
// голова и туловище для лап твёрдые: [центр, радиусы]; точку изнутри выталкиваем наружу, чуть вперёд
const SOLID={she:[[0,1.4,.08,.724,.59,.534],[0,.548,.025,.383,.37,.31]],he:[[0,1.28,.04,.54,1.6,.55]],def:[[0,1.5,.08,.62,.5,.5],[0,.8,.02,.37,.46,.29]]};
const out=(p,r,S)=>{let hit=0;for(const[x,y,z,a,b,c]of S){const A=a+r,B=b+r,C=c+r;t7.set((p.x-x)/A,(p.y-y)/B,(p.z-z)/C);const d=t7.length();if(d>=1||d<1e-4)continue;hit=1;t7.set(t7.x/A,t7.y/B*.4,t7.z/C+.25/C).normalize();for(let k=0;k<50;k++){p.addScaledVector(t7,.02);if(((p.x-x)/A)**2+((p.y-y)/B)**2+((p.z-z)/C)**2>=1)break}}return hit};
const inside=(p,r,S)=>S.some(([x,y,z,a,b,c])=>((p.x-x)/(a+r))**2+((p.y-y)/(b+r))**2+((p.z-z)/(c+r))**2<.98);
// куда смотрит ладонь (от лапы к предмету) и на сколько центр предмета отстоит от центра лапы: тонкое лежит в лапе, толстое прижато к ней
const norm=(l,p,o)=>{const h=l.hd;if(h&&h.n)return o.copy(h.n).normalize();o.set(l.i%2?-.25:.25,.12,1);if(h){o.addScaledVector(h.a,-o.dot(h.a)/Math.max(1e-6,h.a.lengthSq()))}return o.normalize()}, gap=h=>h?(h.r<.06?.035+h.r*.6:.055+h.r):.07;
// цели в координатах модели; w сам плавно растёт и гаснет
export {SOLID};
export function makeRig(who,custom){const CH=chains(who,custom),B={value:Array.from({length:8},()=>new T.Matrix4())},on={value:0},L=CH.map((c,i)=>({c,i,w:0,tw:0,t:c.H.clone(),g:c.H.clone(),p:V(0,0,0),H:c.H.clone(),P:c.H.clone(),hd:null,W:V(0,0,0),E:V(0,0,0)}));
  const place=(l,W)=>{const{c,i}=l,M1=B.value[i*2],M2=B.value[i*2+1];const H=l.H.copy(W),d=t1.subVectors(H,c.S);let D=d.length(),k1=1;const mx=(c.a+c.b)*.985;if(D>mx){k1=Math.min(R.maxStretch,D/mx);if(D>mx*R.maxStretch)D=mx*R.maxStretch;d.setLength(D);H.copy(c.S).add(d)}const a=c.a*k1,b=c.b*k1;D=Math.max(D,Math.abs(a-b)+.02);if(d.lengthSq()<1e-8)d.set(0,-1,0);d.normalize();H.copy(c.S).addScaledVector(d,D);
        const x=(a*a-b*b+D*D)/(2*D),h=Math.sqrt(Math.max(0,a*a-x*x)),s=i%2?1:-1,P=t2;if(l.pole)P.set(l.pole[0]*s,l.pole[1],l.pole[2]);else c.arm?P.set(s*.9,-.8,-.25):P.set(s*.5,.35,1);P.addScaledVector(d,-P.dot(d));if(P.lengthSq()<1e-8){P.set(Math.abs(d.y)<.9?0:1,Math.abs(d.y)<.9?1:0,0);P.addScaledVector(d,-P.dot(d))}P.normalize();
        const E=l.E.copy(c.S).addScaledVector(d,x).addScaledVector(P,h);q1.setFromUnitVectors(t1.subVectors(c.E,c.S).normalize(),t2.subVectors(E,c.S).normalize());bone(M1,c.S,q1,c.S,k1);q2.setFromUnitVectors(t1.subVectors(c.H,c.E).normalize(),t2.subVectors(H,E).normalize());bone(M2,E,q2,c.E,k1)};
  const R={B,on,L,CH,solid:SOLID.def,sp:9,maxStretch:custom?1.58:1.35,
    // i: 0 левая рука, 1 правая, 2 левая нога, 3 правая; pole — куда смотрит локоть или колено
    to(i,x,y,z,o){const l=L[i];if(l.w<.001)l.g.set(x,y,z);l.t.set(x,y,z);l.tw=o&&o.w!==undefined?o.w:1;l.pole=o&&o.pole;l.fast=o&&o.fast;l.pal=o&&o.pal;l.free=o&&o.in},
    snap(){for(const l of L){l.w=l.tw;l.g.copy(l.t)}},
    clear(){for(const l of L){l.tw=0;l.w=0}on.value=0},
    solve(dt){let any=0;const k=Math.min(1,dt*R.sp),A=[];for(const l of L){l.w+=(l.tw-l.w)*k;if(l.w<.002)l.w=0;l.g.lerp(l.t,l.fast?1:Math.min(1,k*1.6));l.tw=0;const{c,i}=l,M1=B.value[i*2],M2=B.value[i*2+1];if(!l.w){M1.identity();M2.identity();l.H.copy(c.H);l.hd=null;l.P.copy(c.H);continue}any=1;const W=l.W;
        if(!c.arm){place(l,W.copy(c.H).lerp(l.g,l.w));continue}
        A.push(l);const h=l.hd;W.copy(l.g);
        // цель — место на предмете: мягкая лапа прижимается к нему снаружи, со стороны ладони
        if(l.pal){norm(l,l.g,t5);W.addScaledVector(t5,-gap(h))}
        W.lerp(t6.copy(c.H),1-l.w);if(!l.free)out(W,h?.085:.1,R.solid);place(l,W);
        // предплечье тоже не идёт сквозь голову и живот: отводим лапу в сторону, а перед лицом — вперёд
        if(!l.free)for(let z=0;z<9;z++){t6.copy(l.H).add(l.E).multiplyScalar(.5);if(!inside(t6,.05,R.solid))break;if(Math.abs(W.x)<.42&&W.z>.25)W.z+=.05;else{W.x+=(i%2?1:-1)*.05;W.y-=.045}place(l,W)}}
      // лапы не проходят друг сквозь друга
      if(A.length===2&&!(A[0].pal&&A[1].pal)){const[a,b]=A,d=t5.subVectors(b.H,a.H),n=d.length();if(n<.2){if(d.x<.02)d.x=.02;d.setLength((.21-n)*.5);const u=d.clone();a.W.copy(a.H).sub(u);b.W.copy(b.H).add(u);place(a,a.W);place(b,b.W)}}
      for(const l of A){norm(l,l.H,t5);l.P.copy(l.H).addScaledVector(t5,gap(l.hd));l.hd=null}
      on.value=any;return any}};return R}
export const RIGV=`attribute vec4 aW;uniform mat4 uB[8];uniform float uRig;`;
export const RIGM=`mat4 rg=mat4(1.);if(uRig>.5){bool rt=position.x*uS+uLo.x>=0.;mat4 I=mat4(1.);mat4 a1=rt?uB[2]:uB[0],a2=rt?uB[3]:uB[1],l1=rt?uB[6]:uB[4],l2=rt?uB[7]:uB[5];float wa=max(0.,1.-aW.x-aW.z);rg=I*wa+a1*(aW.x-aW.y)+a2*aW.y+l1*(aW.z-aW.w)+l2*aW.w;}`;
