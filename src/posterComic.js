import {X,T,scene,sm,calm} from './core.js'
import {drive,reach} from './poses.js'
import * as snd from './sound.js'

const url='assets/bts-poster.jpg'
const frames=[
  ['01','После концерта','Шурх…','Куки берёт постер. Монстрик придерживает его за край.'],
  ['01','Знакомое лицо','…','Что-то очень знакомое… Где-то я его видел.'],
  ['02','Присмотрись','Пых… Пых…','Так… А если вот так?..'],
  ['02','Секунду!','?!','Это что, Я???'],
  ['03','На выходе','…','Просто показалось…'],
  ['03','Ещё один взгляд','?','А вдруг?..']
]
const style=`<style>
#strip20{position:absolute;inset:calc(58px + var(--st)) 0 0;overflow:hidden;color:#21152c;touch-action:manipulation;cursor:pointer;background:linear-gradient(180deg,#1c102940,transparent 30%,transparent 61%,#1c102998 71%)}
#strip20 .panel{position:absolute;inset:5px 9px 31%;border:4px solid #201326;box-shadow:0 0 0 12px #fff3d9;overflow:hidden}
#strip20 .panel:before{content:'';position:absolute;inset:0;background:radial-gradient(#38194177 1px,transparent 1.5px) 0 0/5px 5px;mask-image:linear-gradient(115deg,#000,transparent 34%,transparent 73%,#000)}
#strip20 h3{margin:0;position:absolute;left:0;top:0;padding:7px 14px;background:#ffe17f;transform:skew(-7deg);border:3px solid #21152c;font-weight:900;font-size:clamp(14px,2.2vh,20px)}
#strip20 .fx{position:absolute;right:5%;top:16%;font:bold italic clamp(26px,5vh,48px)/1 var(--ti);color:#fff7ca;transform:rotate(9deg);text-shadow:3px 4px #251337,-2px -2px #251337,2px -2px #251337,-2px 2px #251337}
#strip20 .bottom{position:absolute;inset:69% 0 0;background:#fff3d9;padding:9px 10px calc(51px + var(--bot));display:flex;gap:7px}
#strip20 img{width:32%;min-width:0;object-fit:cover;object-position:center 22%;border:4px solid #21152c;transform:rotate(-2deg)}
#strip20 .text{flex:1;background:radial-gradient(#bf78bd 1px,transparent 1.4px) 0 0/6px 6px,#f6baea;border:4px solid;display:grid;place-items:center}
#strip20 .bubble{position:relative;max-width:96%;padding:7px 11px;background:white;border-radius:32px;border:3px solid;text-align:center;font-size:clamp(15px,2.55vh,23px);line-height:1.13;font-weight:800;transform:rotate(-2deg)}
#strip20 .bubble:before,#strip20 .bubble:after{content:'';position:absolute;border-radius:50%;background:white;border:2px solid;width:11px;height:11px;top:-12px;left:20%}
#strip20 .bubble:after{top:-22px;left:15%;width:5px;height:5px}
#strip20 .first{font-size:clamp(13px,2.1vh,18px);border-radius:3px;transform:none}
#strip20 .first:before,#strip20 .first:after{display:none}
#strip20 .shock{font-size:clamp(23px,4vh,39px);color:#ac1647}
#strip20 footer{position:absolute;bottom:calc(8px + var(--bot));left:12px;right:12px;display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:800;letter-spacing:1px}
#strip20 footer b{background:#24142d;color:white;padding:8px 14px;border-radius:20px}
#strip20 .rays{position:absolute;inset:0;background:repeating-conic-gradient(from 6deg at 50% 50%,#fff5b9 0deg 1deg,transparent 1.3deg 8deg);mask-image:radial-gradient(ellipse,transparent 42%,black 82%)}
@media(max-height:650px){#strip20 .bubble{font-size:14px;padding:4px 8px}#strip20 .bottom{inset:65% 0 0}#strip20 .first{font-size:12px}}
</style>`

export async function posterComic(c,clearStage){
  const photo=await c.w(new T.TextureLoader().loadAsync(url))
  photo.colorSpace=T.SRGBColorSpace
  const card=new T.Mesh(new T.BoxGeometry(.78,.87,.018),new T.MeshBasicMaterial({color:'#fff7dd'}))
  const print=new T.Mesh(new T.PlaneGeometry(.73,.818),new T.MeshBasicMaterial({map:photo,toneMapped:false}))
  print.position.z=.01;card.add(print)
  let root,i=-1,age=0,stamp=0,resolve
  const finish=new Promise(ok=>resolve=ok)
  function next(){
    if(i>=0&&performance.now()-stamp<380)return
    if(++i===frames.length){root.onclick=null;resolve();return}
    stamp=performance.now();age=0
    const [chapter,name,fx,thought]=frames[i],close=i!==0&&i!==4,shock=i===3
    c.view('set',{set:'stadium',she:close?[0,-.16,.18,shock?1.18:1.10,.04]:[-.55,0,.12,.76,.26],he:close?null:[.57,0,.08,.77,-.27],shift:close?-.06:-.09})
    root.innerHTML=`<div class="panel">${shock?'<div class="rays"></div>':''}<h3>${chapter}　${name}</h3><span class="fx">${fx}</span></div>
      <div class="bottom"><img src="${url}" alt="Постер BTS"><div class="text"><div class="bubble ${!i?'first':shock?'shock':''}">${thought}</div></div></div>
      <footer><span>${i+1} / ${frames.length}</span><b>${i===5?'Дальше':'Следующий кадр'} →</b></footer>`
    if(!calm){
      root.querySelector('.bubble').animate([{opacity:0,transform:'scale(.72)'},{opacity:1,transform:'scale(1.06)'},{opacity:1,transform:'scale(1)'}],{duration:280,delay:shock?430:160,fill:'backwards'})
      root.querySelector('.fx').animate([{opacity:0},{opacity:1}],{duration:300,iterations:i===2?3:1})
    }
    if(shock){snd.thud();c.ui.buzz('medium')}else snd.paper()
    X.pose=(dt,t)=>{
      age+=dt
      const lift=i===0?sm(0,.65,age):1,puff=i===2?Math.sin(11*age):0,peek=i===5?sm(.35,1,age):0
      card.position.set(3.1,-.13+(close?.10:.33)+.30*lift+.022*puff,-8.4+(close?1.00:.62))
      card.rotation.set(-.12,close?.05:0,(i===4?-.12:.05)+.025*Math.sin(t*3))
      card.scale.setScalar(close?1.05:.88)
      const {she,he}=X
      drive(she,{lx:shock?-.09:.12+.04*puff,ly:i===5?-.4+.6*peek:close?0:.19,lz:i===1?-.22:i===2?.14:peek*.19,y:.028*puff,rz:shock?-.075:0},dt,13)
      if(!close)drive(he,{lx:.15,ly:-.18},dt)
      reach(she,close?0:1,card,{at:[-.38,-.09,0],r:.018})
      reach(close?she:he,close?1:0,card,{at:[.38,-.09,0],r:.018})
    }
    X.after=()=>X.she.face(i===4||i===2&&Math.sin(age*11)>.65,shock||i===2)
  }
  await c.scene(()=>{
    clearStage();c.hide();scene.add(card)
    root=c.ui.game(style+'<div id="strip20" role="button" tabindex="0"></div>','comic').querySelector('#strip20')
    c.ui.clean(()=>{X.pose=X.after=null;card.removeFromParent();photo.dispose();for(const m of [card,print]){m.geometry.dispose();m.material.dispose()}})
    root.onclick=next;root.onkeydown=e=>{if(!e.repeat&&['Enter',' '].includes(e.key))next()}
    next()
  })
  await c.game(finish)
  c.ui.game()
}
