// Монстрик считает доллары: пачка в одной лапе, купюры по одной перелетают в другую. Сбился — всё ссыпается обратно
import {T,X,V,cl,mix,sm} from './core.js'; import * as snd from './sound.js'; import {drive,grip} from './poses.js';
const W=.58,HH=.255,N=60; // размер купюры и сколько их в пачке
function paint(){const c=document.createElement('canvas');c.width=512;c.height=222;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,512,222);g.addColorStop(0,'#cfe3c0');g.addColorStop(.5,'#e9f3dc');g.addColorStop(1,'#bcd8ae');x.fillStyle=g;x.fillRect(0,0,512,222);x.strokeStyle='#2f6b46';x.lineWidth=9;x.strokeRect(13,13,486,196);x.lineWidth=2.5;x.strokeRect(24,24,464,174);x.globalAlpha=.3;for(let i=0;i<13;i++){x.beginPath();x.ellipse(256,111,60+i*15,20+i*6,0,0,7);x.stroke()}x.globalAlpha=1;
  x.fillStyle='#f3f9ea';x.beginPath();x.ellipse(256,111,72,78,0,0,7);x.fill();x.lineWidth=5;x.stroke();x.fillStyle='#2f6b46';x.textAlign='center';x.textBaseline='middle';x.font='700 122px Onest';x.fillText('$',256,117);x.font='700 50px Onest';for(const[a,b]of[[84,60],[428,60],[84,166],[428,166]])x.fillText('100',a,b);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function cash(he){const map=paint(),face=new T.MeshStandardMaterial({map,roughness:.75,side:T.DoubleSide}),edge=new T.MeshStandardMaterial({color:'#dfe9cf',roughness:.9}),root=new T.Group(),geo=new T.PlaneGeometry(W,HH,10,1);
  // купюра чуть выгнута, иначе выглядит картонкой
  {const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,0.05*(1-(p.getX(i)/W*2)**2));geo.computeVertexNormals()}
  const pile=()=>{const g=new T.Group(),k=new T.Group(),b=new T.Mesh(new T.BoxGeometry(W,HH,1),[edge,edge,edge,edge,face,face]);k.add(b);g.add(k);const fan=[-.16,.1,-.05,.17].map((a,i)=>{const m=new T.Mesh(geo,face);m.rotation.z=a;k.add(m);return m});g.set=n=>{const h=.004+n*.0034;b.visible=n>.5;b.scale.z=h;b.position.z=h/2;fan.forEach((m,i)=>{m.visible=n>i*2+1;m.position.set(0,.006*i,h*(.25+.24*i)-.012)});g.h=h};root.add(g);return g};
  const A=pile(),B=pile(),fly=Array.from({length:14},()=>{const m=new T.Mesh(geo,face);m.visible=false;m.k=2;root.add(m);return m});let left=N,run=0,acc=0,lick=0,beat=0,back=0,fi=0,fw=0;const p0=V(0,0,0),p1=V(0,0,0);
  const toss=(rev)=>{const m=fly[fi++%fly.length];m.k=0;m.rev=rev;m.visible=true;m.s=Math.random()-.5};
  const me={root,left:()=>left,count(v){run=v},lick(){lick=.75},
    // сбился: всё обратно и заново
    again(){back=.7;run=0;snd.whoosh()},
    pose(dt,t){lick=Math.max(0,lick-dt);if(back>0){back-=dt;acc+=dt*22;while(acc>=1){acc--;if(left<N){toss(1);left=Math.min(N,left+4)}}if(back<=0){left=N;acc=0}}
      else if(run&&!lick){acc+=dt*run;while(acc>=1&&left>1){acc--;left--;beat=1;toss(0);snd.bill()}}beat=Math.max(0,beat-dt*8);
      fw=mix(fw,1,1-Math.exp(-dt*4));const b=beat*beat,l=sm(0,.3,Math.sin(cl(lick/.75)*Math.PI));
      drive(he,{/* выходит вперёд, чтобы деньги было видно */x:-.2*fw,z:2.5*fw,ry:.12*fw,lx:mix(.26,-.02,l),ly:.02+.07*Math.sin(t*2.1)*(1-l),lz:.03*Math.sin(t*3),rz:.012*Math.sin(t*9),y:.012*b,h0:[-.4+.03*b,.62+.012*b,.68],h1:[mix(.4-.16*b,.1,l),mix(.62+.1*b,1.08,l),mix(.66+.05*b,.64,l)]},dt,26);
      grip(he,0,A,.07);grip(he,1,B,.07);const y=he.root.rotation.y;A.rotation.set(-.5,y+.1,.1);B.rotation.set(-.5,y-.1,-.1);A.scale.setScalar(1);B.scale.setScalar(1);A.children[0].position.z=B.children[0].position.z=.05;A.set(left);B.set(N-left);B.visible=left<N-.5;
      for(const m of fly){if(m.k>1){m.visible=false;continue}m.k+=dt*(m.rev?3:3.1);const k=cl(m.k),f=m.rev?B:A,g=m.rev?A:B;p0.copy(f.position);p1.copy(g.position);m.position.lerpVectors(p0,p1,k);m.position.y+=.06+.34*Math.sin(k*Math.PI)*(1+m.s*.5);m.position.z+=.09+.07*Math.sin(k*Math.PI);m.rotation.set(-.62+.5*Math.sin(k*Math.PI),y+(m.rev?-1:1)*k*Math.PI,m.s*.5*Math.sin(k*Math.PI),'YXZ')}},
    reset(){left=N;fw=0;run=back=lick=0},off(){root.removeFromParent();geo.dispose();map.dispose();face.dispose();edge.dispose();for(const g of[A,B])g.children[0].children[0].geometry.dispose()}};return me}
