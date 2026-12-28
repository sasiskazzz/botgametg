// Модели, вода, частицы. Всё тяжёлое запечено заранее (папка assets), здесь только показ.
import * as T from 'three';
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const V=(x,y,z)=>new T.Vector3(x,y,z);
export const time={value:0};

/* ───── бельчата ───── */
const VERT=`
 vec3 P=position*uS+uLo; vC=aC.rgb*aC.rgb; vG=aC.a;
 #ifdef FUR
  float fh=float(gl_InstanceID)/uN; vH=fh; vB=P; float fl=aC.a*.1*(1.+uN*.0); vL=fl; P+=(normal*(fh-.35*fh*fh)+aF*fh*fh*.95)*fl;
 #endif
 #ifdef BODY
  float aw=smoothstep(.27,.5,abs(P.x))*smoothstep(.62,.84,P.y)*uArm.z; float sd=sign(P.x); float an=(sd<0.?uArm.x:uArm.y)*aw; vec2 q=P.xy-vec2(sd*.22,.98); P.xy=vec2(sd*.22,.98)+mat2(cos(an),sin(an),-sin(an),cos(an))*q;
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
 attribute vec4 aC;attribute vec3 aF;uniform float uS,uN,uTime,uCap;uniform vec3 uLo,uArm;uniform vec2 uTail;varying vec3 vC,vB;varying float vG,vH,vL;`).replace('#include <begin_vertex>',VERT);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 uniform vec3 uTint;varying vec3 vC,vB;varying float vG,vH,vL;
 float h31(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}`).replace('#include <color_fragment>',`
 diffuseColor.rgb=vC;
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
  roughnessFactor=mix(.72,.14,vG);
 #endif`).replace('#include <opaque_fragment>',`
 #ifdef FUR
  float rm=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.6); outgoingLight+=rm*(vC*.75+vec3(.10,.05,.06))*vec3(1.15,.9,.95);
 #endif
 #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>JSON.stringify(def); return m}
export function makeSquirrel(d,bin,env,N){
  const root=new T.Group(),HD=new T.Group(),geo=[]; HD.position.set(...d.hp); const hr=d.hr; root.add(HD);
  const uArm={value:V(0,0,1)},uTail={value:new T.Vector2()},uN={value:N},uCap={value:0},tints={},parts={};
  for(const [k,e] of Object.entries(d.parts)){
    const fur=k[0]==='f',g=fur?new T.InstancedBufferGeometry():new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Uint16Array(bin,e.p,e.nv*4),4,true)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,e.n,e.nv*4),4,true)); g.setAttribute('aC',new T.BufferAttribute(new Uint8Array(bin,e.c,e.nv*4),4,true)); if(fur){g.setAttribute('aF',new T.BufferAttribute(new Int8Array(bin,e.f,e.nv*4),4,true)); g.instanceCount=N; geo.push(g)}
    g.setIndex(new T.BufferAttribute(new Uint16Array(bin,e.i,e.ni),1));
    const def={}; if(fur)def.FUR=k==='ft'?'50.':'56.'; if(k==='fb'||k[0]==='b')def.BODY=1; if(k==='fh')def.HEAD=1; if(/^(hc1|bv|bt|bs)$/.test(k))def.TINT=1; if(k==='ft')def.TAIL=1;
    const o=new T.Mesh(g,furMat(def,{uS:{value:e.sc},uLo:{value:V(...e.lo)},uArm,uTail,uN,uCap,uTint:tints[k]={value:new T.Color('#fff')}},env)); o.frustumCulled=false; if(!fur)o.material.side=T.DoubleSide; parts[k]=o; (k==='fh'||k[0]==='h'?HD:root).add(o)}
  const q={root,HD,uArm,uTail,parts,talk:0,happy:0,blink:rnd(1,3),shells(n){uN.value=n;for(const g of geo)g.instanceCount=n},
    face(closed,open){parts.hec.visible=closed;parts.heo.visible=!closed;parts.hmo.visible=open;parts.hms.visible=!open},
    wear(o){ // o: части и цвета по слотам
      const on=(k,v,c)=>{const p=parts[k];if(!p)return;p.visible=!!v;if(c&&tints[k])tints[k].value.set(c)};const hat=o.head&&o.head.part;for(const k of['fl','c1','c2'])on('h'+k,hat===k,o.head&&o.head.color);uCap.value=hat==='c1'||hat==='c2'?1:0;
      const g=o.glasses&&o.glasses.part;on('hg1',g==='g1');on('hg2',g==='g2');const m=parts.hg1;if(uCap.value){m.rotation.set(.75,0,0);m.position.set(0,.09-(.4*Math.cos(.75)-.4*Math.sin(.75)),.66-(.4*Math.sin(.75)+.4*Math.cos(.75)))}else{m.rotation.set(0,0,0);m.position.set(0,0,0)}
      const t=o.top;on('bv',t&&t.part==='v',t&&t.color);on('bt',t&&t.part==='t',t&&t.color);on('bs',o.shoes,o.shoes&&o.shoes.color)},
    look(rx,ry,rz){HD.rotation.set(hr[0]+rx,hr[1]+ry,hr[2]+rz)}}; q.face(false,true); return q}
export function makeSolid(e,bin,env){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Uint16Array(bin,e.p,e.nv*4),4,true));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin,e.n,e.nv*4),4,true));g.setAttribute('aC',new T.BufferAttribute(new Uint8Array(bin,e.c,e.nv*4),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(bin,e.i,e.ni),1));const m=furMat({},{uS:{value:e.sc},uLo:{value:V(...e.lo)},uArm:{value:V()},uTail:{value:new T.Vector2()},uN:{value:1},uCap:{value:0},uTint:{value:new T.Color('#fff')}},env);m.side=T.DoubleSide;return()=>{const o=new T.Mesh(g,m);o.frustumCulled=false;return o}}
export const rnd=(a,b)=>a+(b-a)*Math.random();

/* ───── фон-картинка ───── */
export function backdrop(tex,part){ // part: какую долю картинки занимает обычный кадр, остальное сверху
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{m:{value:tex},a:{value:.5},t:time,k:{value:part},sh:{value:new T.Vector2()},pal:{value:part<1?[new T.Vector4(.39,.745,.055,0),new T.Vector4(.525,.74,.075,0),new T.Vector4(.8,.86,.09,0)]:[new T.Vector4(.1,.98,.13,0),new T.Vector4(),new T.Vector4()]}},
    vertexShader:'varying vec2 u;uniform float a;uniform vec2 sh;void main(){u=vec2(.5+position.x*.5*a/.75+sh.x,position.y*.5+.5+sh.y);gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`varying vec2 u;uniform sampler2D m;uniform float t,k;uniform vec4 pal[3];void main(){vec2 p=u;for(int i=0;i<3;i++){vec2 d=(u-pal[i].xy)*vec2(.75,1.);float w=exp(-dot(d,d)/(pal[i].z*pal[i].z+1e-5))*step(.001,pal[i].z);p+=vec2(sin(t*1.1+float(i)*1.7)*.0065,sin(t*1.6+float(i)*2.3+u.x*14.)*.003)*w;}gl_FragColor=vec4(texture2D(m,vec2(p.x,p.y*k)).rgb,1.);}`});
  const o=new T.Mesh(new T.PlaneGeometry(2,2),m); o.renderOrder=-10; o.frustumCulled=false; return o}

/* ───── волна ───── */
const P0=[[-5,-1.2],[-3.4,.2],[-2,2],[-.95,3.5],[-.3,4.1],[.12,4.2],[.42,4],[.6,3.65],[.75,3.2],[.95,2.7],[1.25,2.1],[1.7,1.5],[2.4,.9],[3.4,.35],[5,-.2],[7.5,-.55],[11,-.8]], P1=[[-5,-1.2],[-3.4,.2],[-2,2],[-.8,3.7],[.6,4.65],[1.9,4.75],[2.9,4.2],[3.35,3.4],[2.75,3.25],[2,3.05],[1.35,2.6],[1.05,2],[1.3,1.35],[2.1,.8],[3.3,.3],[7,-.45],[11,-.8]];
const cu=P=>new T.CatmullRomCurve3(P.map(q=>V(0,q[1],q[0])));
function noiseTex(){const n=256,d=new Uint8Array(n*n*4),H=(x,y,s)=>{const q=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return q-Math.floor(q)},vn=(x,y,p,s)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>H((a%p+p)%p,(b%p+p)%p,s);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n,Y=y/n;let f=0,a=.5;for(let o=0;o<4;o++){const p=6<<o;f+=a*vn(X*p,Y*p,p,o);a*=.5} const C=7,cx=X*C+.35*(vn(X*8,Y*8,8,9)-.5),cy=Y*C+.35*(vn(X*8,Y*8,8,5)-.5);let A=9,B=9;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const gx=Math.floor(cx)+i,gy=Math.floor(cy)+j,mx=(gx%C+C)%C,my=(gy%C+C)%C,q=Math.hypot(gx+.15+.7*H(mx,my,21)-cx,gy+.15+.7*H(mx,my,33)-cy);if(q<A){B=A;A=q}else if(q<B)B=q} const k=(y*n+x)*4;d[k]=f*265;d[k+1]=cl((B-A)*1.6)*255;d[k+2]=vn(X*32,Y*32,32,3)*255;d[k+3]=255}
  const t=new T.DataTexture(d,n,n); t.wrapS=t.wrapT=T.RepeatWrapping; t.minFilter=T.LinearMipmapLinearFilter; t.magFilter=T.LinearFilter; t.generateMipmaps=true; t.anisotropy=4; t.needsUpdate=true; return t}
export class Wave{
  constructor(){const nx=this.nx=84,nt=this.nt=56; this.x0=-6.4; this.w=12.8; const n=(nx+1)*(nt+1); this.base=new Float32Array(n*3); this.pos=new Float32Array(n*3); this.nor=new Float32Array(n*3); const arc=new Float32Array(n*2),col=new Float32Array(n*3); this.sx=99; this.sa=0;
    const c0=cu(P0),c1=cu(P1),st=[[0,'#159fc4'],[.25,'#2cc7cf'],[.33,'#d8fff4'],[.41,'#a8f8e4'],[.5,'#5fe6d6'],[.6,'#2cc7cf'],[.72,'#22a8cb'],[.85,'#2f92d2'],[1,'#3d80cf']].map(([a,b])=>{const v=parseInt(b.slice(1),16);return[a,(v>>16)/255,(v>>8&255)/255,(v&255)/255]});
    for(let i=0;i<=nx;i++){const x=this.x0+this.w*i/nx,k=0,h=.3;let L=0,py=0,pz=0;for(let j=0;j<=nt;j++){const t=j/nt,a=c0.getPoint(t),b=c1.getPoint(t),o=(i*(nt+1)+j)*3;let y=mix(a.y,b.y,k),z=mix(a.z,b.z,k)-1.5;y=y>0?y*h:y*1.15;this.base.set([x,y,z],o);if(j)L+=Math.hypot(y-py,z-pz);py=y;pz=z;arc[o/3*2]=L;arc[o/3*2+1]=t;let s=0;while(s<st.length-2&&t>st[s+1][0])s++;const u=sm(st[s][0],st[s+1][0],t);for(let c=0;c<3;c++)col[o+c]=mix(st[s][c+1],st[s+1][c+1],u)}}
    const id=[];for(let i=0;i<nx;i++)for(let j=0;j<nt;j++){const a=i*(nt+1)+j;id.push(a,a+1,a+nt+1,a+1,a+nt+2,a+nt+1)}
    const g=new T.BufferGeometry(); g.setAttribute('position',this.pa=new T.BufferAttribute(this.pos,3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal',this.na=new T.BufferAttribute(this.nor,3).setUsage(T.DynamicDrawUsage)); g.setAttribute('arc',new T.BufferAttribute(arc,2)); g.setAttribute('col',new T.BufferAttribute(col,3)); g.setIndex(id);
    this.U={n:{value:noiseTex()},t:time,sc:{value:0},sh:{value:new T.Vector4(0,0,0,0)},sw:{value:new T.Vector2(99,0)}};
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,uniforms:this.U,vertexShader:'attribute vec2 arc;attribute vec3 col;varying vec2 A;varying vec3 C,N,W;void main(){A=arc;C=col;N=normal;W=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 A;varying vec3 C,N,W;uniform sampler2D n;uniform float t,sc;uniform vec4 sh;uniform vec2 sw;
void main(){float x=W.x+sc;float up=A.x-t*.55;vec2 p=vec2(x*.16,up*.2);float r=texture2D(n,p+vec2(t*.01,0.)).r;vec2 e=vec2(.012,0.);float rx=texture2D(n,p+e.xy+vec2(t*.01,0.)).r-r,ry=texture2D(n,p+e.yx+vec2(t*.01,0.)).r-r;
 vec3 N1=normalize(normalize(N)+vec3(-rx*3.2,-ry*2.4,-ry*1.2));vec3 V1=normalize(cameraPosition-W);if(dot(N1,V1)<0.)N1=-N1;vec3 L=normalize(vec3(-7.,12.,11.));
 float df=.62+.46*dot(N1,L);vec3 c=C*df*1.08;c*=.93+.22*(r-.45);
 float face=smoothstep(.44,.52,A.y)*(1.-smoothstep(.68,.8,A.y));float st=texture2D(n,vec2(x*.55,up*.045)).r;c=mix(c,vec3(.9,1.,.98),face*smoothstep(.56,.72,st)*.5);
 float tr=smoothstep(.66,.78,A.y);float v=texture2D(n,vec2(x*.13,A.x*.17)+.02*(r-.5)).g;float g=1.-smoothstep(.03,.17,v);c=mix(c,vec3(.93,1.,1.),g*tr*.5*smoothstep(.3,.6,texture2D(n,p*.4).r));
 float lip=smoothstep(.56,.47,A.y)*smoothstep(.3,.4,A.y);c=mix(c,vec3(1.),lip*smoothstep(.35,.62,texture2D(n,vec2(x*.3,up*.35)).r)*.85);
 float sg=exp(-pow((W.x-sw.x)/.95,2.))*sw.y;c=mix(c,vec3(1.,.96,.66),sg*face*(.28+.2*sin(A.x*7.-t*7.)));c+=vec3(.22,.2,.08)*sg*lip;
 vec2 d=(vec2(W.x-sh.x,(W.y-sh.y)*.6+(W.z-sh.z)))/vec2(1.25,.42);c*=1.-.38*sh.w*exp(-dot(d,d)*1.2);
 vec3 N2=normalize(normalize(N)*sign(dot(normalize(N),V1))+vec3(-rx*1.1,-ry*.8,0.));float sp=pow(max(dot(N2,normalize(L+V1)),0.),42.);c+=vec3(1.,.95,.85)*sp*.26;float f=pow(1.-max(dot(N1,V1),0.),3.);c=mix(c,vec3(.98,.76,.86),f*.32);gl_FragColor=vec4(c,1.);}`})); this.mesh.frustumCulled=false; this.update(0)}
  update(){const{nx,nt,base,pos,nor}=this,m=nt+1,t=time.value;for(let i=0;i<=nx;i++){const x=this.x0+this.w*i/nx,s=this.sa*Math.exp(-(((x-this.sx)/.95)**2)),b=1+.62*s;for(let j=0;j<=nt;j++){const o=(i*m+j)*3,y=base[o+1],u=j/nt,tr=sm(.66,.85,u);pos[o]=x;pos[o+1]=(y>0?y*b:y)+.05*Math.sin(x*1.9+t*2.3+u*9)*(tr+.25)+.035*Math.sin(x*3.7-t*3.1+u*17)*tr;pos[o+2]=base[o+2]+.05*Math.sin(x*2.3+t*2+u*8)*(1-tr)+s*.25*sm(.75,.45,u)}}
    for(let i=0;i<=nx;i++)for(let j=0;j<=nt;j++){const a=(Math.min(nx,i+1)*m+j)*3,b=(Math.max(0,i-1)*m+j)*3,c=(i*m+Math.min(nt,j+1))*3,d=(i*m+Math.max(0,j-1))*3,ax=pos[a]-pos[b],ay=pos[a+1]-pos[b+1],az=pos[a+2]-pos[b+2],bx=pos[c]-pos[d],by=pos[c+1]-pos[d+1],bz=pos[c+2]-pos[d+2],o=(i*m+j)*3;const X=by*az-bz*ay,Y=bz*ax-bx*az,Z=bx*ay-by*ax,l=1/(Math.hypot(X,Y,Z)||1);nor[o]=X*l;nor[o+1]=Y*l;nor[o+2]=Z*l} this.pa.needsUpdate=this.na.needsUpdate=true;this.U.sw.value.set(this.sx,this.sa)}
  at(x,t,P,N){const{nx,nt}=this,m=nt+1,fx=cl((x-this.x0)/this.w)*nx,ft=cl(t)*nt,i=Math.min(nx-1,fx|0),j=Math.min(nt-1,ft|0),u=fx-i,v=ft-j,a=(i*m+j)*3,b=a+3,c=a+m*3,d=c+3,g=(A,k)=>mix(mix(A[a+k],A[b+k],v),mix(A[c+k],A[d+k],v),u);P.set(g(this.pos,0),g(this.pos,1),g(this.pos,2));if(N){N.set(g(this.nor,0),g(this.nor,1),g(this.nor,2)).normalize();if(N.z<0)N.negate()}return P}}

/* ───── шарики: пена, брызги, искры ───── */
export class Balls{
  constructor(n){const g=new T.InstancedBufferGeometry(),s=new T.SphereGeometry(1,12,9);g.setAttribute('position',s.attributes.position);g.setIndex(s.index);this.n=n;this.d=new Float32Array(n*4);this.c=new Float32Array(n*3).fill(1);g.setAttribute('o',this.oa=new T.InstancedBufferAttribute(this.d,4).setUsage(T.DynamicDrawUsage));g.setAttribute('k',this.ka=new T.InstancedBufferAttribute(this.c,3).setUsage(T.DynamicDrawUsage));g.instanceCount=n;
    this.mesh=new T.Mesh(g,new T.ShaderMaterial({toneMapped:false,vertexShader:'attribute vec4 o;attribute vec3 k;varying vec3 N,K;void main(){N=position;K=k;gl_Position=o.w<=0.?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position*o.w+o.xyz,1.);}',fragmentShader:'varying vec3 N,K;void main(){vec3 n=normalize(N);float l=.5+.5*dot(n,normalize(vec3(-.45,.75,.5)));gl_FragColor=vec4(K*mix(vec3(.84,.86,.99),vec3(1.,.995,.98),smoothstep(.15,.8,l)),1.);}'}));this.mesh.frustumCulled=false}
  set(i,x,y,z,r){const o=i*4;this.d[o]=x;this.d[o+1]=y;this.d[o+2]=z;this.d[o+3]=r}
  flush(col){this.oa.needsUpdate=true;if(col)this.ka.needsUpdate=true}}
