import {concertGame,step as BT} from './concertGame.js'
import {posterComic} from './posterComic.js'
import {band} from './band.js'
import {T,X,$,scene,V,time,burst,cl,mix,sm,rnd,confetti,GOLD,WHITE,PINK,TEAL} from './core.js'; import * as snd from './sound.js'; import {drive,grip,hold,reach,CHIN,UP} from './poses.js';
const UVV='uniform float a;uniform vec2 sh;vec4 at(vec2 q){return vec4((q.x-.5-sh.x)*1.5/a,(q.y-.5-sh.y)*2.,.999,1.);}';
// без transparent: иначе огни рисуются поверх героев
// живые огоньки и лучи поверх картинки: координаты в долях картинки, поэтому лежат точно на трибунах. Держатся за фон и исчезают вместе с ним
export function crowd(){const b=X.set&&X.set.b;if(!b)return null;if(b.userData.crowd)return b.userData.crowd;const bu=b.material.uniforms,U={a:bu.a,sh:bu.sh,t:time,px:{value:1},hu:{value:0},on:{value:.55},bp:{value:0},w:{value:[0,1,2,3].map(()=>new T.Vector4(0,0,-99,0))}},p=[],k=[],Z=[[0,.168,.56,.64,170,1],[.835,1,.56,.64,170,1],[0,.175,.70,.775,240,1.15],[.83,1,.70,.775,240,1.15],[.02,.98,.475,.575,520,1.35],[0,1,.40,.475,260,1.9]];
  for(const[x0,x1,y0,y1,n,s]of Z)for(let i=0;i<n;i++){const x=rnd(x0,x1),y=1-rnd(1-y1,1-y0);if(s===1.35&&x>.46&&x<.59&&y>.535)continue;p.push(x,y,0);k.push(s*rnd(.7,1.25),rnd(0,6.28),Math.random(),Math.random())}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,4));const pt=new T.Points(g,new T.ShaderMaterial({depthTest:false,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,uniforms:U,vertexShader:'attribute vec4 k;uniform float t,px,hu,on,bp;uniform vec4 w[4];varying vec3 C;varying float A;'+UVV+`void main(){vec2 q=position.xy;float s=sin(t*5.236+k.y*.25);q.x+=.0045*k.x*s;float b=0.;for(int i=0;i<4;i++){float g=t-w[i].z,d=w[i].w>.5?(w[i].w>1.5?1.-q.x:q.x):distance(q*vec2(.75,1.),w[i].xy*vec2(.75,1.));float e=(d-g*(w[i].w>.5?.75:.62))/.085;b+=exp(-e*e)*step(0.,g)*smoothstep(1.9,1.2,g);}b=min(b,1.)*.75;q.y+=.012*b*k.x;
 vec3 A1=mix(vec3(1.,.55,.85),vec3(.6,.75,1.),k.z),A2=mix(vec3(1.,.82,.4),vec3(1.,.45,.4),k.z),A3=mix(vec3(.5,1.,.85),vec3(.75,.6,1.),k.z);float h=mod(hu,3.);vec3 c=h<1.?mix(A1,A2,h):h<2.?mix(A2,A3,h-1.):mix(A3,A1,h-2.);C=mix(c,vec3(1.,.93,.7),min(1.,b*.55));A=on*(.32+.22*sin(t*2.1+k.y)+.3*bp)+b*.9;gl_Position=at(q);gl_PointSize=px*k.x*(1.+.55*b);}`,fragmentShader:'varying vec3 C;varying float A;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(C*A*(smoothstep(1.,.0,d)*.4+smoothstep(.42,.2,d)*.8),1.);}'}));
  const bp=[],bk=[],bi=[];[.2,.3,.42,.58,.7,.8].forEach((x,i)=>{for(const[s,l]of[[-1,0],[1,0],[-1,1],[1,1]]){bp.push(x,.832,0);bk.push(s,l,i)}const o=i*4;bi.push(o,o+1,o+2,o+1,o+3,o+2)});const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(bp,3));lg.setAttribute('k',new T.Float32BufferAttribute(bk,3));lg.setIndex(bi);
  const lb=new T.Mesh(lg,new T.ShaderMaterial({depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,uniforms:U,vertexShader:'attribute vec3 k;uniform float t,hu;varying vec2 v;varying vec3 C;'+UVV+'void main(){float n=k.z,g=.5*sin(t*.9+n*1.3)+.25*sin(t*.37+n);vec2 d=vec2(sin(g),-cos(g)),o=vec2(d.y,-d.x);vec2 q=position.xy+(d*k.y*.42+o*k.x*mix(.004,.05,k.y))*vec2(1.33,1.);v=vec2(k.x,k.y);float h=fract(n*.37+hu*.33);C=.5+.5*cos(6.283*(h+vec3(.0,.33,.6)));gl_Position=at(q);}',fragmentShader:'uniform float on,bp;varying vec2 v;varying vec3 C;void main(){float s=smoothstep(1.,.2,abs(v.x));gl_FragColor=vec4(mix(C,vec3(1.),.35)*s*(1.-v.y)*(.10+.2*on+.22*bp),1.);}'}));
  for(const o of[lb,pt]){o.frustumCulled=false;o.renderOrder=-9;b.add(o)}pt.onBeforeRender=()=>{U.px.value=X.H*.0125*Math.min(devicePixelRatio||1,2.5)};let n=0;
  return b.userData.crowd={U,wave(x,y,kind=0){return U.w.value[n++%4].set(x,y,time.value,kind)}}}
let halo=null
function lightstick(col){
  const g=new T.Group()
  const add=(geo,m,y)=>{const o=new T.Mesh(geo,m);o.position.y=y;g.add(o);return o}
  const enamel=new T.MeshStandardMaterial({color:'#21202b',roughness:.27,metalness:.4,envMap:X.env})
  const chrome=new T.MeshStandardMaterial({color:'#c1bdd3',metalness:.68,roughness:.22,envMap:X.env})
  add(new T.CylinderGeometry(.047,.044,.39,24),enamel,0)
  add(new T.CylinderGeometry(.071,.064,.036,24),enamel,.193)
  add(new T.CylinderGeometry(.084,.069,.018,24),chrome,.22)
  add(new T.CylinderGeometry(.045,.044,.009,24),chrome,-.17)
  const button=add(new T.CylinderGeometry(.044,.045,.022,20),enamel,.467)
  button.position.x=.074;button.rotation.z=-.52
  const red=add(new T.SphereGeometry(.02,12,8),new T.MeshBasicMaterial({color:'#ff334e'}),.48)
  red.position.x=.082
  // Glass globe with a mirrored door emblem, lit edge and two reflections.
  const pulse={value:0}
  add(new T.SphereGeometry(.151,32,20),new T.ShaderMaterial({
    uniforms:{pulse,tint:{value:new T.Color(col)}},
    vertexShader:`varying vec3 n;void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;uniform float pulse;uniform vec3 tint;
    void main(){
      vec2 p=normalize(n).xy;float r=length(p);
      vec3 c=mix(vec3(1.),tint,.25+.6*r*r);
      c*=pulse<.01?.26:1.; c+=.38*smoothstep(.83,.97,r)+.23*pulse;
      float x=abs(p.x);
      float d=max(max(x-.37,.018-x),max(p.y-.3-.82*x,-p.y-.39-.35*x));
      c=mix(c,mix(vec3(.12,.09,.19),vec3(.69,.66,.82),smoothstep(.0,.075,-d)),1.-smoothstep(.0,.04,d));
      c+=.46*(1.-smoothstep(.07,.22,length((p-vec2(-.49,.53))*vec2(1.,1.4))));
      gl_FragColor=vec4(c,1.);
    }`
  }),.34)
  g.pulse=pulse
  if(!halo){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.3,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);halo=new T.CanvasTexture(c)}g.halo=new T.Sprite(new T.SpriteMaterial({map:halo,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));g.halo.position.set(0,.34,.06);g.halo.scale.setScalar(.9);g.add(g.halo);return g}
export async function bts(c){const music=snd.concertTrack().catch(()=>null);await c.load('stadium');const {she,he}=X,{ui}=c,A=lightstick('#ff9ad0'),B=lightstick('#8fd0ff');let lit=false,show,K,st='talk',clk=0,play=false,sw=0,sv=0,hit=0,bad=0,face=0,loud=.6,tear=0;c.clean(()=>{show?.dispose();A.removeFromParent();B.removeFromParent();for(const d of TR)d.removeFromParent()});
  const TR=[-1,1,-1,1].map((s,i)=>{const m=new T.Mesh(new T.SphereGeometry(.036,12,10),new T.MeshPhysicalMaterial({color:'#bfe6ff',roughness:.05,transparent:true,opacity:.9,envMap:X.env,envMapIntensity:1.6}));m.s=s;m.p=i*.37;m.visible=false;she.HD.add(m);return m});
  const tick=(dt,t)=>{if(K){const u=K.U;u.bp.value*=Math.exp(-dt*6);u.on.value+=(loud-u.on.value)*Math.min(1,dt*2)}
    if(play&&K)K.U.bp.value=Math.exp(-6*((clk/BT)%1))
    hit=Math.max(0,hit-dt*2.2);bad=Math.max(0,bad-dt);sv+=(-(sw)*60-sv*7)*dt;sw+=sv*dt;X.L[2].color.setHSL((.82+.18*Math.sin(t*1.1)+1)%1,.8,.65);
    for(const m of TR){m.visible=tear>0;if(tear>0){const k=(t*.55+m.p*2.7)%1;m.position.set(m.s*(.235+.03*k),-.03-.26*k,.52-.05*k*k);m.scale.set(1,1.35,1).multiplyScalar(sm(0,.2,k)*(1-sm(.8,1,k))*tear)}}};
  const stick=(q,i,o,z)=>{o.quaternion.copy(q.root.quaternion);o.rotateZ(z);hold(q,i,o,{at:[0,-.03,0],r:.04});o.pulse.value=lit?1+hit*1.6+(K?.U.bp.value||0):0;o.halo.visible=lit;o.halo.material.opacity=.91+hit*.3;o.halo.scale.setScalar(1.48+.31*o.pulse.value)};
  const pose=(dt,t)=>{tick(dt,t);show?.draw(play?clk/BT:t/BT,st==="wave"?"chorus":st,t);const s=play?Math.sin(clk/BT*Math.PI):Math.sin(t*2.2),e=play?1:.35,j=st==='wave'?.08*Math.abs(Math.sin(clk/BT*Math.PI)):0;
    if(st==='hug'){const q=.02*Math.sin(t*1.8);drive(she,{x:.1,y:.0,rz:-.05+q,ry:.5,ly:-.25,lz:-.13,lx:.04,w1:[.62,.94,.16],w0:[.26,.86,.26]},dt,4);drive(he,{x:-.12,rz:.05+q,ry:-.5,ly:.25,lz:.13,lx:.04,w0:[-.58,.9,.18],w1:[-.18,.86,.28]},dt,4);A.visible=B.visible=false;return}
    A.visible=B.visible=true;const a=.5*s*e+sw*.8,b=bad>0?.1:.45*s*e+sw*.6;
    drive(she,{y:j+.25*hit*Math.abs(Math.sin(t*11)),rz:.07*s*e,ry:face+.12*s*e,lz:.08*s,h0:[-.56+.34*a,1.6-.12*a*a,.3],...(st==='wave'?{h1:[.56,1.6,.2]}:st==='talk'?{h1:[.3,.8,.5]}:{h1:[.5,1.15+.2*s,.3]})},dt,14);
    drive(he,{y:j*.7,rz:.05*s*e,ry:-face-.1*s*e,lz:.05*s,h1:[.56+.3*b,1.55-.1*b*b,.3],...(st==='talk'?{h0:[-.36,.62,.4]}:{h0:[-.46,1.05-.15*s,.3]})},dt,12);stick(she,0,A,-.9*a+.12);stick(he,1,B,-.8*b-.12)};
  const see=(o)=>{c.view('set',{set:'stadium',nosh:0,...o});K=crowd();show??=band(X.set.b);scene.add(A,B);X.pose=pose};const near={she:[-.58,0,.15,.76,.12],he:[.6,0,.1,.78,-.12],shift:-.071},far={she:[-.56,0,.0,.62,.1],he:[.56,0,-.05,.64,-.1],shift:-.083};
  await c.scene(()=>{c.film();see(near)},1);snd.cheer();if(K)K.wave(.5,.6);await c.say('she','Это не сон? Ущипни меня!');await c.say('he','Не могу. Ты сама меня уже щиплешь.');if(she.on&&she.on.top&&she.on.top.part==='k'){await c.say('he','Твой костюм видно с последнего ряда.');await c.say('she','За это и платили.')}await c.say('she','Гаснет свет! Начинается!','Зажечь фонарики');
  const buffer=await c.w(music)
  await c.scene(()=>{c.hide();c.film();loud=1;st='verse';see(far)})
  play=true
  const score=await concertGame(c,buffer,K,{
    hit(dir){lit=true;hit=1;sv+=dir?dir*10:sw>0?-6:6},
    sync(t,waves){clk=t*BT;st=waves?'wave':'verse'}
  })
  play=false
  await c.scene(()=>{ui.game();st='talk';see(near)})
  await c.say('she','Стой. Ты что, поёшь?');await c.say('he','Нет. Это я так кашляю. С припевом.')
  await c.scene(()=>{ui.game();st='hug';tear=1;see(near);if(K){K.U.hu.value=1;K.wave(.5,.5)}});X.after=()=>{she.face(true,true);he.face(true,false)};snd.dreamy();c.hearts(9,40);confetti();await c.wait(3000);await c.say('she','Я реву.');await c.say('he','Вижу. Очень красиво ревёшь.');await c.say('she','Спасибо, что довёз.');await c.say('he','Ради такого лица я бы снова встал в очередь. Двести четырнадцать тысяч триста шестым.');X.after=null;
  await posterComic(c,()=>{A.visible=B.visible=false;show.dispose();show=null;tear=0;for(const m of TR)m.visible=false})
  return{coins:110+score*3,win:'Мечта сбылась!',say:'Она пела два часа. Он два часа случайно знал все слова.'}
}
