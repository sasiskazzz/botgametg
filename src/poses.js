// Позы: каждая — набор чисел, drive плавно ведёт к ней тело, голову, руки и ноги
import {T,X,V,cl,mix,sm} from './core.js';
const K=['x','y','z','rx','ry','rz','lx','ly','lz'],q0=V(0,0,0);
// o: x,y,z — сдвиг от своего места, rx,ry,rz — поворот тела, lx,ly,lz — голова; h0,h1 — ладони, f0,f1 — ступни в координатах самого героя; w0,w1 — ладони в координатах сцены
export function drive(q,o,dt,k=8){const A=q.A||(q.A=Object.fromEntries(K.map(n=>[n,0]))),e=1-Math.exp(-dt*k);for(const n of K)A[n]+=((o[n]||0)-A[n])*e;const p=q.root;p.position.x=q.bx+A.x;p.position.y+=A.y;p.position.z=q.bz+A.z;p.rotation.x+=A.rx;p.rotation.y+=A.ry;p.rotation.z+=A.rz;const b=o.still?0:1,t=performance.now()/1000,s=q===X.she?1:-1;q.look(A.lx+(q.talk?.05*Math.sin(t*6):.02*Math.sin(t*1.8+s))*b,A.ly,A.lz+.03*Math.sin(t*1.5+s)*b);
  if(o.h0)q.rig.to(0,...o.h0,o.ho);if(o.h1)q.rig.to(1,...o.h1,o.ho);if(o.f0)q.rig.to(2,...o.f0);if(o.f1)q.rig.to(3,...o.f1);if(o.w0&&!(q.cheer>0))hand(q,0,o.w0);if(o.w1&&!(q.cheer>0))hand(q,1,o.w1)}
export const seat=(q,o)=>{q.A=Object.fromEntries(K.map(n=>[n,o[n]||0]))}, still=q=>{q.A=null;q.rig.clear()};
// ладонь к точке сцены: координаты от середины, как в view
export function hand(q,i,w,o){q.root.updateMatrixWorld(true);q.root.worldToLocal(q0.set(3.1+w[0],-.13+w[1],-8.4+w[2]));q.rig.to(i,q0.x,q0.y,q0.z,o)}
export const SIT={f0:[-.3,.16,.6],f1:[.3,.16,.6]}, KNEES={h0:[-.32,.42,.5],h1:[.32,.42,.5]}, CHIN={h1:[.16,1.02,.52]}, UP={h0:[-.62,1.62,.15],h1:[.62,1.62,.15]};
// Кончик конечности в координатах модели. При выключенной IK берём позу покоя.
export function limbTip(q,i){const l=q.rig.L[i];return l.w>.002?l.H:l.c.H}
function gripPoint(q,i,o,up,v){q.root.updateMatrixWorld(true);v.copy(limbTip(q,i));v.y+=up;v.applyMatrix4(q.root.matrixWorld);if(o.parent){o.parent.updateMatrixWorld(true);o.parent.worldToLocal(v)}return v}
// Вещи в лапах привязаны к решённой IK той же рамки, а не к руке предыдущего кадра.
// Сохраняем любые дополнительные сдвиги, которыми конкретная игра подправляет положение предмета.
export function grip(q,i,o,up=0){const v=gripPoint(q,i,o,up,V());o.position.copy(v);const pending=q.gripPending||(q.gripPending=new Map());pending.set(o,{i,up,last:v});q.gripFix=()=>{for(const [obj,p] of pending){const now=gripPoint(q,p.i,obj,p.up,q0);obj.position.add(now.sub(p.last))}pending.clear()};return o}

/* Предмет в лапе. Мягкая лапа прижимается к нему со стороны ладони, а сам предмет встаёт в неё уже после расчёта руки.
   o — предмет (его поворот задан заранее), at — за какую точку его держат, ax — ось рукояти в самом предмете, r — её толщина, n — куда смотрит ладонь (в предмете).
   Без at-захвата рукой управляют h0/h1 как обычно. */
const a0=V(0,0,0),n0=V(0,0,0),qw=new T.Quaternion(),qr=new T.Quaternion(),H=[];
const axis=(q,o,v,t)=>{o.updateWorldMatrix(true,false);o.getWorldQuaternion(qw);q.root.updateMatrixWorld(true);q.root.getWorldQuaternion(qr).invert();return t.set(...v).applyQuaternion(qw).applyQuaternion(qr)};
export function hold(q,i,o,{at=[0,0,0],ax=[0,1,0],r=.04,n,k}={}){const l=q.rig.L[i],s=o.getWorldScale(a0).x/q.root.scale.x;l.hd={a:axis(q,o,ax,a0).clone(),n:n?axis(q,o,n,n0).clone():null,r:r*s,k};if(!l.k)l.fresh=1;H.push({q,i,o,at})}
// взяться за то, что стоит само: ладонь приходит в точку предмета at (руль, чашка на столе, ручка кастрюли)
export function reach(q,i,o,{at=[0,0,0],ax=[0,1,0],r=.04,n,k,free}={}){o.updateWorldMatrix(true,false);const l=q.rig.L[i],s=o.getWorldScale(a0).x/q.root.scale.x;l.hd={a:axis(q,o,ax,a0).clone(),n:n?axis(q,o,n,n0).clone():null,r:r*s,k};a0.set(...at).applyMatrix4(o.matrixWorld);q.root.worldToLocal(a0);q.rig.to(i,a0.x,a0.y,a0.z,{pal:1,fast:1,in:free})}
X.fit=()=>{for(const{q,i,o,at}of H){q.root.updateMatrixWorld(true);a0.copy(q.rig.L[i].P).applyMatrix4(q.root.matrixWorld);n0.set(...at).multiply(o.getWorldScale(new T.Vector3())).applyQuaternion(o.getWorldQuaternion(qw));a0.sub(n0);if(o.parent)o.parent.worldToLocal(a0);o.position.copy(a0)}H.length=0};
