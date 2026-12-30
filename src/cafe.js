// Кофейня «Сёрф»: стол, табуреты, торт и тени стоят на полу по-настоящему, поэтому герои сидят, а не висят в воздухе
import {T,X,blob} from './core.js';
// высота столешницы от пола и центр стола (от середины сцены)
export const TOP=.80, CZ=.62, SEAT={she:.36,he:.36};
export function cafeSet(){const G=new T.Group(),F=-.13,M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,envMap:X.env,envMapIntensity:.45,...o}),add=(g,m,x,y,z,p=G)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
  // столешница: тёплое дерево с кольцами волокон
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#b9743f';x.fillRect(0,0,512,512);for(let i=0;i<150;i++){const y=i*3.5;x.strokeStyle=`rgba(${i%3?'92,48,22':'226,160,98'},${.10+.16*((i*37)%11)/11})`;x.lineWidth=1+((i*13)%5)*.6;x.beginPath();x.moveTo(0,y);for(let a=0;a<=512;a+=16)x.lineTo(a,y+5*Math.sin(a*.011+i*.21)+2.4*Math.sin(a*.037+i));x.stroke()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const wood=M('#ffffff',{map:t,roughness:.42}),rim=M('#8a4f28'),black=M('#26242a',{roughness:.38,metalness:.35}),leg=M('#a8683a'),pad=M('#2f2c33',{roughness:.7}),TX=3.1,TZ=-8.4+CZ,R=.86;
  add(new T.CylinderGeometry(R,R,.03,72),[rim,wood,rim],TX,F+TOP-.015,TZ);add(new T.CylinderGeometry(R,R-.035,.05,72),rim,TX,F+TOP-.055,TZ);
  add(new T.CylinderGeometry(.055,.07,TOP-.1,24),black,TX,F+(TOP-.08)/2+.02,TZ);add(new T.CylinderGeometry(.33,.36,.04,56),black,TX,F+.025,TZ);add(new T.CylinderGeometry(.1,.2,.05,40),black,TX,F+.07,TZ);
  const shade=(X0,Z0,w,d,k='#4a2c1c')=>{const b=blob();b.material.uniforms.c.value.set(k);b.position.set(X0,F+.012,Z0);b.scale.set(w,d,1);b.renderOrder=-1;G.add(b)};shade(TX,TZ-.06,1.15,.8);shade(TX,TZ-.15,1.9,1.0,'#6a4530');
  // табуреты
  for(const[sx,sz,h]of[[-.76,-.42,SEAT.she],[.78,-.45,SEAT.he]]){const g=new T.Group();g.position.set(TX+sx,F,-8.4+sz);G.add(g);add(new T.CylinderGeometry(.36,.34,.09,48),pad,0,h-.045,0,g);add(new T.CylinderGeometry(.35,.35,.035,48),leg,0,h-.105,0,g);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,o=add(new T.CylinderGeometry(.034,.026,h-.1,12),leg,Math.cos(a)*.27,(h-.11)/2,Math.sin(a)*.27,g);o.rotation.set(Math.sin(a)*.14,0,-Math.cos(a)*.14)}shade(TX+sx,-8.4+sz,1.5,1.1)}
  // кусочек красного торта на тарелке
  const cake=new T.Group();cake.position.set(TX,F+TOP,TZ+.22);cake.rotation.y=.5;G.add(cake);add(new T.LatheGeometry([[0,0],[.13,.004],[.2,.022],[.2,.03],[.13,.014],[0,.012]].map(q=>new T.Vector2(...q)),48),M('#fff8ee',{roughness:.25}),0,0,0,cake);const s=new T.Shape();s.moveTo(-.05,-.13);s.lineTo(.14,-.02);s.lineTo(-.05,.10);s.closePath();const sl=(h,m,y)=>{const o=add(new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),m,-.02,y,0,cake);return o},red=M('#b3202f'),cr=M('#fff4e2');sl(.045,red,.014);sl(.014,cr,.059);sl(.045,red,.073);sl(.02,cr,.118);add(new T.SphereGeometry(.03,18,14),M('#e0303c',{roughness:.25}),0,.16,-.0,cake);
  return G}
