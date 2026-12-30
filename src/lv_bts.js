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
  return b.userData.crowd={U,wave(x,y,kind=0){U.w.value[n++%4].set(x,y,time.value,kind)}}}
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
      c+=.38*smoothstep(.83,.97,r)+.23*pulse;
      float x=abs(p.x);
      float d=max(max(x-.37,.018-x),max(p.y-.3-.82*x,-p.y-.39-.35*x));
      c=mix(c,mix(vec3(.12,.09,.19),vec3(.69,.66,.82),smoothstep(.0,.075,-d)),1.-smoothstep(.0,.04,d));
      c+=.46*(1.-smoothstep(.07,.22,length((p-vec2(-.49,.53))*vec2(1.,1.4))));
      gl_FragColor=vec4(c,1.);
    }`
  }),.34)
  g.pulse=pulse
  if(!halo){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),q=x.createRadialGradient(64,64,4,64,64,64);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(.3,'rgba(255,255,255,.32)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);halo=new T.CanvasTexture(c)}g.halo=new T.Sprite(new T.SpriteMaterial({map:halo,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,toneMapped:false}));g.halo.position.y=.34;g.halo.scale.setScalar(.9);g.add(g.halo);return g}
// своя простая музыка: четыре аккорда по кругу и спокойный мотив
const CH=[[-3,0,4],[-7,-3,0],[-5,-1,2],[-10,-5,-3]],LEAD=[12,null,9,7,null,9,null,4, 5,null,9,null,12,null,9,null, 11,null,7,null,2,4,7,null, 5,null,4,null,2,null,null,null], BT=.6;
export async function bts(c){await c.load('stadium');const {she,he}=X,{ui}=c,A=lightstick('#ff9ad0'),B=lightstick('#8fd0ff');let show,K,st='talk',beat=-1,clk=0,play=false,sw=0,sv=0,hit=0,bad=0,face=0,loud=.6,tear=0;c.clean(()=>{show?.dispose();A.removeFromParent();B.removeFromParent();for(const d of TR)d.removeFromParent()});
  const TR=[-1,1,-1,1].map((s,i)=>{const m=new T.Mesh(new T.SphereGeometry(.036,12,10),new T.MeshPhysicalMaterial({color:'#bfe6ff',roughness:.05,transparent:true,opacity:.9,envMap:X.env,envMapIntensity:1.6}));m.s=s;m.p=i*.37;m.visible=false;she.HD.add(m);return m});
  let onBeat=null;const tick=(dt,t)=>{if(K){const u=K.U;u.bp.value*=Math.exp(-dt*6);u.on.value+=(loud-u.on.value)*Math.min(1,dt*2)}
    if(play){clk+=dt;const n=Math.floor(clk/BT);while(beat<n){beat++;const q=CH[(beat>>2)%4],i=(beat*2)%32;if(beat%2===0){snd.thud();snd.bass(q[0],0)}else snd.bell(0,.05);for(let j=0;j<3;j++)snd.key(q[j]+(st==='chorus'?12:0),snd.now()+j*.012,.5,.045);const l=LEAD[i],m=LEAD[i+1];if(l!==null)snd.key(l,0,.7,st==='chorus'?.15:.09);if(m!==null)snd.key(m,snd.now()+BT/2,.5,st==='chorus'?.12:.07);if(K)K.U.bp.value=beat%2?.5:1;onBeat&&onBeat(beat)}}
    hit=Math.max(0,hit-dt*2.2);bad=Math.max(0,bad-dt);sv+=(-(sw)*60-sv*7)*dt;sw+=sv*dt;X.L[2].color.setHSL((.82+.18*Math.sin(t*1.1)+1)%1,.8,.65);
    for(const m of TR){m.visible=tear>0;if(tear>0){const k=(t*.55+m.p*2.7)%1;m.position.set(m.s*(.235+.03*k),-.03-.26*k,.52-.05*k*k);m.scale.set(1,1.35,1).multiplyScalar(sm(0,.2,k)*(1-sm(.8,1,k))*tear)}}};
  const stick=(q,i,o,z)=>{o.quaternion.copy(q.root.quaternion);o.rotateZ(z);hold(q,i,o,{at:[0,-.03,0],r:.04});o.pulse.value=hit+(K?.U.bp.value||0);o.halo.material.opacity=.36+.19*o.pulse.value;o.halo.scale.setScalar(.68+.2*o.pulse.value)};
  const pose=(dt,t)=>{tick(dt,t);show?.draw(play?clk/BT:t/BT,st,t);const s=play?Math.sin(clk/BT*Math.PI):Math.sin(t*2.2),e=play?1:.35,j=st==='chorus'?.11*Math.abs(Math.sin(clk/BT*Math.PI)):0;
    if(st==='hug'){const q=.02*Math.sin(t*1.8);drive(she,{x:.1,y:.0,rz:-.05+q,ry:.5,ly:-.25,lz:-.13,lx:.04,w1:[.62,.94,.16],w0:[.26,.86,.26]},dt,4);drive(he,{x:-.12,rz:.05+q,ry:-.5,ly:.25,lz:.13,lx:.04,w0:[-.58,.9,.18],w1:[-.18,.86,.28]},dt,4);A.visible=B.visible=false;return}
    A.visible=B.visible=true;const a=.5*s*e+sw*.8,b=bad>0?.1:.45*s*e+sw*.6;
    drive(she,{y:j+.25*hit*Math.abs(Math.sin(t*11)),rz:.07*s*e,ry:face+.12*s*e,lz:.08*s,h0:[-.56+.34*a,1.6-.12*a*a,.3],...(st==='wave'?{h1:[.56,1.6,.2]}:st==='talk'?{h1:[.3,.8,.5]}:{h1:[.5,1.15+.2*s,.3]})},dt,14);
    drive(he,{y:j*.7,rz:.05*s*e,ry:-face-.1*s*e,lz:.05*s,h1:[.56+.3*b,1.55-.1*b*b,.3],...(st==='talk'?{h0:[-.36,.62,.4]}:{h0:[-.46,1.05-.15*s,.3]})},dt,12);stick(she,0,A,-.9*a+.12);stick(he,1,B,-.8*b-.12)};
  const see=(o)=>{c.view('set',{set:'stadium',nosh:0,...o});K=crowd();show??=band(X.set.b);scene.add(A,B);X.pose=pose};const near={she:[-.58,0,.15,.76,.12],he:[.6,0,.1,.78,-.12],shift:-.071},far={she:[-.56,0,.0,.62,.1],he:[.56,0,-.05,.64,-.1],shift:-.083};
  await c.scene(()=>{c.film();see(near)},1);snd.cheer();if(K)K.wave(.5,.6);await c.say('she','Это не сон? Ущипни меня!');await c.say('he','Не могу. Ты сама меня уже щиплешь.');if(she.on&&she.on.top&&she.on.top.part==='k'){await c.say('he','Твой костюм видно с последнего ряда.');await c.say('she','За это и платили.')}await c.say('she','Гаснет свет! Начинается!','Машем в такт');
  await c.scene(()=>{c.hide();c.film();loud=1;st='verse';see(far)});const sc=[0,0];
  sc[0]=await beats(12,2,'Маши, когда кольцо сожмётся');play=false;
  st='talk';await c.scene(()=>{ui.game();st='talk';see(near)});await c.say('she','Стой. Ты что, поёшь?');await c.say('he','Нет. Это я так кашляю. С припевом.');await c.say('she','Ты знаешь все слова!');await c.say('he','Случайно. Ты пела их в душе с января. Стены тонкие.','Припев!');
  await c.scene(()=>{c.hide();st='chorus';see(far)});sc[1]=await beats(16,1,'Припев! Теперь быстрее');play=false;
  await c.scene(()=>{ui.game();st='talk';see(near);tear=.6;she.hush=1});await c.say('she','Всё. Сейчас заплачу.');await c.say('he','Платок взял. Два. Второй мне.');await c.say('she','Смотри, весь стадион светится! Запустим волну?','Запустить волну');
  await c.scene(()=>{c.hide();tear=0;she.hush=0;st='wave';see(far)});await waves();play=false;
  await c.scene(()=>{ui.game();st='hug';tear=1;see(near);if(K){K.U.hu.value=1;K.wave(.5,.5)}});X.after=()=>{she.face(true,true);he.face(true,false)};snd.dreamy();c.hearts(9,40);confetti();await c.wait(3000);await c.say('she','Я реву.');await c.say('he','Вижу. Очень красиво ревёшь.');await c.say('she','Спасибо, что довёз.');await c.say('he','Ради такого лица я бы снова встал в очередь. Двести четырнадцать тысяч триста шестым.');X.after=null;
  return{coins:110+(sc[0]+sc[1])*3,win:'Мечта сбылась!',say:'Она пела два часа. Он два часа случайно знал все слова.'};
  // кольца сжимаются к метке: count ударов, каждые every долей
  function beats(count,every,hint){const g=ui.game(`<div id="bt"><p>${hint}</p><i class="c"><svg viewBox="0 0 40 60"><circle cx="20" cy="18" r="16"/><path fill="#482354" d="M13 8l6 5v11l-6 3zM27 8l-6 5v11l6 3z"/><path d="M13 34h14v4H13zM16 39h8v18h-8z"/></svg></i></div><div class="full"></div>`,'bts'),bx=g.querySelector('#bt'),lab=g.querySelector('p'),mk=g.querySelector('.c');X.pose=pose;const L=[];for(let i=0;i<count;i++){const e=document.createElement('s');bx.appendChild(e);L.push({t:(4+i*every)*BT,e})}clk=0;beat=-1;play=true;let good=0,row=0,end=false;const W=['В такт!','Да!','Красиво!','Ещё!','Весь ряд машет!','Стадион твой!'],M_=['Мимо, но от души','Почти!','Раньше на полшага'];
    const tap=()=>{const q=L.filter(o=>!o.d).sort((a,b)=>Math.abs(a.t-clk)-Math.abs(b.t-clk))[0];ui.buzz('light');sv+=(sw>0?-1:1)*7;mk.classList.remove('p');void mk.offsetWidth;mk.classList.add('p');if(q&&Math.abs(q.t-clk)<Math.min(.26,every*BT*.42)){q.d=1;q.e.className='ok';good++;row++;hit=1;snd.coin(row%8);if(K){K.wave(good%2?.3:.7,.5);K.U.hu.value+=.22}burst(3.1+(good%2?-.8:.8),2.0,-7.7,7,{c:[GOLD,PINK,TEAL,WHITE][good%4],s:2,up:1.6,g:2,L:1});lab.textContent=W[Math.min(5,row>>1)]}else{row=0;bad=.6;snd.paper();lab.textContent=M_[good%3]}};
    g.querySelector('.full').onpointerdown=e=>{e.preventDefault&&e.preventDefault();tap()};window.BT={tap,L,clk:()=>clk};
    return c.game(new Promise(ok=>{X.game={frame(){for(const o of L){const d=o.t-clk,s=o.e.style;if(o.d){if(!o.x){o.x=1;s.opacity=''}continue}if(d<-.3){o.d=1;s.opacity=0;row=0;continue}const v=cl(1-d/(every*BT*1.25+.35));s.opacity=v>0?Math.min(1,v*2.2):0;s.transform=`translate(-50%,-50%) scale(${1+Math.max(0,d)*1.15})`}if(!end&&clk>L[L.length-1].t+BT*1.2){end=true;lab.textContent=good>count*.7?'Трибуны твои!':'Зато от души!';snd.cheer();if(K)K.wave(.5,.5);setTimeout(()=>ok(good),1200)}}};X.go=true}))}
  // волна: провёл пальцем — огни побежали в ту же сторону
  function waves(){const g=ui.game('<div id="bt" class="wv"><p>Проведи пальцем через весь экран</p><svg viewBox="0 0 220 60" class="sw"><path d="M14 38C60 6 110 60 196 26M176 14l22 11-14 20" /></svg></div><div class="full"></div>','bts'),F=g.querySelector('.full'),lab=g.querySelector('p');X.pose=pose;clk=0;beat=-1;play=true;let n=0,s=null,cool=0;const go=r=>{if(cool>0||n>=3)return;n++;cool=.9;sv+=r>0?11:-11;hit=1;if(K){K.wave(0,0,r>0?1:2);K.U.hu.value+=.5}snd.wave(n);snd.cheer();ui.buzz('medium');lab.textContent=['','Пошла! Ещё, в другую сторону!','Все встали! И последнюю, самую большую!','А-а-а-а!'][n];const x0=r>0?1.6:4.6;for(let i=0;i<12;i++)setTimeout(()=>burst(x0+r*i*.26,1.9+.5*Math.sin(i),-8.9,5,{c:[GOLD,PINK,TEAL,WHITE][i%4],s:1.4,up:2.4,g:3,L:1.2}),i*60);if(n>=3){g.querySelector('.sw').style.opacity=0;setTimeout(()=>{for(let i=0;i<3;i++)setTimeout(()=>{confetti();snd.pop()},i*380)},500);setTimeout(()=>ok_(),2600)}};let ok_;F.onpointerdown=e=>s=e.clientX;F.onpointermove=e=>{if(s!==null&&Math.abs(e.clientX-s)>X.W*.26){go(e.clientX>s?1:-1);s=null}};F.onpointerup=F.onpointercancel=()=>s=null;window.BW={go};return c.game(new Promise(ok=>{ok_=ok;X.game={frame(dt){cool-=dt}};X.go=true}))}}
