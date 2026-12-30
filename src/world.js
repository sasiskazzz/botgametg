// Модели, вода, частицы. Всё тяжёлое запечено заранее (папка assets), здесь только показ.
import * as T from 'three'; import {makeRig,weigh,copyW,RIGV,RIGM} from './rig.js';
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const time={value:0},road={bend:{value:new T.Vector2(0,-.0016)},fog:{value:new T.Color('#8d5a86')}};
export const bent=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.uBend=road.bend;s.uniforms.uFog=road.fog;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec2 uBend;varying float vD;').replace('#include <project_vertex>','#include <project_vertex>\nmvPosition.xy+=uBend*mvPosition.z*mvPosition.z;vD=-mvPosition.z;gl_Position=projectionMatrix*mvPosition;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uFog;varying float vD;').replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,uFog,smoothstep(26.,74.,vD)*.94);\n#include <opaque_fragment>')};const k=m.customProgramCacheKey;m.customProgramCacheKey=()=>'bent'+k.call(m);return m};

/* ───── бельчата ───── */
const VERT=`
 vec3 P=position*uS+uLo; vC=aC.rgb*aC.rgb; vG=aC.a;
 #ifdef FUR
  float fh=float(gl_InstanceID)/uN; vH=fh; vB=P; float fl=aC.a*.1*(1.+uN*.0); vL=fl; P+=(normal*(fh-.35*fh*fh)+aF*fh*fh*.95)*fl;
 #endif
 #ifdef BODY
  #ifdef RIG
  {vec3 n0=normal;paw(P,n0,aW);}P=(rg*vec4(P,1.)).xyz;
  #endif
  float aw=smoothstep(.27,.5,abs(P.x))*smoothstep(.62,.84,P.y)*uArm.z; float sd=sign(P.x); float an=(sd<0.?uArm.x:uArm.y)*aw; vec2 q=P.xy-vec2(sd*.22,.98); P.xy=vec2(sd*.22,.98)+mat2(cos(an),sin(an),-sin(an),cos(an))*q;
 #endif
 #ifdef BODY
  {float lw=smoothstep(.5,.3,P.y)*uRun.x;if(lw>.001){float la=sin(uRun.y+(P.x>0.?0.:3.1416))*lw;vec2 r=P.yz-vec2(.5,0.);P.yz=vec2(.5,0.)+mat2(cos(la),sin(la),-sin(la),cos(la))*r;}}
 #endif
 #ifdef TAIL
  float k=clamp((P.y-.4)/2.3,0.,1.); float w=k*k; P.x+=sin(uTime*2.3-k*2.4)*.14*w+uTail.x*w; P.z+=cos(uTime*1.7-k*2.)*.07*w; P.y+=uTail.y*w;
 #endif
 #ifdef HEAD
  if(uCap>.5){float cw=smoothstep(.4,.33,abs(P.x))*smoothstep(.45,.52,P.y);P.y=mix(P.y,min(P.y,.52+(P.y-.52)*.12),cw);}
 #endif
 vec3 transformed=P;`;
export function furMat(def,U,env){
  const m=new T.MeshStandardMaterial({roughness:.74,envMap:env,envMapIntensity:.42}); m.defines={STANDARD:'',...def};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uTime:time});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec4 aC;attribute vec3 aF;uniform float uS,uN,uTime,uCap;uniform vec3 uLo,uArm;uniform vec2 uTail,uRun;varying vec3 vC,vB;varying float vG,vH,vL;`).replace('#include <beginnormal_vertex>',def.RIG?RIGM+'\nvec3 objectNormal=normal;{vec3 p0=position*uS+uLo;paw(p0,objectNormal,aW);}objectNormal=mat3(rg)*objectNormal;':'#include <beginnormal_vertex>').replace('#include <begin_vertex>',VERT);if(def.RIG)s.vertexShader=s.vertexShader.replace('attribute vec4 aC;',RIGV+'attribute vec4 aC;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 uniform vec3 uTint,uTone;varying vec3 vC,vB;varying float vG,vH,vL;
 float h31(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}`).replace('#include <color_fragment>',`
 diffuseColor.rgb=vC;
 #ifdef FUR
  {float mx=max(vC.r,max(vC.g,vC.b)),mn=min(vC.r,min(vC.g,vC.b));diffuseColor.rgb*=mix(vec3(1.),uTone,smoothstep(.35,.8,(mx-mn)/(mx+.001)));}
 #endif
 #ifdef TINT
  {float a=max(vC.r,max(vC.g,vC.b)),b=min(vC.r,min(vC.g,vC.b));diffuseColor.rgb*=mix(uTint,vec3(1.),smoothstep(.1,.3,(a-b)/(a+.001)));}
 #endif
 #ifdef FUR
  vec3 hp=mat3(.8,.36,-.48,-.6,.48,-.64,0.,.8,.6)*vB*FUR; vec3 hi=floor(hp); float hr=h31(hi+40.),hq=h31(hi.zxy+71.);
  if(vH>.001){ if(vL<.004)discard; float hh=.45+.55*hr; vec3 hc=vec3(.5)+.2*(vec3(hq,hr,fract(hq*7.3))-.5); if(vH>hh||length(fract(hp)-hc)>.7*(1.-vH/hh*.92))discard; }
  float lu=smoothstep(.35,.8,dot(vC,vec3(.3,.5,.2)));
  float sh=vL<.004?1.:mix(mix(.64,.9,lu),mix(1.18,1.22,lu),smoothstep(0.,.8,vH))*(.88+.24*hq);
  diffuseColor.rgb*=sh;
 #endif`).replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;
 #ifndef FUR
  roughnessFactor=mix(.72,.14,step(.75,vG));
 #endif`).replace('#include <opaque_fragment>',`
 #ifdef FUR
  float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6); outgoingLight+=rm*(diffuseColor.rgb*.75+vec3(.10,.05,.06))*vec3(1.15,.9,.95);
 #endif
 #ifndef FUR
  if(vG>.25&&vG<.75)outgoingLight=vC*1.55+vec3(.05);
 #endif
 #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>JSON.stringify(def); return m}
export function makeSquirrel(d,bin0,env,N,who){
  const root=new T.Group(),HD=new T.Group(),geo=[]; HD.position.set(...d.hp); root.rotation.order='YXZ'; root.userData.keep=1; const hr=d.hr; root.add(HD);
  const uArm={value:V(0,0,1)},uTail={value:new T.Vector2()},uN={value:N},uRun={value:new T.Vector2()},uCap={value:0},uTone={value:V(1,1,1)},tints={},parts={},rig=who?makeRig(who):null;
  const addParts=(dp,bin1)=>{for(const [k,e] of Object.entries(dp).sort((a,b)=>(b[0]==='fb')-(a[0]==='fb'))){
    const bin=e.bin||bin1,fur=k[0]==='f',g=fur?new T.InstancedBufferGeometry():new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Uint16Array(bin,e.p,e.nv*4),4,true)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,e.n,e.nv*4),4,true)); g.setAttribute('aC',new T.BufferAttribute(new Uint8Array(bin,e.c,e.nv*4),4,true)); if(fur){g.setAttribute('aF',new T.BufferAttribute(new Int8Array(bin,e.f,e.nv*4),4,true)); g.instanceCount=N; geo.push(g)}
    g.setIndex(new T.BufferAttribute(new Uint16Array(bin,e.i,e.ni),1));
    const def={}; if(fur)def.FUR=k==='ft'?'50.':'56.'; if(k==='fb'||k[0]==='b')def.BODY=1; if(rig&&/^(fb|b|bt|bs|bk|bm)$/.test(k)){def.RIG=1;const pos=new Uint16Array(bin,e.p,e.nv*4);let W;if(k==='fb'){W=weigh(pos,0,e.nv,e.sc,e.lo,rig.CH,new Uint16Array(bin,e.i,e.ni),e.ni);rig.body={pos,n:e.nv,sc:e.sc,lo:e.lo,W}}else W=copyW(pos,e.nv,e.sc,e.lo,rig.body);g.setAttribute('aW',new T.BufferAttribute(W,4,true))} if(k==='fh')def.HEAD=1; if(/^(hc1|hc3|bn|bv|bt|bs)$/.test(k))def.TINT=1; if(k==='ft')def.TAIL=1;
    const o=new T.Mesh(g,furMat(def,{uS:{value:e.sc},uLo:{value:V(...e.lo)},uArm,uTail,uRun,uN,uCap,uB:rig?rig.B:{value:[]},uRig:rig?rig.on:{value:0},...(rig?rig.HU:{}),uTone,uTint:tints[k]={value:new T.Color('#fff')}},env)); o.frustumCulled=false; if(!fur)o.material.side=T.DoubleSide; parts[k]=o; (k==='fh'||k[0]==='h'?HD:root).add(o)}};addParts(d.parts,bin0);
  const q={root,HD,uArm,uTail,uRun,uTone,parts,rig,addParts(p,b){addParts(p,b);q.face(false,true);if(q.on)q.wear(q.on)},talk:0,happy:0,blink:rnd(1,3),shells(n){uN.value=n;for(const g of geo)g.instanceCount=n},
    face(closed,open){const a=!!q.angry&&!!parts.hea;parts.hec.visible=closed&&!a;parts.heo.visible=!closed&&!a;parts.hmo.visible=open;parts.hms.visible=!open&&!a;if(parts.hea){parts.hea.visible=a;parts.heb.visible=!a;parts.hmg.visible=a&&!open}},
    wear(o){q.on=o; // o: части и цвета по слотам
      const on=(k,v,c)=>{const p=parts[k];if(!p)return;p.visible=!!v;if(c&&tints[k])tints[k].value.set(c)};const hat=o.head&&o.head.part;for(const k of['fl','c1','c2','c3','c4'])on('h'+k,hat===k,o.head&&o.head.color);uCap.value=/^c/.test(hat||'')?1:0;on('hbl',o.blind);q.neck=o.neck;on('bn',o.neck&&!q.warm,o.neck&&o.neck.color);
      const g=o.glasses&&o.glasses.part;on('hg1',g==='g1');on('hg2',g==='g2');const m=parts.hg1;if(/^c/.test(hat||'')){m.rotation.set(.75,0,0);m.position.set(0,.09-(.4*Math.cos(.75)-.4*Math.sin(.75)),.66-(.4*Math.sin(.75)+.4*Math.cos(.75)))}else{m.rotation.set(0,0,0);m.position.set(0,0,0)}
      const t=o.top;on('bv',t&&t.part==='v',t&&t.color);on('bt',t&&t.part==='t',t&&t.color);on('bk',t&&t.part==='k');on('bm',t&&t.part==='m');if(t&&/[km]/.test(t.part)&&parts.bn)parts.bn.visible=parts.bn.visible&&t.part!=='m';on('bs',o.shoes,o.shoes&&o.shoes.color)},
    look(rx,ry,rz){HD.rotation.set(hr[0]+rx,hr[1]+ry,hr[2]+rz)}}; q.face(false,true); return q}
export function makeSolid(e,bin,env,bendy){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Uint16Array(bin,e.p,e.nv*4),4,true));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,e.n,e.nv*4),4,true));g.setAttribute('aC',new T.BufferAttribute(new Uint8Array(bin,e.c,e.nv*4),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,e.i,e.ni),1));const m=furMat({},{uS:{value:e.sc},uLo:{value:V(...e.lo)},uArm:{value:V()},uTail:{value:new T.Vector2()},uRun:{value:new T.Vector2()},uN:{value:1},uCap:{value:0},uTone:{value:V(1,1,1)},uTint:{value:new T.Color('#fff')}},env);m.side=T.DoubleSide;m.userData.keep=g.userData.keep=1;if(bendy)bent(m);return()=>{const o=new T.Mesh(g,m);o.frustumCulled=false;return o}}
export const rnd=(a,b)=>a+(b-a)*Math.random();

/* ───── фон-картинка ───── */
export function backdrop(tex,part){ // part: какую долю картинки занимает обычный кадр, остальное сверху
  tex.wrapT=T.MirroredRepeatWrapping; // кадр ушёл ниже картинки: пол продолжается, а не тянется полосами. Сверху зеркала нет, иначе двоятся окна
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{m:{value:tex},a:{value:.5},t:time,br:{value:1},k:{value:part},sh:{value:new T.Vector2()},pal:{value:[new T.Vector4(.1,.98,.13,0),new T.Vector4(),new T.Vector4()]}},
    vertexShader:'varying vec2 u;uniform float a;uniform vec2 sh;void main(){u=vec2(.5+position.x*.5*a/.75+sh.x,position.y*.5+.5+sh.y);gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D m;uniform float t,k,br;uniform vec4 pal[3];void main(){vec2 p=u;for(int i=0;i<3;i++){vec2 d=(u-pal[i].xy)*vec2(.75,1.);float w=exp(-dot(d,d)/(pal[i].z*pal[i].z+1e-5))*step(.001,pal[i].z);p+=vec2(sin(t*1.1+float(i)*1.7)*.0065,sin(t*1.6+float(i)*2.3+u.x*14.)*.003)*w;}gl_FragColor=vec4(texture2D(m,vec2(p.x,min(p.y*k,.9995))).rgb*br,1.);}`});
  const o=new T.Mesh(new T.PlaneGeometry(2,2),m); o.renderOrder=-10; o.frustumCulled=false; return o}

// передний план: лежит на своей глубине, поэтому герои могут быть и перед ним, и за ним
export function frontdrop(tex){const m=new T.ShaderMaterial({transparent:true,premultipliedAlpha:true,depthWrite:false,toneMapped:false,uniforms:{m:{value:tex},a:{value:.5},k:{value:1},z:{value:0},sh:{value:new T.Vector2()}},vertexShader:'varying vec2 u;uniform float a,z;uniform vec2 sh;void main(){u=vec2(.5+position.x*.5*a/.75+sh.x,position.y*.5+.5+sh.y);gl_Position=vec4(position.xy,z,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D m;uniform float k;void main(){vec4 c=texture2D(m,vec2(u.x,u.y*k));if(c.a<.01)discard;gl_FragColor=c;}'});const o=new T.Mesh(new T.PlaneGeometry(2,2),m);o.renderOrder=5;o.frustumCulled=false;return o}

/* ───── шарики: пена, брызги, искры ───── */
export class Balls{
  constructor(n){const g=new T.InstancedBufferGeometry(),s=new T.SphereGeometry(1,12,9);g.setAttribute('position',s.attributes.position);g.setIndex(s.index);this.n=n;this.d=new Float32Array(n*4);this.c=new Float32Array(n*3).fill(1);g.setAttribute('o',this.oa=new T.InstancedBufferAttribute(this.d,4).setUsage(T.DynamicDrawUsage));g.setAttribute('k',this.ka=new T.InstancedBufferAttribute(this.c,3).setUsage(T.DynamicDrawUsage));g.instanceCount=n;
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({toneMapped:false,vertexShader:'attribute vec4 o;attribute vec3 k;varying vec3 N,K;void main(){N=position;K=k;gl_Position=o.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position*o.w+o.xyz,1.);}',fragmentShader:'varying vec3 N,K;void main(){vec3 n=normalize(N);float l=.5+.5*dot(n,normalize(vec3(-.45,.75,.5)));gl_FragColor=vec4(K*mix(vec3(.84,.86,.99),vec3(1.,.995,.98),smoothstep(.15,.8,l)),1.);}'}));this.mesh.frustumCulled=false}
  set(i,x,y,z,r){const o=i*4;this.d[o]=x;this.d[o+1]=y;this.d[o+2]=z;this.d[o+3]=r}
  flush(col){this.oa.needsUpdate=true;if(col)this.ka.needsUpdate=true}}

/* ───── снег ───── */
export function makeSnow(n,lo,hi){const p=new Float32Array(n*3),k=new Float32Array(n);for(let i=0;i<n;i++){for(let c=0;c<3;c++)p[i*3+c]=rnd(0,1);k[i]=rnd(.4,1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(k,1));
  const o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,uniforms:{t:time,lo:{value:V(...lo)},sz:{value:V(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])},px:{value:1}},vertexShader:'attribute float k;uniform float t,px;uniform vec3 lo,sz;varying float A;void main(){vec3 q=position;q.y=fract(q.y-t*.055*(.6+k));q.x=fract(q.x+.02*sin(t*.7*k+q.z*40.)+t*.006);vec4 m=modelViewMatrix*vec4(lo+q*sz,1.);A=smoothstep(0.,.08,q.y)*(.45+.55*k);gl_Position=projectionMatrix*m;gl_PointSize=px*(.05+.05*k)/-m.z;}',fragmentShader:'varying float A;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.99,.97,A*smoothstep(.5,.12,d));}'}));o.frustumCulled=false;return o}
