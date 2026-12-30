import {X,time,cl,confetti} from './core.js'
import * as snd from './sound.js'

export const step=60/94
const panel=`<style>
#pulse20{position:absolute;inset:0;touch-action:none;user-select:none;color:white;text-align:center}
#pulse20 section{position:absolute;bottom:calc(12px + var(--bot));left:4%;right:4%;height:min(29vh,214px);background:linear-gradient(155deg,#180e3de8,#16092efc);border:1px solid #debfff70;border-radius:26px;box-shadow:0 6px 21px #23063166;display:flex;flex-direction:column;justify-content:space-evenly;align-items:center}
#pulse20 small{font-size:12px;letter-spacing:1.6px;color:#ffdd97;font-weight:800}
#pulse20 strong{font:400 clamp(17px,2.7vh,24px)/1.1 var(--ti)}
#pulse20 em{font-size:clamp(12px,1.8vh,16px);font-weight:600;font-style:normal;color:#e5cfff}
#pulse20 .lamp{width:min(9vh,70px);aspect-ratio:1;border-radius:50%;border:3px solid #ffe4a4;background:#7657bf;position:relative;display:grid;place-items:center}
#pulse20 .lamp i{position:absolute;inset:-3px;border-radius:50%;border:3px solid #fcb5ff;box-shadow:0 0 12px #fa81ff}
#pulse20 .line{height:42px;width:78%;position:relative;background:#574478;border-radius:22px;border:1px solid #ffffff50}
#pulse20 .line b{position:absolute;inset:-6px 38%;background:#76fcce59;border:2px solid #9bffde;border-radius:15px}
#pulse20 .line i{position:absolute;top:50%;transform:translate(-50%,-50%);border-radius:50%;background:#fffad7;box-shadow:0 0 17px 5px #ffd568;color:#341446;width:38px;height:38px;font:bold 29px/36px sans-serif}
#pulse20 [hidden]{display:none!important}
</style><div id="pulse20"><section><small></small><strong></strong>
<div class="lamp"><i></i><svg width="48%" viewBox="0 0 40 60" fill="#fff6da"><circle cx="20" cy="18" r="16"/><path fill="#482354" d="M13 8l6 5v11l-6 3zM27 8l-6 5v11l6 3z"/><path d="M13 34h14v4H13zM16 39h8v18h-8z"/></svg></div>
<div class="line" hidden><b></b><i></i></div><em></em></section></div>`

export function concertGame(c,buffer,K,state){
  const g=c.ui.game(panel,'rhythm'),find=s=>g.querySelector(s)
  const pad=find('#pulse20'),lamp=find('.lamp'),ring=find('.lamp i'),bar=find('.line'),dot=find('.line i')
  const header=find('small'),title=find('strong'),hint=find('em')
  const audio=snd.playConcert(buffer,step)
  let silent=0,taps=0,wins=0,last=-1,first=Infinity,end=Infinity,done=false
  let message='',until=0,start=null,stripe,previous=-1,solved=-1
  const clock=()=>((audio?audio.clock():silent)+.04)/step
  const feedback=(text,t)=>{message=text;until=t+.95}
  const nearest=t=>Math.max(4,Math.round(t/2)*2)
  const wave=t=>{
    const i=Math.max(0,Math.round((t-first)/6))
    return {i,dir:[1,-1,1,1,-1,-1][i%6],delta:t-first-6*i}
  }
  function tap(t){
    const target=nearest(t)
    if(last===target)return
    if(Math.abs(t-target)>.38){feedback(t<target?'Чуть раньше удара':'Чуть позже удара',t);return}
    if(!taps)first=Math.max(18,target+6)
    last=target;taps++;state.hit(0);c.ui.buzz('medium')
    K.wave(.5,.51);feedback(taps===1?'Зажглись!':'В такт!',t)
  }
  function swipe(t,dir){
    const w=wave(t)
    if(w.i===solved)return
    if(w.dir!==dir){feedback('В другую сторону!',t);return}
    if(Math.abs(w.delta)>.55){feedback(w.delta<0?'Рано! Жди центр':'Поздно! Лови следующую',t);return}
    solved=w.i;wins++;state.hit(dir);c.ui.buzz('success')
    K.U.hu.value+=.45;K.wave(.5,.53);feedback('Вместе со стадионом!',t)
    if(wins===3)end=Math.max(65,t+2)
  }
  pad.onpointerdown=e=>{
    if(done||!e.isPrimary)return
    snd.unlock()
    const t=clock()
    if(t<first-3){tap(t);return}
    start=[e.clientX,e.clientY,e.pointerId]
    if(pad.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)pad.setPointerCapture?.(e.pointerId)
  }
  function move(e){
    if(!start||start[2]!==e.pointerId||done)return
    const dx=e.clientX-start[0],dy=e.clientY-start[1]
    if(Math.abs(dx)<Math.min(54,X.W*.12)||Math.abs(dx)<Math.abs(dy))return
    start=null;swipe(clock(),Math.sign(dx))
  }
  pad.onpointermove=move;pad.onpointerup=e=>{move(e);start=null};pad.onpointercancel=()=>start=null
  c.ui.clean(()=>{audio?.stop();start=null})
  const write=(e,s)=>{if(e.textContent!==s)e.textContent=s}
  return c.game(new Promise(resolve=>{
    X.game={frame(dt){
      if(done)return
      silent+=dt
      const t=clock(),waves=t>=first-3
      state.sync(t,waves)
      if(t>=end){
        done=true;audio?.stop(.48);confetti();snd.cheer()
        resolve(Math.min(6,taps)+Math.min(wins,8)*2);return
      }
      lamp.hidden=waves;bar.hidden=!waves
      if(!waves){
        const d=nearest(t)-t,ok=Math.abs(d)<=.38
        write(header,taps?'01   /   СВЕТ  ✦  '+taps:'01   /   ЗАЖГИ ФОНАРИКИ')
        write(title,taps?'Поддерживай ритм':'Нажми, когда кольца совпадут')
        ring.style.transform='scale('+(1+.64*cl(d))+')'
        ring.style.opacity=d<-.38?'0':'1'
        lamp.style.background=ok?'#ffb44d':'#7657bf'
        write(hint,t<until?message:ok?'Жми!':taps?'Ещё ярче!':'Следи за розовым кольцом')
      }else{
        const {i,dir,delta}=wave(t)
        if(i!==previous){
          previous=i
          stripe=K.wave(0,0,dir>0?1:2)
        }
        // Keep the stadium wave and pointer on the very same audio timeline.
        const x=cl(.5+dir*delta/4.6)
        const span=Math.min(1,X.W/X.H/.75)
        const dist=.5+delta/4.6*span
        if(stripe)stripe.z=time.value-dist/.75
        dot.style.left=(100*x)+'%';dot.textContent=dir>0?'→':'←'
        write(header,'02   /   ВОЛНА   '+Math.min(wins,3)+' из 3'+(wins>3?'   +'+(wins-3):''))
        write(title,dir>0?'Свайп вправо  →':'←  Свайп влево')
        write(hint,t<until?message:i===solved?'Поймали!':Math.abs(delta)<=.55?'Сейчас!':delta>.55?'Жди следующую волну':'Смахни, когда стрелка в центре')
      }
    }}
    X.go=true
  }))
}

