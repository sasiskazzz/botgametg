import {heroShape} from './heroShape.js';
// Напитки: у каждого своя посуда, цвет и слои. Уровень в стакане падает, когда пьют
import {T,X,scene} from './core.js';
export const MENU=[{id:'cap',n:'Капучино',s:'с сердечком',c:'#c98a58'},{id:'ice',n:'Айс-латте',s:'ваниль, 1 помпа',c:'#d8b48a'},{id:'mat',n:'Матча',s:'зелёная-зелёная',c:'#8fbf5a'},{id:'hal',n:'Латте-халва',s:'с крошкой сверху',c:'#d0a878'},{id:'coc',n:'Какао',s:'с зефиром',c:'#6a4030'},{id:'raf',n:'Раф',s:'сладкий',c:'#efd8b0'}];
const lathe=(p,n=32)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n),M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.3,envMap:X.env,envMapIntensity:.7,side:T.DoubleSide,...o});
export function drink(id,col){const g=new T.Group(),liq=new T.Group(),top=new T.Group();g.add(liq);liq.add(top);const add=(p,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o},glass=new T.MeshPhysicalMaterial({color:'#ffffff',transparent:true,opacity:.2,roughness:.04,envMap:X.env,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false});let H=.24,y0=.03;
  if(id==='ice'||id==='mat'){H=.44;y0=.03;const r=.13;add(g,lathe([[0,0],[r-.01,0],[r,.02],[r+.035,.52],[r+.045,.53]]),glass).renderOrder=6;
    // слои: снизу молоко, сверху кофе или матча
    const c=document.createElement('canvas');c.width=8;c.height=128;const x=c.getContext('2d'),q=x.createLinearGradient(0,0,0,128);(id==='mat'?[[0,'#6fa83a'],[.42,'#8fc058'],[.6,'#d8e8b8'],[1,'#fbf8ee']]:[[0,'#7a4a2a'],[.35,'#a8744a'],[.62,'#e0c49c'],[1,'#fbf2e2']]).forEach(a=>q.addColorStop(...a));x.fillStyle=q;x.fillRect(0,0,8,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const w=k=>r-.012+.032*k/.52;add(liq,new T.CylinderGeometry(w(H),w(0),H,32,1,true),new T.MeshStandardMaterial({map:t,roughness:.35}),0,H/2+y0,0);add(top,new T.CircleGeometry(w(H),32).rotateX(-Math.PI/2),M(id==='mat'?'#7ab04a':'#8a5634'),0,H+y0,0);for(let i=0;i<4;i++){const a=i*1.7,b=add(top,new T.BoxGeometry(.075,.075,.075),new T.MeshPhysicalMaterial({color:'#eaf6ff',transparent:true,opacity:.62,roughness:.05,envMap:X.env,envMapIntensity:1.5}),Math.cos(a)*.062,H+y0+.005,Math.sin(a)*.062);b.rotation.set(i,i*.7,i*.4);b.renderOrder=5}
    const s=add(g,new T.CylinderGeometry(.016,.016,.72,10),M(id==='mat'?'#fff2dc':'#d8303a'),.03,.4,-.02);s.rotation.z=-.16;if(id==='ice'){const l=add(g,lathe([[r+.02,.2],[r+.026,.32]],28),M('#fff4e2'));l.material.side=T.DoubleSide}}
  else{const C=col||'#f4e8d8',tall=id==='hal';H=tall?.36:.21;y0=.03;const mt=tall?glass:M(C);const P=tall?[[0,0],[.11,0],[.12,.02],[.15,.4],[.165,.43]]:[[0,0],[.1,0],[.15,.03],[.19,.12],[.205,.26],[.19,.26],[.17,.12],[0,.04]];const b=add(g,lathe(P),mt);if(tall)b.renderOrder=6;const hd=add(g,new T.TorusGeometry(.075,.02,8,20),tall?M('#ffffff'):M(C),(col&&col!=='#f4e8d8'?1:-1)*(tall?.2:.22),tall?.2:.15,0);if(!tall)add(g,new T.CylinderGeometry(.27,.2,.03,28),M(C),0,0,0);
    const tc={cap:'#c98a58',raf:'#f0dcb8',coc:'#5f3826',hal:'#d8b890'}[id],R=tall?.135:.186;if(tall){for(const[h0,h1,q]of[[0,.12,'#f8efdf'],[.12,.25,'#c89a6a'],[.25,.36,'#f4e6d0']])add(liq,new T.CylinderGeometry(.112+.03*h1/.36,.112+.03*h0/.36,h1-h0,28),M(q,{roughness:.6}),0,y0+(h0+h1)/2,0)}add(top,new T.CylinderGeometry(R,R,.02,30),M(tc,{roughness:.55}),0,H+y0,0);
    if(id==='cap'){const h=new T.Shape(),k=.06;h.moveTo(0,-1.05*k);h.bezierCurveTo(-1.75*k,.05*k,-1.05*k,1.2*k,0,.5*k);h.bezierCurveTo(1.05*k,1.2*k,1.75*k,.05*k,0,-1.05*k);const o=add(top,new T.ExtrudeGeometry(h,{depth:.004,bevelEnabled:false}),M('#fff6e8',{roughness:.6}),0,H+y0+.012,.01);o.rotation.x=-Math.PI/2}
    if(id==='coc')for(let i=0;i<7;i++){const a=i*2.4,q=.05+.012*i,o=add(top,new T.CapsuleGeometry(.026,.022,4,10),M(i%2?'#ffffff':'#ffd8e0',{roughness:.9}),Math.cos(a)*q,H+y0+.025,Math.sin(a)*q);o.rotation.set(1.4,a,0)}
    if(id==='hal'){add(top,new T.SphereGeometry(.12,20,12),M('#fff6ea',{roughness:.9}),0,H+y0+.01,0).scale.y=.55;for(let i=0;i<22;i++){const a=i*2.4,q=.1*Math.sqrt(i/22),o=add(top,new T.BoxGeometry(.022,.016,.018),M(i%3?'#c89a5a':'#a87840',{roughness:1}),Math.cos(a)*q,H+y0+.07-.3*q*q*4,Math.sin(a)*q);o.rotation.set(i,i*2,0)}}
    if(id==='raf'){for(let i=0;i<3;i++)add(top,new T.TorusGeometry(.05+.045*i,.009,6,28).rotateX(Math.PI/2),M('#fffaf0',{roughness:.8}),0,H+y0+.012,0)}}
  g.userData.level=k=>{liq.scale.y=Math.max(.06,k);liq.position.y=y0*(1-k)};scene.add(g);g.userData.mouth=id==='ice'||id==='mat'?.74:id==='hal'?.43:.27;return g}
// усы от пенки
export function moustache(q,c){
  const g=new T.Group(),m=new T.MeshStandardMaterial({color:c,roughness:.95});
  const [x,y,z]=heroShape(q).mouth;
  g.position.set(x,y+.031,z+.009);
  for(const side of [-1,1]){
    const foam=new T.Mesh(new T.SphereGeometry(1,20,12),m);
    foam.scale.set(.061,.023,.017);
    foam.position.set(side*.062,0,-.004);
    foam.rotation.z=-side*.16;
    g.add(foam);
  }
  q.HD.add(g);return g
}
