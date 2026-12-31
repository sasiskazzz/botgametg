import {velour} from './velour.js';
// Герои из мягкой ткани, швы и вышивка; все формы строятся в 3D.
// Один и тот же риг используется на титуле, в сценах, гардеробе и мини-играх.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeRig,SOLID} from './rig.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const PI=Math.PI,TAU=PI*2;
let GRAIN,FABRIC;
// Велюр: короткие волокна, не цифровой «песок». Один повторяемый комплект карт.
function grain(){if(GRAIN)return GRAIN;const S=256,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#858585';x.fillRect(0,0,S,S);let z=971;const rand=()=>{z=(Math.imul(z,1664525)+1013904223)|0;return(z>>>0)/4294967296};
  x.lineCap='round';for(let i=0;i<19000;i++){const a=rand()*S,b=rand()*S,l=1.2+rand()*2.9,t=rand()*TAU,d=65+Math.round(rand()*125);x.strokeStyle=`rgba(${d},${d},${d},${.24+rand()*.45})`;x.lineWidth=.6+rand()*.65;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(t+.7)*l*.65,b+Math.sin(t+.7)*l*.65,a+Math.cos(t)*l,b+Math.sin(t)*l);x.stroke()}
  const src=x.getImageData(0,0,S,S),p=new Uint8Array(src.data.length),f=new Uint8Array(src.data.length);for(let i=0;i<p.length;i+=4){const h=src.data[i];p[i]=p[i+1]=p[i+2]=h;p[i+3]=255;const v=clamp(236+(h-128)*.72,185,255);f[i]=f[i+1]=f[i+2]=v;f[i+3]=255}const tex=v=>{const t=new T.DataTexture(v,S,S);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1.25,1.25);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;t.userData.keep=1;return t};GRAIN=tex(p);FABRIC=tex(f);return GRAIN}
function soft(color,env,opts={}){const bump=grain(),shade=new T.Color(color).lerp(new T.Color('#f6e5db'),.28);const m=new T.MeshPhysicalMaterial({color,roughness:.94,metalness:0,envMap:env,envMapIntensity:.22,map:FABRIC,bumpMap:bump,bumpScale:.053,sheen:.64,sheenColor:shade,sheenRoughness:.85,specularIntensity:.27,...opts});m.userData.keep=1;return m}
function thread(color,env,opts={}){const m=soft(color,env,{bumpScale:.014,roughness:.77,envMapIntensity:.14,sheen:.17,...opts});m.userData.keep=1;return m}
function keep(mesh){mesh.userData.keep=1;if(mesh.geometry)mesh.geometry.userData.keep=1;mesh.frustumCulled=false;return mesh}
function sphere(rx,ry,rz,x=0,y=0,z=0,w=28,h=20){return new T.SphereGeometry(1,w,h).scale(rx,ry,rz).translate(x,y,z)}
function mesh(g,m,parent){const o=keep(new T.Mesh(g,m));if(parent)parent.add(o);return o}
function group(parent){const o=new T.Group();o.userData.keep=1;if(parent)parent.add(o);return o}
function merged(a){const g=mergeGeometries(a,false);a.forEach(o=>o.dispose());return g}
function line(pts,r=.017,steps=22){return new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),steps,r,8,false)}
function roundLine(pts,r,m,parent){const a=[line(pts,r),sphere(r,r,r,...pts[0],10,8),sphere(r,r,r,...pts[pts.length-1],10,8)];return mesh(merged(a),m,parent)}
function pathOnEllipsoid(x,y,rx,ry,rz,cy=0,offset=.025){return rz*Math.sqrt(Math.max(.02,1-(x/rx)**2-((y-cy)/ry)**2))+offset}
function ellipsoidLine(points,rx,ry,rz,cy,m,parent,r=.012){return roundLine(points.map(([x,y])=>[x,y,pathOnEllipsoid(x,y,rx,ry,rz,cy)]),r,m,parent)}
const PATTERN={she:{body:'#f5b2b4',inner:'#fff0cc',seam:'#dc9298'},he:{body:'#efebe4',inner:'#f8f6e8',seam:'#b7b7b6'},cat:{body:'#d7a47d',inner:'#ffeccf',seam:'#af7c54'},mum:{body:'#b99ac9',inner:'#f7e0d1',seam:'#9171a6'},sis:{body:'#f4c2a2',inner:'#fff5da',seam:'#d88f7e'},pal:{body:'#92c4ca',inner:'#e8f4e3',seam:'#6a9da7'},doll:{body:'#e9c9ae',inner:'#f8ead8',seam:'#cba78b'}};
const flip=(k,points)=>points.map(p=>[p[0]*k,p[1],p[2],p[3]]);
function neutral(who){const can=who==='he',a=can?[[.23,1.14,.005,.12],[.45,1.03,.12,.136],[.58,.85,.19,.135],[.60,.69,.21,.115]]:[[.17,1.135,.015,.118],[.32,.99,.14,.132],[.46,.83,.20,.134],[.49,.665,.2,.11]],l=can?[[.19,.48,.03,.16],[.24,.34,.07,.17],[.24,.18,.12,.148],[.24,.10,.13,.132]]:[[.16,.57,.02,.17],[.20,.40,.09,.18],[.235,.19,.14,.15],[.245,.10,.15,.132]];return[-1,1].map(s=>flip(s,a)).concat([-1,1].map(s=>flip(s,l)))}
// Трубка с мягким округлым концом, гладким локтем и весами от рига.
// Лапа не заменяется отдельным кубиком при движении: её ткань гнётся вместе с позой.
function sweep(chain){const c=chain.c,p=c.map(q=>V(...q.slice(0,3))),curve=new T.CatmullRomCurve3(p,false,'centripetal');const rings=36,side=20,pos=[],uv=[],skin=[],idx=[];let normal=V(0,0,1);const length=chain.L;
  for(let j=0;j<=rings;j++){const top=rings-7,cp=chain.arm&&j>top?(j-top)/7*PI/2:0,v=chain.arm?Math.min(1,j/top):j/rings,center=curve.getPointAt(v),tan=curve.getTangentAt(v).normalize();if(Math.abs(tan.dot(normal))>.98)normal=V(0,1,0);const bin=normal.clone().cross(tan).normalize(),nor=tan.clone().cross(bin).normalize();const a=curve.getUtoTmapping(v)*3,lo=Math.min(2,Math.floor(a)),t=a-lo,r0=c[lo][3],r1=c[lo+1][3],cap=chain.arm?(j===rings?.012:cp?Math.cos(cp):j===0?.86:1):j===rings?0.02:j>=rings-6?Math.cos((j-(rings-6))/6*PI/2):j===0?.86:1,rad=(r0+(r1-r0)*t)*cap;
    const dist=v*length,lower=clamp((dist-chain.e+.075)/.15,0,1),blend=lower*lower*(3-2*lower);
    // Кисть — ровный шарик вокруг точки H; ступня чуть вытянута, как раньше.
    if(cp)center.addScaledVector(tan,r1*Math.sin(cp));else if(!chain.arm&&j>=rings-6)center.addScaledVector(tan,.055*(j-(rings-6))/6);
    for(let i=0;i<=side;i++){const u=i/side,an=u*TAU,pt=center.clone().addScaledVector(nor,rad*Math.cos(an)).addScaledVector(bin,rad*Math.sin(an));pos.push(pt.x,pt.y,pt.z);uv.push(u,v);skin.push(blend);if(i<side&&j<rings){const k=j*(side+1)+i;idx.push(k,k+side+1,k+1,k+1,k+side+1,k+side+2)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('aBlend',new T.Float32BufferAttribute(skin,1));g.setIndex(idx);g.computeVertexNormals();return g}
// Такой же жест/походка, как в прежнем движке, но с собственными деформируемыми сетками.
// Индивидуальные матрицы верхнего и нижнего суставов передаются без аллокаций на кадр.
function flexMaterial(base,q,i){const m=base.clone(),leg=i>1,side=i%2?1:-1;const U={uUpper:{value:q.rig.B.value[i*2]},uLower:{value:q.rig.B.value[i*2+1]},uRig:q.rig.on,uArm:q.uArm,uRun:q.uRun};m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);const sd=side.toFixed(1),common=`\nattribute float aBlend; uniform mat4 uUpper,uLower; uniform float uRig; uniform vec3 uArm; uniform vec2 uRun;\nmat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}`;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+common).replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\nmat4 sk=mat4(1.)*(1.-uRig)+(uUpper*(1.-aBlend)+uLower*aBlend)*uRig;objectNormal=mat3(sk)*objectNormal;`).replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed=(sk*vec4(transformed,1.)).xyz;\n${leg?`float stride=sin(uRun.y+${side===1?'3.141593':'0.'})*.48*uRun.x;transformed.yz=vec2(.5,0.)+rot(stride)*(transformed.yz-vec2(.5,0.));`:`float sw=uArm.z*${side===1?'uArm.y':'uArm.x'}*smoothstep(.15,.55,abs(transformed.x));transformed.xy=vec2(${sd}*.22,.98)+rot(sw)*(transformed.xy-vec2(${sd}*.22,.98));`}`)};m.customProgramCacheKey=()=>`plush-${i}`;m.userData.keep=1;return m}
// Помещаем подошву/декоративную манжету на нижний сустав; веса скалярные.
function lowerGeo(g,weight=1){g.setAttribute('aBlend',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(weight),1));return g}
function limbs(q,env,palette,parent){const arms=soft(palette.body,env),mitt=soft(palette.inner,env,{bumpScale:.022});for(let i=0;i<4;i++){const c=q.rig.CH[i],g=sweep(c),m=flexMaterial(arms,q,i),o=mesh(g,m,parent);o.name='plush-limb-'+i;if(i<2&&q.plush==='she'){const h=c.H,m2=flexMaterial(mitt,q,i);mesh(lowerGeo(sphere(.111,.118,.111,h.x,h.y+.038,h.z,24,18)),m2,parent)}if(i>1){const h=c.H;mesh(lowerGeo(sphere(.154,.125,.177,h.x,h.y+.017,h.z+.012,28,20)),m,parent)}}}
// Разметка лица следует той же локальной системе, что мимика и реплики.
function faceParts(q,env,kind,palette){const H=q.HD,P=q.parts,can=kind==='he',cat=kind==='cat',black=thread('#232025',env),dark=thread('#422830',env),cream=thread('#fff9ec',env),noseM=thread('#302329',env),px=.218,ey=.064,ez=can?.505:.477;
  if(q.roundPlush){
    // Fit embroidery to the cheeks, including in profile.
    const z=(x,y)=>pathOnEllipsoid(x,y,.724,.59,.534,-.13,.011);
    const sew=(part,points,r)=>roundLine(points.map(([x,y])=>[x,y,z(x,y)]),r,black,P[part]);
    for(const key of ['hec','hgl','hbr','h','hms','hmo','hea','heb','hmg'])P[key]=group(H);
    q.eyeSpacing=.18;
    P.heo=mesh(merged([-1,1].map(s=>sphere(.077,.082,.026,s*.18,-.13,z(s*.18,-.13)))),black,H);
    for(const side of [-1,1]){
      const x=side*.18;

      sew('hec',[[x-.06,-.13],[x,-.16],[x+.06,-.13]],.016);
      sew('hea',[[side*.09,-.10],[x,-.15],[side*.25,-.12]],.021);
      sew('hms',[[0,-.309],[side*.05,-.37],[side*.102,-.37],[side*.147,-.337]],.016);
    }
    if(q.variant==='sis'||q.variant==='mum'){
      for(const side of [-1,1]){
        sew('hbr',[[side*.10,.008],[side*.175,.04],[side*.25,.022]],.013);
        if(q.variant==='sis')mesh(sphere(.064,.03,.013,side*.305,-.238,z(side*.305,-.238)),thread('#df8880',env),P.h);
      }
    }else{
    sew('hbr',[[-.283,.18],[-.18,.098],[-.085,.024]],.029);
    sew('hbr',[[.135,.019],[.19,.018],[.25,.014]],.016);
    }
    mesh(sphere(.074,.068,.035,0,-.224,z(0,-.224)),black,P.h);
    sew('hms',[[0,-.242],[0,-.28],[0,-.31]],.016);
    sew('hmg',[[-.09,-.36],[0,-.33],[.09,-.36]],.018);
    const mouth=mesh(sphere(.077,.059,.023,0,0,0),dark,P.hmo);
    mouth.position.set(0,-.339,z(0,-.339));mouth.rotation.x=.4;
  }else{
  const eyes=[-1,1].map(s=>sphere(can?.087:.081,can?.103:.09,.038,s*px,ey,ez,26,18));P.heo=mesh(merged(eyes),black,H);P.heo.name='embroidered eyes';
  P.hec=group(H);for(const s of[-1,1]){roundLine([[s*px-.072,ey-.005,ez],[s*px-.045,ey-.029,ez+.012],[s*px,ey-.04,ez+.017],[s*px+.045,ey-.029,ez+.012],[s*px+.072,ey-.005,ez]],.017,black,P.hec)}
  P.hgl=group(H);if(can){for(const s of[-1,1]){mesh(sphere(.026,.028,.012,s*px+.021,ey+.033,ez+.034,12,10),cream,P.hgl);mesh(sphere(.011,.013,.008,s*px-.022,ey-.012,ez+.035,10,8),cream,P.hgl)}}
  P.hbr=group(H);if(!can){let off=cat?.01:0;roundLine([[-.345,.31+off,.37],[-.278,.245+off,.44],[-.188,.17+off,.491]],.027,black,P.hbr);roundLine([[.165,.199+off,.497],[.228,.208+off,.48],[.298,.206+off,.438]],.022,black,P.hbr)}
  P.h=group(H);if(!can)mesh(sphere(.083,.064,.043,0,-.078,.495,22,18),noseM,P.h);
  P.hms=group(H);if(can)roundLine([[-.13,-.12,.517],[-.092,-.177,.548],[0,-.198,.56],[.092,-.177,.548],[.13,-.12,.517]],.023,black,P.hms);else{roundLine([[0,-.12,.536],[0,-.183,.539],[-.047,-.222,.525],[-.104,-.209,.519],[-.142,-.174,.505]],.018,black,P.hms);roundLine([[0,-.183,.539],[.047,-.222,.525],[.104,-.209,.519],[.142,-.174,.505]],.018,black,P.hms)}
  P.hmo=group(H);mesh(sphere(.103,.078,.026,0,-.202,can?.548:.53,22,16),dark,P.hmo);mesh(sphere(.058,.024,.016,0,-.23,can?.569:.551,16,10),thread('#ef8aab',env),P.hmo);if(!can)roundLine([[0,-.12,.536],[0,-.148,.54]],.015,black,P.hmo);
  P.hea=group(H);for(const s of[-1,1]){roundLine([[s*.09,.12,ez+.02],[s*.21,.074,ez+.038],[s*.29,.095,ez]],.021,black,P.hea);roundLine([[s*.15,.145,ez+.021],[s*.31,.22,ez-.034]],.022,black,P.hea)}P.heb=group(H);P.hmg=group(H);roundLine([[-.10,-.18,.54],[0,-.19,.56],[.10,-.18,.54]],.022,black,P.hmg);
  }
  q.face=(closed,open)=>{const a=!!q.angry;P.hec.visible=!!closed&&!a;P.heo.visible=!closed&&!a;P.hgl.visible=!closed&&!a;P.hmo.visible=!!open;P.hms.visible=!open&&!a;P.hbr.visible=!a;P.hea.visible=a;P.hmg.visible=a&&!open;P.heb.visible=false};q.face(false,false)
}
function ears(q,kind,head,env,palette){const body=soft(palette.body,env),inset=soft(palette.inner,env,{bumpScale:.02});q.ears=[];
  for(const s of[-1,1]){const cat=kind==='cat',g=group(head);g.position.set(s*(cat?.30:.20),cat?.28:.38,-.015);q.ears.push(g);
    mesh(sphere(cat?.19:.154,cat?.28:.38,.126).rotateZ(-s*(cat?.36:.25)).translate(s*(cat?.03:.05),cat?.11:.335,-.01),body,g);
    mesh(sphere(cat?.104:.102,cat?.185:.293,.055).rotateZ(-s*(cat?.36:.25)).translate(s*(cat?.04:.05),cat?.12:.35,.094),inset,g)}
}
// Rounded stuffed panels. Keep the two bone weights continuous across the cuff.
function stuffedLimbs(q,env,palette,parent){
  for(let i=0;i<4;i++){
    const side=i%2?1:-1,arm=i<2;
    const g=sphere(1,1,1,0,0,0,48,48),p=g.attributes.position;
    const colors=[],weights=[],rose=new T.Color(palette.body),ivory=new T.Color(palette.inner);
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j),t=(1-y)/2;
      const k=clamp((t-.34)/.32,0,1);
      weights.push(k*k*(3-2*k));
      colors.push(...rose.clone().lerp(ivory,arm?clamp((t-.66)*30,0,1):0).toArray());
      if(arm){
        const w=.112*(1+.25*t*t);
        p.setXYZ(j,side*(.362-.183*y)+x*w*.79,.707+.20*y+side*x*w*.61,.02+.11*t+z*w);
      }else{
        const h=Math.sign(y)*Math.pow(Math.abs(y),.76);
        const w=.166*(1+.34*y*y+.08*y);
        p.setXYZ(j,side*(.19+.005*y)+x*w,.258+.258*h,.043+.044*t+z*w*1.09);
      }
    }
    g.setAttribute('aBlend',new T.Float32BufferAttribute(weights,1));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const m=flexMaterial(soft('#ffffff',env,{vertexColors:true,bumpScale:.013,sheen:.38}),q,i);
    mesh(g,m,parent).name='plush-limb-'+i;
  }
}
function stuffedRabbit(q,env,palette){
  const P=q.parts,body=soft(palette.body,env,{bumpScale:.014,sheen:.38});
  P.fb=group(q.root);
  const torso=sphere(1,1,1,0,0,0,64,48),p=torso.attributes.position;
  for(let j=0;j<p.count;j++){
    const y=p.getY(j),w=1-.21*y+.14*y*y;
    p.setXYZ(j,.383*w*p.getX(j),.548+.37*y,.025+.31*w*p.getZ(j)-.006*Math.exp(-900*p.getX(j)**2));
  }
  torso.computeVertexNormals();P.torso=mesh(torso,body,P.fb);
  stuffedLimbs(q,env,palette,P.fb);
  P.ft=group(q.root);P.ft.position.set(0,.52,-.26);
  mesh(sphere(.145,.145,.145),body,P.ft);
  const head=sphere(1,1,1,0,0,0,80,64),v=head.attributes.position;
  for(let j=0;j<v.count;j++){
    const x=v.getX(j),y=v.getY(j),z=v.getZ(j);
    const w=1-.037*y+.055*y*y;
    v.setXYZ(j,x*.724*w,-.13+.59*y+.046*Math.min(0,y)**4,.534*z*w-.005*Math.exp(-900*x*x));
  }
  head.computeVertexNormals();P.fh=mesh(head,body,q.HD);
  q.ears=[];
  for(const s of [-1,1]){
    const ear=group(P.fh);q.ears.push(ear);ear.position.set(s*.145,.276,-.06);
    const g=sphere(1,1,1,0,0,0,80,68),a=g.attributes.position,colors=[];
    const pink=new T.Color(palette.body),cream=new T.Color(palette.inner);
    for(let j=0;j<a.count;j++){
      const x=a.getX(j),y=a.getY(j),z=a.getZ(j),w=1+.28*y;
      const d=Math.hypot(x/.57,(y+.065)/.80);
      const inset=z>0?clamp((1-d)*6,0,1):0;
      const bend=q.variant==='sis'?(s>0?.39:.18):q.variant==='mum'?.23:s>0?.205:.145;
      a.setXYZ(j,.218*x*w+s*bend*(y+1)*.45,.36+.462*y,.15*z-.033*inset*inset*(3-2*inset)+.034*y*y);
      colors.push(...pink.clone().lerp(cream,clamp(inset*2,0,1)).toArray());
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    if(q.variant==='sis')g.scale(.93,.79,1);
    mesh(g,soft('#ffffff',env,{vertexColors:true,bumpScale:.014,sheen:.38}),ear);
  }
}
function bunny(q,env,palette,kind){const root=q.root,H=q.HD,P=q.parts,body=soft(palette.body,env),seam=thread(palette.seam,env,{bumpScale:.007});P.fb=group(root);mesh(sphere(.368,.466,.282,0,.795,.015,40,30),body,P.fb);limbs(q,env,palette,P.fb);
  // Тонкий срединный шов, без проволочного контура.
  const bodyPts=[];for(let i=0;i<=10;i++){const y=.38+i*.081;bodyPts.push([0,y,.282*Math.sqrt(Math.max(.03,1-((y-.795)/.466)**2))+.016])}roundLine(bodyPts,.006,seam,P.fb);
  P.ft=group(root);P.ft.position.set(0,.66,-.19);mesh(sphere(.175,.171,.16,0,0,-.09,24,18),body,P.ft);
  const shape=[.59,.493,.472,.025];
  P.fh=mesh(sphere(...shape.slice(0,3),0,shape[3],0,48,36),body,H);ears(q,kind,P.fh,env,palette);
  // Шов головы спереди и сверху даёт ощущение сшитой мягкой игрушки.
  const stitch=[];for(let j=0;j<=22;j++){const y=-.44+j*.041;stitch.push([0,y,pathOnEllipsoid(0,y,...shape,.002)])}roundLine(stitch,.0065,seam,P.fh);
  if(kind==='cat'){for(const s of[-1,1]){for(let i=0;i<3;i++){const y=-.09+(i-1)*.056,x0=s*.26,x1=s*(.38+.015*i);ellipsoidLine([[x0,y],[x1,y+(.016*(i-1))]],.59,.493,.472,.025,seam,P.fh,.009)}}}
}
// Шёлкографика по ткани: оригинальная молния-звезда, мягкий серебристый орнамент,
// надписи из референса. Не используем чужой готовый графический товарный знак.
let LABEL;
function labelTexture(){if(LABEL)return LABEL;const c=document.createElement('canvas');c.width=1024;c.height=1536;const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.lineCap='round';x.lineJoin='round';
  const line=(pts,w,col)=>{x.beginPath();x.moveTo(...pts[0]);pts.slice(1).forEach(p=>x.lineTo(...p));x.lineWidth=w;x.strokeStyle=col;x.stroke()};
  // Тонкие серебряные узоры по бокам этикетки, словно стежки.
  for(const s of[-1,1]){for(let i=0;i<4;i++){const X=512+s*(320+i*34);x.beginPath();x.moveTo(X,136+i*60);x.bezierCurveTo(512+s*(430+i*17),370+i*95,512+s*(225+i*30),650+i*79,512+s*(405+i*20),900+i*56);x.lineWidth=7;x.strokeStyle='rgba(137,147,157,.23)';x.stroke();x.beginPath();x.moveTo(X,1050+i*50);x.bezierCurveTo(512+s*470,1190+i*25,512+s*140,1310+i*35,512+s*420,1450+i*18);x.stroke()}}
  x.textAlign='center';x.textBaseline='middle';x.fillStyle='#24242b';x.font='800 61px Arial, sans-serif';x.fillText('ZERO SUGAR',512,128);
  // Мягкий асимметричный символ электрической искры (не клон логотипа).
  const bolt=[[553,226],[378,464],[482,475],[421,655],[665,371],[545,371],[609,226],[553,226]];x.beginPath();x.moveTo(...bolt[0]);bolt.slice(1).forEach(p=>x.lineTo(...p));x.fillStyle='#aeb5bc';x.fill();x.strokeStyle='#37343a';x.lineWidth=19;x.stroke();line([[566,256],[420,440],[513,448]],6,'#ebedf0');
  for(const [cx,cy,s]of[[288,359,1],[748,498,.8],[326,589,.56]]){x.beginPath();x.moveTo(cx,cy-29*s);x.lineTo(cx+8*s,cy-8*s);x.lineTo(cx+29*s,cy);x.lineTo(cx+8*s,cy+8*s);x.lineTo(cx,cy+29*s);x.lineTo(cx-8*s,cy+8*s);x.lineTo(cx-29*s,cy);x.lineTo(cx-8*s,cy-8*s);x.closePath();x.fillStyle='#aab4be';x.fill();x.lineWidth=6;x.strokeStyle='#949da5';x.stroke()}
  const text=(s,y,size)=>{x.font=`800 ${size}px Arial, sans-serif`;x.fillStyle='#262429';x.fillText(s,512,y);x.lineWidth=3;x.strokeStyle='rgba(70,65,68,.65)';x.strokeText(s,512,y)};text('МОНСТРИК',1055,94);text('E N E R G Y',1160,52);text('ULTRA WHITE',1240,66);line([[360,1296],[664,1296]],4,'rgba(125,132,142,.5)');
  LABEL=new T.CanvasTexture(c);LABEL.colorSpace=T.SRGBColorSpace;LABEL.anisotropy=4;LABEL.userData.keep=1;return LABEL;
}
function canRadius(y){const a=[[-1.0,0],[-.99,.28],[-.96,.4],[-.90,.475],[-.78,.52],[.72,.52],[.84,.5],[.93,.44],[.98,.33],[1.0,0]];for(let i=1;i<a.length;i++)if(y<=a[i][0]){const k=(y-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[i-1][1]+k*(a[i][1]-a[i-1][1])}return 0}
function canBody(){const a=[[-1,0],[-.995,.24],[-.982,.33],[-.962,.40],[-.93,.443],[-.89,.476],[-.84,.501],[-.78,.52],[-.56,.529],[-.24,.53],[.1,.528],[.45,.526],[.72,.52],[.79,.511],[.845,.493],[.89,.473],[.929,.441],[.957,.39],[.978,.315],[.989,.22],[.995,0]];return new T.LatheGeometry(a.map(([y,r])=>new T.Vector2(r,y)),56)}
function canLabel(){const p=[],u=[],ix=[],N=28,M=40;for(let j=0;j<=M;j++){const v=j/M,y=-.82+v*1.66,rad=canRadius(y)+.036;for(let i=0;i<=N;i++){const t=i/N,ang=(t-.5)*2.12;p.push(Math.sin(ang)*rad,y,Math.cos(ang)*rad*1.02);u.push(t,v);if(i<N&&j<M){const k=j*(N+1)+i;ix.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
function can(q,env,palette){const H=q.HD,P=q.parts;P.fb=group(q.root);limbs(q,env,palette,P.fb);P.ft=group(q.root);
  const ivory=soft(palette.body,env,{bumpScale:.026}),rim=soft('#adadb0',env,{bumpScale:.035}),edge=soft('#c6c7c6',env,{bumpScale:.026});P.fh=mesh(canBody().scale(1,1,1.02),ivory,H);
  // Валик-крышка и нижний шов — именно ткань, а не металлическая жесть.
  mesh(new T.TorusGeometry(.426,.071,20,56).rotateX(PI/2).translate(0,.943,0),rim,P.fh);mesh(sphere(.428,.048,.431,0,.973,0,40,14),rim,P.fh);mesh(new T.TorusGeometry(.415,.043,16,48).rotateX(PI/2).translate(0,-.94,0),edge,P.fh);
  mesh(canLabel(),soft('#ffffff',env,{map:labelTexture(),transparent:true,alphaTest:.012,depthWrite:false,bumpScale:.009,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:T.DoubleSide}),P.fh);
  const seam=thread('#acafad',env);roundLine([[0,-.8,-.522],[0,-.3,-.535],[0,.3,-.535],[0,.8,-.498]],.007,seam,P.fh);
}
function headgear(q,env){const P=q.parts,H=q.HD,can=q.plush==='he',top=can?.94:.43,faceZ=can?.55:.51;const colors={c1:'#f3b3bd',c2:'#b9b5b1',c3:'#dc4e63',c4:'#312943',fl:'#f0b857',g:'#4c3345'};
  for(const k of['c1','c2','c3','c4']){const m=soft(colors[k],env),g=P['h'+k]=group(H),r=can?.43:.235,base=top+(can?.035:.065),z=can?0:.105;
    if(k==='c3'){
      // Колпак с мягким согнутым кончиком и отдельным меховым краем.
      const h=can?.43:.37,profile=[[0,r],[.035,r*.97],[h*.27,r*.78],[h*.52,r*.48],[h*.77,r*.24],[h*.92,r*.115],[h,0]],geo=new T.LatheGeometry(profile.map(([y,x])=>new T.Vector2(x,y)),36),p=geo.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),f=y/h;p.setX(i,p.getX(i)+Math.pow(f,1.7)*r*.62);p.setY(i,y+base);p.setZ(i,p.getZ(i)+z)}geo.computeVertexNormals();mesh(geo,m,g);
      const fleece=soft('#fff6e5',env,{bumpScale:.05});mesh(new T.TorusGeometry(r*.92,can?.055:.045,14,40).rotateX(PI/2).translate(0,base, z),fleece,g);mesh(sphere(can?.085:.066,can?.085:.066,can?.085:.066,r*.62,base+h,z,24,16),fleece,g);
    }else if(k==='c1'){
      mesh(sphere(r,r*.43,r*.91,0,base, z,32,20),m,g);mesh(new T.TorusGeometry(r*.85,.034,12,32).rotateX(PI/2).translate(0,base-.035,z),m,g);mesh(sphere(r*.86,.028,r*.51,0,base-.055,z+r*.61,26,12),m,g);
    }else if(k==='c2'){
      mesh(sphere(r*.82,.115,r*.78,0,base+.075,z,32,20),m,g);mesh(sphere(r*1.22,.027,r*1.14,0,base-.005,z,40,12),m,g);mesh(new T.TorusGeometry(r*.78,.026,10,36).rotateX(PI/2).translate(0,base+.02,z),soft('#a27659',env),g);
    }else{
      mesh(sphere(r*1.1,r*.48,r,0,base+.02,z,32,20),m,g);mesh(sphere(r*.90,.038,r*.35,0,base-.035,z+r*.58,24,12),m,g);
    }g.visible=false;g.userData.tint=m}
  P.hfl=group(H);const fl=soft('#ffe19b',env);for(let i=0;i<5;i++){const a=i*TAU/5;mesh(sphere(.073,.073,.035,.40+.09*Math.cos(a),top-.02+.09*Math.sin(a),.33,16,10),fl,P.hfl)}mesh(sphere(.05,.05,.052,.40,top-.02,.35,16,10),soft('#a9764e',env),P.hfl);P.hfl.visible=false;P.hfl.userData.tint=fl;
  const frames=(k,dark)=>{const g=P[k]=group(H),m=thread(dark?'#352645':'#bd9461',env);for(const s of[-1,1]){const a=new T.TorusGeometry(.125,.022,10,24);a.scale(1.1,.83,1).translate(s*.22,.07,faceZ+.026);mesh(a,m,g);if(dark)mesh(sphere(.125,.089,.015,s*.22,.07,faceZ+.022,22,14),soft('#29243b',env,{roughness:.24,bumpScale:0}),g)}roundLine([[-.083,.09,faceZ+.03],[0,.113,faceZ+.045],[.083,.09,faceZ+.03]],.014,m,g);g.visible=false};frames('hg1',true);frames('hg2',false);
  P.hbl=group(H);mesh(sphere(.38,.115,.065,0,.07,faceZ+.01,28,15),soft('#cf8aa6',env),P.hbl);P.hbl.visible=false;
  if(q.eyeSpacing)for(const accessory of [P.hg1,P.hg2,P.hbl]){
    accessory.position.set(0,-.2,.048);
    accessory.scale.x=.84;
  }
}
// Шарф: вязаное кольцо под подбородком, узел сбоку и два хвоста с полосками и бахромой.
let KNIT;function knit(){if(KNIT)return KNIT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#bdbdbd';x.fillRect(0,0,64,64);x.lineCap='round';for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(const s of[-1,1]){x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();x.moveTo(a*16+8,b*16+13);x.lineTo(a*16+8+s*5,b*16+3);x.stroke()}KNIT=new T.CanvasTexture(c);KNIT.wrapS=KNIT.wrapT=T.RepeatWrapping;KNIT.colorSpace=T.SRGBColorSpace;KNIT.userData.keep=1;return KNIT}
const uvs=(g,a,b)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*a,u.getY(i)*b);return g};
// Raise the sides over the shoulders, including the trim on the knitted snood.
function drapeWrap(obj){
  const geo=obj.geometry,p=geo.attributes.position
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i)-.04
    const lift=Math.max(0,1-((Math.atan2(z,Math.abs(x))-.24)/.78)**2)
    p.setXYZ(i,x*(1-.09*lift),p.getY(i)+.29*lift*lift,z+.04)
  }
  geo.computeVertexNormals()
}
function scarf(q,env){const P=q.parts,can=q.plush==='he',g=P.bn=group(q.root),m=soft('#c8283c',env,{map:knit(),bumpMap:knit(),bumpScale:.5}),cream=soft('#fff3e0',env),R=can?.572:.345,y=can?.885:.80,t=can?.074:.082,kz=can?1:.93,cz=can?.04:.035;
  const ring=(dy,r,tt,rz)=>mesh(uvs(new T.TorusGeometry(r,tt,16,60),26,4).rotateX(PI/2).scale(1,1.12,kz).rotateZ(rz).translate(0,y+dy,cz),m,g);ring(0,R,t,.03);ring(-.045,R*1.015,t*.82,-.05);if(can)g.children.forEach(drapeWrap);
  const kx=can?.25:.13,fz=x=>can?cz+Math.sqrt(Math.max(.01,(R+.02)**2-x*x)):cz+R*kz*Math.sqrt(1-(x/R)**2)+.02,bz=(x,Y)=>can?fz(x)+.0:.035+.345*Math.sqrt(Math.max(.05,1-((Y-.548)/.42)**2-(x/.43)**2));
  mesh(uvs(sphere(.098,.105,.085,kx,y-.015,fz(kx)+.035,24,18),5,5),m,g);
  for(const[dx,len,r]of[[-.045,can?.47:.35,-.1],[.06,can?.38:.27,.13]]){const N=14,W=can?.15:.115,p=[],u=[],ix=[],tail=(k,e)=>{const Y=y-.06-len*k,X=kx+dx+r*len*k+e*W*.5;return[X,Y,Math.max(bz(kx+dx+r*len*k,Y),bz(kx,y-.12)*.92)+.05]};
    // хвост — мягкая лента с толщиной
    for(let a=0;a<=N;a++){const k=a/N,[x0,Y,z]=tail(k,0),w=W*(.72+.28*Math.min(1,k*3))*.5;for(let b=0;b<12;b++){const q1=b/12*TAU,c=Math.cos(q1),s2=Math.sin(q1);p.push(x0+w*Math.sign(c)*Math.pow(Math.abs(c),.6),Y,z+.034*Math.sign(s2)*Math.pow(Math.abs(s2),.7));u.push(b/12*8,k*7);if(a<N){const A=a*12+b,B=a*12+(b+1)%12;ix.push(A,A+12,B,B,A+12,B+12)}}}
    const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));o.setIndex(ix);o.computeVertexNormals();const mm=mesh(o,m,g);mm.name='scarf-tail';
    for(const k of[.72,.86]){const[x0,Y,z]=tail(k,0);mesh(new T.CapsuleGeometry(.041,W*.93,4,12).rotateZ(PI/2).scale(1,.62,1).translate(x0,Y,z),cream,g)}
    for(let b=0;b<6;b++){const[x0,Y,z]=tail(1,(b/5-.5)*1.7);mesh(new T.CapsuleGeometry(.0135,.055,3,8).translate(x0,Y-.03,z),b%2?cream:m,g)}}
  g.userData.tint=m;g.visible=false}
// Военная форма для «Ночной тревоги»: китель с рукавами, брюки, ремень, сапоги, погоны; у него каска, у неё генеральская фуражка.
let CAMO;function camo(){if(CAMO)return CAMO;const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#75804a';x.fillRect(0,0,512,512);let z=77;const rn=()=>{z=(Math.imul(z,1664525)+1013904223)|0;return(z>>>0)/4294967296};for(const[f,n,r]of[['#8f9a5e',13,60],['#4f5d33',15,56],['#6d5236',10,46],['#39452a',9,34]])for(let i=0;i<n;i++){const X=rn()*512,Y=rn()*512,L=Array.from({length:9},(_,k)=>[k/9*TAU,r*(.55+rn()*.8)]);for(const ox of[-512,0,512])for(const oy of[-512,0,512]){x.fillStyle=f;x.beginPath();const pt=k=>{const[a,d]=L[k%9];return[X+ox+Math.cos(a)*d*1.35,Y+oy+Math.sin(a)*d*.75]};let[a,b]=pt(0),[e,h]=pt(8);x.moveTo((a+e)/2,(b+h)/2);for(let k=0;k<9;k++){const[u,v]=pt(k),[u2,v2]=pt(k+1);x.quadraticCurveTo(u,v,(u+u2)/2,(v+v2)/2)}x.fill()}}CAMO=new T.CanvasTexture(c);CAMO.colorSpace=T.SRGBColorSpace;CAMO.wrapS=CAMO.wrapT=T.RepeatWrapping;CAMO.anisotropy=4;CAMO.userData.keep=1;return CAMO}
// кусок готовой сетки чуть большего размера: рукав из лапы, китель из туловища
function shellOf(g0,off,keepIt,ua=1,ub=1){const g=g0.clone(),p=g.attributes.position,n=g.attributes.normal,ix=[],o=g0.index.array;for(let i=0;i<o.length;i+=3)if(keepIt(o[i],g0)&&keepIt(o[i+1],g0)&&keepIt(o[i+2],g0))ix.push(o[i],o[i+1],o[i+2]);for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*off,p.getY(i)+n.getY(i)*off,p.getZ(i)+n.getZ(i)*off);g.setIndex(ix);g.deleteAttribute('color');return uvs(g,ua,ub)}
const star=(r,d=.02)=>{const s=new T.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,k=i%2?r*.45:r;s[i?'lineTo':'moveTo'](Math.cos(a)*k,Math.sin(a)*k)}return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2})};
function uniform(q,env){const P=q.parts,R=q.root,H=q.HD,can=q.plush==='he',g=P.bm,h=P.hmil,cm=soft('#ffffff',env,{map:camo(),bumpScale:.03}),dark=soft('#4a5530',env),brown=soft('#6a4128',env,{roughness:.6}),black=soft('#2b2a30',env,{roughness:.5,sheen:.2}),gold=new T.MeshStandardMaterial({color:'#f0be4a',roughness:.28,metalness:.55,envMap:env,envMapIntensity:1.2}),red=soft('#a32434',env),kh=soft('#69743f',env);gold.userData.keep=1;
  const L=[0,1,2,3].map(i=>P.fb.children.find(o=>o.name==='plush-limb-'+i)),rab=!can&&!!q.eyeSpacing,par=(i,G)=>{const v=G.attributes.uv.getY(i);return rab?1-v:v};
  for(let i=0;i<4;i++){const G=L[i].geometry,arm=i<2,cut=arm?.6:.72,F=(geo,m)=>mesh(geo,flexMaterial(m,q,i),g);F(shellOf(G,.017,(k,o)=>par(k,o)<cut,arm?2:2.4,2),arm?cm:rab?cm:dark);F(shellOf(G,.03,(k,o)=>par(k,o)>cut-.09&&par(k,o)<cut+.015),dark);
    if(!arm){const c=q.rig.CH[i].H;F(shellOf(G,.024,(k,o)=>par(k,o)>=cut-.05),black);F(lowerGeo(sphere(can?.176:.172,can?.142:.12,can?.21:.205,c.x,c.y+(can?.014:-.0),c.z+.022,28,20)),black);F(lowerGeo(sphere(can?.182:.178,.034,can?.216:.211,c.x,c.y-(can?.105:.092),c.z+.022,28,10)),brown)}}
  // китель
  let front,belt,by,top;if(can){const r=.592,prof=[[.555,.315],[r,.37],[r+.004,.62],[r,.88],[r-.004,.955],[r-.03,.975]];mesh(uvs(new T.LatheGeometry(prof.map(v=>new T.Vector2(...v)),64),5,1.3).translate(0,0,.04),cm,g);by=.47;belt=new T.TorusGeometry(r+.002,.036,12,64).rotateX(PI/2).scale(1,1.25,1).translate(0,by,.04);front=(x,y)=>.04+Math.sqrt(r*r-x*x);top=.955;mesh(new T.TorusGeometry(r-.012,.036,12,64).rotateX(PI/2).scale(1,1.2,1).translate(0,.965,.04),dark,g)}
  else{const T0=P.fb.children[0].geometry,yy=(i,G)=>(G.attributes.position.getY(i)-.548)/.37;mesh(shellOf(T0,.02,(k,o)=>yy(k,o)>-.36&&yy(k,o)<.93,4,3),cm,g);mesh(shellOf(T0,.016,(k,o)=>yy(k,o)<=-.28,4,3),cm,g);by=.44;belt=shellOf(T0,.042,(k,o)=>yy(k,o)>-.42&&yy(k,o)<-.17);front=(x,y)=>{const Y=(y-.548)/.37,w=1-.21*Y+.14*Y*Y;return .025+.31*w*Math.sqrt(Math.max(.02,1-Y*Y-(x/(.383*w))**2))+.02};top=.83;mesh(new T.TorusGeometry(.262,.042,12,44).rotateX(PI/2).scale(1.05,1.15,.93).translate(0,.828,.03),dark,g)}
  mesh(belt,brown,g);const plate=(w,hh,d,x,y,m,ry=0,o=.012)=>mesh(new T.CapsuleGeometry(hh/2,Math.max(.001,w-hh),4,12).rotateZ(PI/2).scale(1,1,d/hh).rotateY(ry).translate(x,y,front(x,y)+o),m,g);
  const bz=front(0,by)+(can?.034:.045);{const b=new T.Shape(),a=can?.085:.068,k=can?.062:.05;b.moveTo(-a,-k);b.lineTo(a,-k);b.lineTo(a,k);b.lineTo(-a,k);b.closePath();mesh(new T.ExtrudeGeometry(b,{depth:.016,bevelEnabled:true,bevelSize:.012,bevelThickness:.01,bevelSegments:3}).translate(0,by,bz-.004),gold,g);mesh(star(can?.042:.034,.008).translate(0,by,bz+.022),red,g)}
  // планка с пуговицами, карманы, погоны и орден
  const ys=can?[.61,.73,.85]:[.555,.65,.745];for(const y of ys)mesh(sphere(.024,.024,.014,0,y,front(0,y)+.012,14,10),gold,g);
  const px=can?.27:.17,py=can?.72:.655,ry=can?.47:.42;for(const s of[-1,1]){plate(can?.2:.135,can?.17:.115,.026,s*px,py-.03,kh,s*ry,.006);plate(can?.21:.143,can?.06:.045,.03,s*px,py+(can?.045:.03),dark,s*ry,.014);mesh(sphere(.015,.015,.01,s*px,py+(can?.03:.018),front(s*px,py)+.034,10,8),gold,g)}
  const E=can?[.53,1.085,.07]:[.235,.888,.03];for(const s of[-1,1]){const e=group(g);e.position.set(s*E[0],E[1],E[2]);e.rotation.z=-s*(can?.72:.62);mesh(new T.BoxGeometry(can?.2:.17,.026,can?.2:.125),can?dark:red,e);mesh(new T.BoxGeometry(can?.21:.18,.014,can?.21:.137).translate(0,-.012,0),gold,e);if(!can)for(const x of[-.045,.025])mesh(star(.032,.008).rotateX(-PI/2).translate(x,.014,0),gold,e);else mesh(new T.BoxGeometry(.03,.012,.2).translate(.02,.016,0),gold,e)}
  if(!can){mesh(new T.BoxGeometry(.05,.05,.012).translate(.17,.735,front(.17,.7)+.0),red,g);mesh(star(.042,.012).rotateY(.42).translate(.18,.69,front(.18,.69)+.022),gold,g)}
  // головные уборы
  if(can){const hy=.80;const cap=new T.SphereGeometry(1,48,24,0,TAU,0,PI/2).scale(.625,.40,.625);mesh(uvs(cap.translate(0,hy,0),4,1.6),cm,h);mesh(new T.TorusGeometry(.622,.042,14,60).rotateX(PI/2).translate(0,hy,0),dark,h);mesh(new T.TorusGeometry(.607,.022,10,60).rotateX(PI/2).translate(0,hy+.075,0),brown,h);mesh(star(.095,.02).rotateX(-.42).translate(0,hy+.155,.572),gold,h);}
  else{const e=group(h);e.position.set(0,.445,.13);e.rotation.x=.16;mesh(uvs(new T.LatheGeometry([[.226,.0],[.236,.085],[.30,.13],[.318,.168],[.29,.196],[.17,.232],[.0,.235]].map(v=>new T.Vector2(...v)),48),4,1.3),cm,e);mesh(new T.CylinderGeometry(.238,.236,.086,48,1,true).translate(0,.043,0),red,e);mesh(new T.TorusGeometry(.238,.011,8,48).rotateX(PI/2).translate(0,.09,0),gold,e);const v=new T.SphereGeometry(1,32,12,0,PI,0,PI/2).scale(.236,.034,.19);mesh(v.rotateX(.2).translate(0,.006,.135),black,e);roundLine([[-.2,.028,.15],[-.1,.02,.225],[0,.017,.245],[.1,.02,.225],[.2,.028,.15]],.011,gold,e);mesh(star(.058,.014).rotateX(-.35).translate(0,.12,.262),gold,e)}
}
function clothes(q,env){const P=q.parts,R=q.root,can=q.plush==='he',s=can?1.03:.7,m=(color)=>soft(color,env);const shell=(k,color,geo)=>{const g=P[k]=group(R),mat=m(color);mesh(geo,mat,g);g.userData.tint=mat;g.visible=false;return g};
  // Съёмные аксессуары — собственные формы, под пропорции именно этих героев.
  // В одежде канистра остаётся узнаваемой: поясной жилет и ворот ниже лица.
  const rad=can?.535:.379;
  const waist=can?.64:.81;
  scarf(q,env);
  const vestShape=()=>{const r=rad+.025;const points=[new T.Vector2(r*.75,waist-.34),new T.Vector2(r*.96,waist-.26),new T.Vector2(r,waist+.11),new T.Vector2(r*.82,waist+.24)];return new T.LatheGeometry(points,40,-2.62,5.24)};
  shell('bv','#e7a26e',vestShape());shell('bt','#b0c9d8',new T.LatheGeometry([new T.Vector2(rad*.72,waist-.36),new T.Vector2(rad+.03,waist-.24),new T.Vector2(rad+.025,waist+.17),new T.Vector2(rad*.76,waist+.29)],42));
  if(q.roundPlush){
    P.bk=group(R);P.bk.visible=false;
    q.prepareSuit=()=>{if(!P.bk.children.length)velour(q,env,P.bk,{soft,thread,mesh,flexMaterial,roundLine,sphere,merged})};
  }else{
  const suitProfile=[[rad*.76,waist-.42],[rad+.045,waist-.24],[rad+.05,waist+.16],[rad*.83,waist+.32]],suit=shell('bk','#a65468',new T.LatheGeometry(suitProfile.map(v=>new T.Vector2(...v)),42));
  // Спортивные полоски вшиты в костюм, двигаются вместе с ним.
  const piping=thread('#fff2ed',env);for(const side of[-1,1])for(const offset of[0,.13]){const angle=side*(.78+offset);roundLine(suitProfile.map(([r,y])=>[(r+.007)*Math.sin(angle),y,(r+.007)*Math.cos(angle)]),.012,piping,suit)}
  }
  // форму шьём только когда она понадобилась
  P.bm=group(R);P.hmil=group(q.HD);P.bm.visible=P.hmil.visible=false;q.prepareForm=()=>{if(!P.bm.children.length)uniform(q,env)};
  if(q.variant==='mum'||q.variant==='sis'){
    const top=q.variant==='mum'?P.bt:P.bv;
    top.children[0].geometry.dispose();
    top.children[0].geometry=new T.LatheGeometry([[.296,.306],[.385,.327],[.41,.4],[.427,.515],[.406,.62],[.35,.725],[.249,.86]].map(([r,y])=>new T.Vector2(r,y)),56);
    top.position.z=.024;top.scale.z=.85;
    const piping=thread('#fff0d9',env);
    mesh(new T.TorusGeometry(.389,.014,10,56).rotateX(PI/2).translate(0,.336,0),piping,top);
    if(q.variant==='sis')P.hfl.position.set(.03,-.08,.025);
    else {P.hc2.scale.set(1.58,1.14,1.45);P.hc2.position.y=-.134}
  }
  P.bs=group(R);const shoes=m('#dba4aa');for(let i=2;i<4;i++){const h=q.rig.CH[i].H;mesh(lowerGeo(sphere(.15,.122,.184,h.x,h.y+.008,h.z+.014,24,16)),flexMaterial(shoes,q,i),P.bs)}P.bs.visible=false;P.bs.userData.tint=shoes;
}
// Поддерживает прежние ключи/жесты и безопасен для всех специальных поз сцен.
export function makePlush(who,env,N=8,variant='stage'){
  const R=group(),H=group(R),kind=who==='he'?'he':who==='cat'?'cat':who==='doll'?'doll':'she',canKind=kind==='he',P={},C=PATTERN[variant]||PATTERN[kind]||PATTERN.she;
  R.rotation.order='YXZ';H.position.set(0,canKind?1.28:1.53,canKind?.04:.08);
  const roundPlush=C===PATTERN.she||kind==='doll'||variant==='mum'||variant==='sis';
  const q={roundPlush,root:R,HD:H,parts:P,plush:kind,variant,rig:makeRig(canKind||kind==='cat'?'he':'she',roundPlush?[-1,1].map(s=>flip(s,[[.19,.90,.025,.11],[.31,.78,.06,.12],[.42,.66,.09,.12],[.505,.555,.12,.11]])).concat([-1,1].map(s=>flip(s,[[.19,.47,.04,.16],[.19,.34,.06,.17],[.19,.2,.08,.16],[.19,.1,.085,.14]]))):neutral(kind)),uArm:{value:V(0,0,1)},uRun:{value:new T.Vector2()},uTail:{value:new T.Vector2()},uTone:{value:V(1,1,1)},talk:0,happy:0,blink:2.1,shells(){},addParts(){},look(rx,ry,rz){if(canKind){H.rotation.set(clamp(rx*.58,-.16,.16),clamp(ry*.8,-.5,.5),clamp(rz*.47,-.15,.15))}else H.rotation.set(rx,ry,rz)}};
  q.rig.solid=canKind?SOLID.he:roundPlush?SOLID.she:SOLID.def;
  q.bounds={head:[0,canKind?1.28:1.53,canKind?.04:.08],top:canKind?2.3:2.66,halfWidth:canKind?.54:roundPlush?.724:.60,tail:canKind?null:[0,.66,-.28]};
  if(canKind)can(q,env,C);else if(roundPlush)stuffedRabbit(q,env,C);else bunny(q,env,C,kind);P.b=group(R);faceParts(q,env,kind,C);headgear(q,env);clothes(q,env);
  q.wear=o=>{o=o||{};q.on=o;const toggle=(k,v,c)=>{const p=P[k];if(!p)return;p.visible=!!v;if(c&&p.userData.tint){p.userData.tint.color.set(c);if(k==='bs')p.traverse(z=>{if(z.isMesh)z.material.color.set(c)})}};const h=o.head?.part;for(const k of['fl','c1','c2','c3','c4','mil'])toggle('h'+k,h===k,o.head?.color);toggle('hbl',o.blind);q.neck=o.neck;toggle('bn',o.neck&&!q.warm,o.neck?.color);const g=o.glasses?.part;toggle('hg1',g==='g1');toggle('hg2',g==='g2');const t=o.top;if(P.torso)P.torso.visible=t?.part!=='k';if(t?.part==='k')q.prepareSuit?.();if(t?.part==='m'||h==='mil')q.prepareForm?.();for(const k of['v','t','k','m'])toggle('b'+k,t?.part===k,t?.color);toggle('bs',o.shoes,o.shoes?.color);for(const v of P.bn.children)v.visible=true;fit24(q,env,o)};q.wear({});q.face(false,false);
  if(kind==='doll'){
    // The shop display uses the exact same garment as the fitting.
    H.visible=P.fb.visible=P.ft.visible=false;
    const wood=thread('#9d6546',env),brass=thread('#d8ad67',env);
    mesh(new T.CylinderGeometry(.132,.15,.19,32).translate(0,.93,0),wood,R);
    mesh(sphere(.145,.044,.145,0,1.027,0),brass,R);
    mesh(new T.CylinderGeometry(.032,.032,.42,16).translate(0,-.083,0),brass,R);
    mesh(new T.CylinderGeometry(.33,.38,.06,40).translate(0,-.298,0),wood,R);
    const faceKeys=['heo','hec','hgl','hbr','h','hms','hmo','hea','heb','hmg'];q.face=()=>faceKeys.forEach(k=>P[k].visible=false);q.face()}
  // Мягкие детали реагируют на те же импульсы, что физика и анимация бега.
  q.flexDetails=()=>{const {x,y}=q.uTail.value,run=q.uRun.value;if(q.ears)q.ears.forEach((g,i)=>{const s=i?1:-1,d=q.eyeSpacing?.52:1;g.rotation.set(d*clamp(-y*.28+run.x*.11*Math.sin(run.y+i),-.34,.34),0,d*clamp(-x*.24+s*y*.11,-.42,.42))});if(!canKind)P.ft.rotation.set(clamp(-y*.8,-.4,.4),clamp(x*.75,-.7,.7),0)};
  if(variant==='ride'){// seated: hands hold the back/handle and legs hug the bike
    const r=q.rig;r.to(0,-.43,.93,.53);r.to(1,.43,.93,.53);r.to(2,-.43,.24,.35);r.to(3,.43,.24,.35);r.snap();r.solve(1);q.uArm.value.set(0,0,0)
  }
  return q
}

// Formal stage outfit. Keep sleeves on the original articulated limb meshes.
export function blackTie(q,env){
  const can=q.plush==='he',P=q.parts;
  q.wear({})
  if(!P.formal){
    const coat=P.formal=group(can?q.HD:q.root);
    if(can)coat.position.y=-1.28;
    else coat.position.z=.025;
    const wool=soft('#181a2b',env,{sheen:.22}),satin=soft('#39394e',env,{roughness:.36,sheen:.31}),
      shirt=soft('#fffaf1',env),silk=soft(can?'#781e39':'#aa1748',env,{roughness:.32}),
      gold=new T.MeshStandardMaterial({color:'#ffd78e',metalness:.48,roughness:.31,envMap:env});
    const rows=can?[[.4,.285],[.54,.35],[.595,.49],[.603,.72],[.61,.91],[.607,1.08],[.567,1.12]]:
      [[.28,.25],[.392,.31],[.438,.48],[.428,.62],[.388,.77],[.313,.899],[.21,.94]];
    const depth=can?1.03:.86;
    mesh(new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),56).scale(1,1,depth),wool,coat);
    // Curved fronts are cut on the same rings as the jacket.
    function inset(mat,side,lo,hi,offset){
      const pts=[],idx=[];
      rows.forEach(([r,y],i)=>{
        for(let j=0;j<=16;j++){
          const a=side*(lo[i]+(hi[i]-lo[i])*j/16);
          pts.push((r+offset)*Math.sin(a),y,(r+offset)*depth*Math.cos(a));
          const n=i*17+j;
          if(i&&j)idx.push(n-18,n-17,n,n-18,n,n-1)
        }
      });
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
      mat.side=T.DoubleSide;mesh(g,mat,coat)
    }
    const cut=[0,0,0,.17,.37,.52,.57];
    for(const d of [-1,1]){
      inset(shirt,d,[0,0,0,0,0,0,0],cut,.01);
      inset(satin,d,cut,[0,0,.02,.43,.83,.68,.57],.018);
    }
    const y=can?1.005:.787,z=can?.657:.398;
    const bow=group(coat);bow.position.set(0,y,z);bow.scale.setScalar(can?1.1:.88);
    for(const d of [-1,1]){
      const wing=mesh(sphere(.105,.085,.044),silk,bow);wing.position.x=.094*d;wing.rotation.z=d*.34;
    }
    mesh(sphere(.053,.06,.05,0,0,.026),silk,bow);
    for(const [r,h] of rows.slice(1,3))mesh(sphere(.023,.023,.02,0,h,(r+.015)*depth),gold,coat);
    mesh(sphere(.023,.023,.018,0,y-.123,z-.017),wool,coat);
    const limbs=[];
    for(let i=0;i<4;i++){
      const part=P.fb.getObjectByName('plush-limb-'+i),g=part.geometry.clone(),attr=g.attributes,colors=[];
      for(let j=0;j<attr.position.count;j++){
        const v=can?attr.uv.getY(j):1-attr.uv.getY(j);
        const color=i>1?new T.Color(v>.74?'#12121c':'#242338'):v<.62?wool.color:v<.71?shirt.color:can?part.material.color:new T.Color().fromBufferAttribute(attr.color,j);
        colors.push(color.r,color.g,color.b)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      const m=flexMaterial(soft('#ffffff',env,{vertexColors:true,sheen:.16}),q,i);
      limbs.push([part,part.geometry,part.material,g,m])
    }
    P.toggleFormal=on=>{
      coat.visible=on;
      for(const [part,geo,mat,g,m] of limbs){part.geometry=on?g:geo;part.material=on?m:mat}
    };
  }
  q.wear({});P.toggleFormal(true);
  return ()=>P.toggleFormal(false)
}

// Extra pieces are built once per actor on first fitting, using the same rig as the plush.
let portrait24
// Keep the bind pose and skin weights. The short sleeve follows the same arm surface.
function gymArm(base,side){
  const g=base.clone(),p=g.attributes.position,uv=g.attributes.uv
  // Along the arm: shoulder, cuff, biceps, elbow, forearm and mitten.
  const path=new T.CatmullRomCurve3([
    [.36,1.18,.065],[.54,1.147,.135],[.65,1.061,.185],
    [.701,.956,.232],[.689,.84,.242],[.649,.764,.23],[.60,.69,.21]
  ].map(v=>V(...v)),false,'catmullrom',.45)
  const bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2))
  for(let j=0;j<p.count;j++){
    const t=uv.getY(j),a=side*2*Math.PI*uv.getX(j)
    const r=.115+.045*bell(t,.19,.16)+.088*bell(t,.505,.174)+.019*bell(t,.82,.1)
    const v=path.getPoint(t)
    if(t===1)continue
    const tilt=.66*Math.max(0,1-t/.44)
    p.setXYZ(j,side*(v.x+r*Math.sin(a)*Math.cos(tilt)),v.y+r*Math.sin(a)*Math.sin(tilt),v.z+r*Math.cos(a))
  }
  g.computeVertexNormals()
  return g
}
function fit24(q,env,o){
  const P=q.parts,can=q.plush==='he',cache=q.closet||(q.closet=new Map())
  for(const g of cache.values())g.visible=false
  if(!can&&!q.eyeSpacing)return
  const fabric=(color,opts)=>soft(color,env,opts)
  const trim=(color)=>thread(color,env,{roughness:.6})
  if(!can){
    const top=o.top?.id, padded=top==='vsun',suit=top==='suit'
    const depth=!top?1:padded?1.24:suit?1.16:1.13
    P.bn.scale.set(!top?1:padded?1.18:1.08,1,depth)
    P.bn.position.set(0,top?.048:0,.035*(1-depth))
    for(const piece of P.bn.children.slice(2)){
      piece.position.z=!top||piece.isGroup?0:padded?.062:suit?.047:.034
    }
  }
  if(can){
    if(o.top?.id==='gym'&&!q.gymArms){
      q.gymArms=[0,1].map(i=>{
        const arm=P.fb.getObjectByName('plush-limb-'+i)
        return {arm,base:arm.geometry,flexed:gymArm(arm.geometry,i?1:-1)}
      })
    }
    if(q.gymArms)for(const {arm,base,flexed} of q.gymArms)arm.geometry=o.top?.id==='gym'?flexed:base
    // Leave the neck wrap snug. Move the hanging ends farther out than pockets and quilting.
    const top=o.top?.id, padded=top==='vsun', loose=top==='tnight'
    const size=!top?1:padded?1.115:loose?1.095:top==='gym'?1.035:1.07
    P.bn.scale.set(size,1,size)
    P.bn.position.set(0,top?.095:0,.04*(1-size))
    for(const piece of P.bn.children.slice(2)){
      piece.position.z=!top?0:piece.isGroup?(o.neck?.id==='sgreen'?0:padded?.087:top==='gym'?.035:.055):padded?.072:top==='gym'?.022:.032
    }
  }
  for(const it of [o.top,o.head,o.glasses,o.shoes,o.neck]){
    if(!it?.id)continue
    const id=it.id
    if(!['gym','suit','print','leather','twhite','tnight','vcoral','vteal','vsun','tour','cap','capb','santag','santa','straw','flower','crystal','avi','love','kred','kwhite','sgreen','sblue'].includes(id))continue
    if(!can&&(id==='suit'||id==='gym'))continue
    const hat=it.slot==='head',eyes=it.slot==='glasses',neck=it.slot==='neck',shoe=it.slot==='shoes'
    const old=P[(hat||eyes?'h':'b')+(shoe?'s':it.part)]
    if(!neck&&old)old.visible=false
    if(neck)P.bn.children.forEach((v,i)=>v.visible=i<2)
    if(id==='santa'||id==='santag')P.hc3.visible=true
    if(cache.has(id)){cache.get(id).visible=true;continue}
    const g=group(neck?P.bn:hat||eyes?q.HD:q.root)
    cache.set(id,g)
    if(neck&&can&&o.top&&id==='sblue')g.position.z=o.top.id==='vsun'?.087:o.top.id==='gym'?.035:.055
    const ivory=trim('#fff3dc'),gold=trim('#eab457'),ink=trim('#372338')
    const ball=(x,y,z,a,b,c,m)=>mesh(sphere(a,b,c,x,y,z,20,14),m,g)
    const seam=(pts,r,m)=>roundLine(pts,r,m,g)
    const ring=(r,y,z,d,m,k=1)=>mesh(new T.TorusGeometry(r,d,9,48).rotateX(PI/2).scale(1,1,k).translate(0,y,z),m,g)
    const shell=(rows,m,z=0,k=1)=>mesh(new T.LatheGeometry(rows.map(p=>new T.Vector2(...p)),56).scale(1,1,k).translate(0,0,z),m,g)
    const sides=[-1,1]
    if(neck){
      const r=can?.596:.36,y=can?.88:.8
      if(id==='sgreen'){
        ring(r,y+.05,.04,.068,P.bn.userData.tint,.96)
        ring(r+.07,y-.015,.04,.011,gold,.96)
        if(can)g.children.forEach(drapeWrap)
        ball(-.13,y,.04+r+.05,.065,.056,.028,gold)
      }else{
        const blue=P.bn.userData.tint
        for(const s of sides)seam([[s*.245,y+.018,r-.003],[s*.14,y-.085,r+.111],[0,y-.211,r+.112]],.048,blue)
        for(let i=0;i<6;i++)ball(0,y-.033*i,r+.113,.23-i*.037,.05,.024,blue)
        seam([[-.21,y,r+.123],[0,y-.16,r+.143],[.21,y,r+.123]],.01,ivory)
      }
      continue
    }
    if(hat){
      const y=can?.92:.314,z=can?0:.126,r=can?.506:.435
      if(id==='flower'){
        for(let j=0;j<8;j++){const a=j*PI/4;ball(.405+.102*Math.cos(a),y+.092*Math.sin(a),.363,.065,.065,.044,j%2?ivory:trim('#ffcacc'))}
        ball(.405,y,.413,.069,.069,.053,gold)
      }else if(id==='santa'||id==='santag'){
        const elf=id==='santag',base=P.hc3
        base.visible=true
        if(elf){const b=can?.975:.495,rr=can?.43:.235;for(let i=0;i<10;i++){
          const t=i*.628;mesh(new T.ConeGeometry(rr*.34,.145,5).rotateX(PI).translate(rr*Math.sin(t),b,rr*Math.cos(t)+(can?0:.105)),gold,g)
        }ball(rr*.62,b+(can?.43:.37),can?0:.105,.094,.094,.094,gold)}
        else ring(can?.398:.214,can?1.07:.57,can?0:.105,.017,ivory)
      }else if(id==='straw'){
        const straw=fabric('#dcb57a'),band=trim('#7e2e38')
        shell([[r,y],[r*.83,y+.21],[r*.67,y+.235],[0,y+.23]],straw,z)
        ball(0,y,z,r*1.52,.038,r*1.42,straw)
        ring(r*.97,y+.051,z,.035,band)
        for(let j=0;j<5;j++)ring(r*(1.09+j*.081),y+.023,z,.006,ivory,.93)
        ball(.29,y+.052,z+r*.81,.095,.07,.043,band)
      }else if(id==='capb'){
        const navy=fabric('#314874')
        ring(r*.89,y,z,.041,navy)
        ball(-.07,y+.069,z,r*1.18,.149,r,navy).rotation.z=0
        ball(-.14,y+.213,z,.047,.046,.048,navy)
        ball(.19,y+.073,z+r*.954,.044,.045,.02,gold)
      }else{
        const tour=id==='tour',cloth=fabric(tour?'#a34c52':'#b42337',{sheen:.38,bumpScale:.036}),stitch=trim(tour?'#81373e':'#f6d4ae')
        const rows=[[r,y],[r*.994,y+.09],[r*.95,y+.18],[r*.82,y+.257],[r*.56,y+.317],[r*.31,y+.343],[0,y+.35]]
        shell(rows,cloth,z)
        ring(r,y,z,.014,cloth)
        ball(0,y+.352,z,.045,.024,.045,cloth)
        for(let j=0;j<6;j++){
          const a=j*PI/3
          seam(rows.map(([b,h])=>[b*Math.sin(a),h,z+b*Math.cos(a)]),.005,stitch)
          ball(.28*Math.sin(a+.52),y+.313,z+.28*Math.cos(a+.52),.013,.011,.013,ink)
        }
        const bill=sphere(r*.91,.025,r*.57,0,0,0,40,16),pos=bill.attributes.position
        for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)-.48*pos.getX(i)**2-.15*pos.getZ(i))
        mesh(bill.translate(0,y,z+r*.917),cloth,g)
        for(let j=0;j<3;j++)seam(Array.from({length:17},(_,i)=>{const a=(i-8)*.16,x=r*.87*Math.sin(a),v=r*(.53-j*.045)*Math.cos(a);return [x,y+.011-.48*x*x-.15*v,z+r*.917+v]}),.003,stitch)
        const c=document.createElement('canvas');c.width=640;c.height=192
        const ctx=c.getContext('2d');ctx.fillStyle='#fff9ed';ctx.textAlign='center';ctx.font='bold 79px Arial'
        if(tour){ctx.fillText('WHAT IS YOUR',320,89,594);ctx.fillText('LOVE SONG?',320,168,550)}
        else {ctx.font='bold 170px Georgia';ctx.fillText('26',320,154)}
        const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
        const patch=new T.CylinderGeometry(r*.93,r+.012,.167,36,1,true,-.66,1.32)
        mesh(patch.translate(0,y+.137,z+.006),fabric('#ffffff',{map:tex,transparent:true,depthWrite:false}),g)
      }
      continue
    }
    if(eyes){
      const heart=id==='love',clear=id==='crystal',h=can?.07:-.13,z=can?.629:.596,x=can?.208:.18
      const rim=clear?new T.MeshStandardMaterial({color:'#dbe3eb',metalness:.58,roughness:.23,envMap:env}):heart?trim('#ce284d'):gold
      const glass=new T.MeshPhysicalMaterial({color:clear?'#c6c8df':heart?'#ff6690':'#251f34',roughness:.12,transparent:true,opacity:clear?.21:heart?.42:.91,depthWrite:false,envMap:env})
      for(const s of sides){
        const path=Array.from({length:49},(_,i)=>{let a=i*PI/24;return [s*x+(heart?.15*Math.sin(a)**3:.149*Math.cos(a)),h+(heart?.008*(13*Math.cos(a)-5*Math.cos(a*2)-2*Math.cos(a*3)-Math.cos(a*4)):.106*Math.sin(a)),z]})
        seam(path,clear?.0025:.012,rim)
        if(heart){const shape=new T.Shape(path.map(([a,b])=>new T.Vector2(a,b)));mesh(new T.ShapeGeometry(shape).translate(0,0,z),glass,g)}
        else ball(s*x,h,z,.149,.106,.019,glass)
        seam([[s*(x+.146),h,z],[s*.436,h+.029,z-.036],[s*(can?.565:.741),h+.033,.19],[s*(can?.565:.741),h-.05,-.09]],clear?.008:.015,rim)
        if(clear)for(let i=0;i<6;i++){let a=i*PI/3;mesh(new T.OctahedronGeometry(.025).translate(s*(x+.205)+.036*Math.cos(a),h+.012+.034*Math.sin(a),z),i%2?rim:ivory,g)}
        seam([[s*(x-.064),h+.067,z+.018],[s*(x-.025),h+.079,z+.019]],.006,ivory)
      }
      seam([[-x+.145,h+.02,z],[0,h+.047,z+.017],[x-.145,h+.02,z]],.01,rim)
      if(id==='avi')seam([[-.14,h+.106,z],[.14,h+.106,z]],.009,rim)
      continue
    }
    if(shoe){
      const high=id==='kred',upper=fabric(it.color),accent=high?ivory:trim('#668b91')
      for(let i=2;i<4;i++){
        const {x,y,z}=q.rig.CH[i].H,parts=(geo,m)=>mesh(lowerGeo(geo),flexMaterial(m,q,i),g)
        parts(sphere(.18,.139,.223,x,y+.015,z+.032),upper)
        parts(sphere(.186,.042,.232,x,y-.083,z+.037),high?ivory:ink)
        parts(sphere(.176,.081,.099,x,y+.004,z+.172),accent)
        if(high)parts(sphere(.178,.151,.166,x,y+.095,z-.002),upper)
        for(let j=0;j<3;j++)parts(sphere(.085,.012,.013,x,y+.076+j*.026,z+.221-j*.031),accent)
      }
      continue
    }
    const gym=id==='gym',track=id==='suit',leather=id==='leather',puff=id==='vsun',hood=id==='tnight',sea=id==='vteal',card=id==='vcoral',polo=id==='twhite'||gym
    const long=leather||hood||card||track
    const cloth=fabric(track?'#93495f':leather?'#85503a':it.color||'#fffdfa',gym?{sheen:.12,roughness:.82}:leather?{roughness:.43,sheen:.15,bumpScale:.018,clearcoat:.22}:{}),edge=trim(gym?'#222226':track?'#552937':leather?'#462224':hood?'#262456':puff?'#cc7130':sea?'#12485a':card?'#9d4342':polo?'#17375a':'#eeeae8')
    const r=(can?.6:.439)+(puff||hood?.021:0),z=can?.04:.026,k=can?1.02:.847,b=can?.32:.284,h=can?.938:.894,len=h-b
    const profile=gym?[[.55,b],[.585,b+.03],[.585,b+.14],[.59,b+.32],[.605,h-.14],[.59,h-.06],[.56,h]]:[[r*.82,b],[r*.95,b+.025],[r,b+.103],[r,len*.57+b],[r*(can?1:.93),h-.148],[r*(can?.995:.824),h-.06],[r*(can?.938:.64),h]]
    shell(profile,cloth,z,k)
    ring(gym?.586:r*.948,b+.04,z,leather?.042:gym?.009:.018,edge,k)
    ring(profile.at(-1)[0],h,z,.023,polo?edge:cloth,k)
    if(!sea&&!puff)for(let i=0;i<2;i++){
      const geo=P.fb.getObjectByName('plush-limb-'+i)?.geometry
      if(!geo)continue
      const end=long?(can?.92:.80):(can?.68:.54)
      // Shape the knitted sleeve along the arm, retaining the original joint weights.
      const cuts=gym?[[0,.346,.021,cloth],[.272,.346,.028,edge]]:[[-.01,end,.024,cloth],[end-.12,end+.03,.031,edge]]
      for(const [lo,hi,off,m] of cuts){
        const sleeve=shellOf(geo,off,(j,a)=>{const v=a.attributes.uv.getY(j),u=can?v:1-v;return u>=lo&&u<=hi})
        mesh(sleeve,flexMaterial(m,q,i),g)
      }
    }
    // Project the supplied print and tailored panels onto the curved front.
    const point=(x,y,d=.012)=>{
      const i=Math.max(1,profile.findIndex(p=>p[1]>=Math.min(y,h))),[r0,y0]=profile[i-1],[r1,y1]=profile[i]
      const R=r0+(r1-r0)*(y-y0)/(y1-y0)
      return [x,y,z+k*Math.sqrt(Math.max(.001,R*R-x*x))+d]
    }
    const patch=(corners,m,d=.012)=>{
      const geo=new T.PlaneGeometry(1,1,18,18),p=geo.attributes.position
      for(let j=0;j<p.count;j++){
        const u=p.getX(j)+.5,v=p.getY(j)+.5
        const pair=[0,1].map(a=>(1-v)*((1-u)*corners[0][a]+u*corners[1][a])+v*((1-u)*corners[3][a]+u*corners[2][a]))
        p.setXYZ(j,...point(...pair,d))
      }
      geo.computeVertexNormals();m.side=T.DoubleSide;mesh(geo,m,g)
    }
    if(track){
      for(const s of sides)for(const x of [.39,.432])seam(profile.slice(1).map(([,y])=>point(s*x,y,.015)),.011,ivory)
      seam([point(0,b+.03),point(0,b+.32),point(0,h)],.016,edge)
    }
    if(gym){
      for(const s of sides)seam([point(s*.48,b+.06),point(s*.426,b+.25),point(s*.49,h-.105)],.008,edge)
      for(let j=0;j<3;j++)seam([point(.244+j*.04,.65),point(.263+j*.04,.69+j*.018)],.012,ivory)
    }
    if(id==='print'){
      if(!portrait24){
        portrait24=new T.TextureLoader().load('assets/print24.jpg')
        portrait24.colorSpace=T.SRGBColorSpace;portrait24.userData.keep=1
        portrait24.offset.set(.342,.29);portrait24.repeat.set(.316,.418);portrait24.anisotropy=4
      }
      const w=len*.301
      patch([[-w,b+.083],[w,b+.083],[w,h-.047],[-w,h-.047]],fabric('#ffffff',{map:portrait24}),.013)
    }
    if(puff)for(let j=0;j<3;j++)ring(r*(j===2&&!can?.923:.986),b+len*(.23+.259*j),z,len*.116,cloth,k)
    if(hood){
      ball(0,h-.05,-.196,r*1.14,.24,r*.89,cloth)
      patch([[-.217,b+.079],[.217,b+.079],[.131,b+.225],[-.131,b+.225]],edge)
      for(const s of sides)seam([point(s*.112,h-.033),point(s*.091,h-.138,.052),point(s*.107,h-.239,.036)],.013,ivory)
    }
    if(leather||card||puff||sea||polo){
      const lo=polo?h-.195:b+.016,hi=h-.016
      patch([[-.045,lo],[.045,lo],[.045,hi],[-.045,hi]],leather?cloth:edge,puff?.106:.024)
      for(const s of sides){
        if(leather||polo||card){
          const fold=[[.025,h-.024],[.137,h-.191],[.252,h-.064],[.16,h-.01]].map(([x,y])=>[x*s,y])
          patch(fold,polo?edge:cloth,.049)
          seam([...fold,fold[0]].map(([x,y])=>point(x,y,.057)),.007,edge)
        }
        if(leather){
          seam(profile.slice(1).map(([,y])=>point(s*.045,y,.028)),.006,edge)
          const flap=[[.125,b+.245],[.155,b+.293],[.343,b+.194],[.319,b+.118]].map(([x,y])=>[s*x,y])
          patch(flap,cloth,.029)
          seam([...flap,flap[0]].map(([x,y])=>point(x,y,.033)),.008,edge)
        }
      }
      if(sea)for(const dy of [.29,.56]){
        ring(r+.004,b+dy*len,z,.028,edge,k)
        ball(...point(0,b+dy*len,.043),.069,.037,.018,gold)
      }
      if(card||polo)for(let j=0;j<(polo?2:4);j++)ball(...point(0,lo+.064+j*.098,.044),.019,.019,.016,ivory)
    }
  }
}
export {soft,thread,sphere,mesh,group,merged,roundLine};
