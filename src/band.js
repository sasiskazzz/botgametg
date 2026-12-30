// Two tiers on the stadium backdrop. The limbs, mouths and microphones
// follow the level clock, including when a slow device skips a frame.
import {T} from './core.js'
export function band(b){
  const canvas=document.createElement('canvas')
  canvas.width=880; canvas.height=448
  const c=canvas.getContext('2d'), texture=new T.CanvasTexture(canvas)
  texture.generateMipmaps=false; texture.minFilter=T.LinearFilter
  const {a,sh}=b.material.uniforms
  const mesh=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    depthTest:false,depthWrite:false,toneMapped:false,uniforms:{a,sh,img:{value:texture}},
    vertexShader:`varying vec2 v;uniform float a;uniform vec2 sh;
      void main(){v=uv;float w=min(.44,a*.94);
        gl_Position=vec4((position.x*w-.75*sh.x)*2./a,2.*(.10+v.y*w*448./880.-sh.y),.998,1.);}`,
    fragmentShader:`varying vec2 v;uniform sampler2D img;void main(){
      vec4 p=texture2D(img,v);if(p.a<.45)discard;gl_FragColor=vec4(p.rgb,1.);}`
  }))
  mesh.renderOrder=-8;mesh.frustumCulled=false;b.add(mesh)
  const ink='#20152c',white='#fffcf6',pink='#ff7fc4'
  const colors=[white,'#aca6ab','#a7dcef','#ff5da8','#ce9350','#b18bea','#604fea','#ffde48']
  function oval(x,y,w,h,col,r=0){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fill()
  }
  function plush(x,y,w,h,col,r=0){
    const g=c.createRadialGradient(x-w*.23,y-h*.4,1,x,y,Math.max(w,h)*1.12)
    g.addColorStop(0,col);g.addColorStop(.64,col);g.addColorStop(1,'#67476f')
    oval(x,y,w,h,g,r)
  }
  function line(x,y,u,v,size=7,col=ink){
    c.strokeStyle=col;c.lineWidth=size;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function shape(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
  function head(i,s,open){
    c.save();c.translate(0,-110);c.rotate(.095*s)
    if(i===0){
      for(let j=0;j<12;j++)oval(50*Math.cos(j*.524),42*Math.sin(j*.524),23,21,white)
      plush(0,0,59,54,'#fff5ed');line(-28,-20,-16,-30);line(28,-20,16,-30)
    }
    if(i===1){
      plush(0,-55,16,24,'#ccc6c7');plush(0,0,74,60,colors[i])
      c.save();c.beginPath();c.rect(0,-65,80,130);c.clip();plush(0,0,74,60,'#ebe5df');c.restore()
      line(-39,-19,-18,2,9);line(-39,2,-18,-19,9);oval(30,-8,11,16,ink);oval(30,-8,5,10,white)
      line(-24,17,24,17);c.restore();return
    }
    if(i===2){
      for(const d of [-1,1]){plush(58*d,-44,34,32,colors[i]);oval(58*d,-44,23,21,'#7db8d8');line(45*d,-1,22*d,-6)}
      plush(0,0,70,62,colors[i]);for(const d of [-1,1])line(45*d,0,23*d,-5)
      oval(0,0,16,20,'#723397')
    }
    if(i===3){
      for(const d of [-1,1]){plush(23*d,-57,19,45,colors[i],.1*d);oval(23*d,-66,10,28,'#ffc4df',.1*d)}
      plush(0,3,72,57,colors[i]);line(-38,-26,-13,-13,11);line(15,-16,34,-16)
    }
    if(i===4){
      plush(0,27,84,76,colors[i]);line(-37,-6,-19,9,10);line(19,5,37,5)
      oval(-29,27,7,7,ink);oval(29,27,7,7,ink)
      oval(0,53,45,10+open*10,ink);oval(0,55,37,6+open*8,'#ff912a');line(-10,49,10,49,8,white);c.restore();return
    }
    if(i===5){
      for(let j=0;j<6;j++)oval(58+9*Math.sin(j*.65),-47+j*18,16,18,'#3837a5')
      plush(0,0,79,56,'#b3e4fc');oval(-65,8,18,30,pink,-.22)
      oval(25,-8,21,23,ink);oval(25,-8,17,19,white);oval(25,-8,12,13,ink);plush(49,-49,19,18,'#b2d8fa')
      oval(-44,28,10,3+open*6,ink);c.restore();return
    }
    if(i===6){
      shape('M0 64 C-28 44 -91 15 -91 -30 C-88 -99 -20 -53 0 -49 C26 -50 72 -108 90 -40 Q104 7 0 64','#ff324d')
      for(const d of [-1,1])line(11*d,-20,29*d,-20)
    }
    if(i===7){
      for(const d of [-1,1])oval(d*71,-1,18,63,ink,d*-.38)
      plush(0,0,76,61,colors[i]);oval(0,0,53,46,white)
    }
    if(i!==2)for(const d of [-1,1])oval(19*d,-3,7,7,ink)
    if(i===6)oval(0,20,20,12,'#ffdb3b')
    else if(i!==2)oval(0,9,10,7,ink)
    if(i===0||i===3){
      c.strokeStyle=ink;c.lineWidth=5;c.stroke(new Path2D('M-16 21 Q-8 32 0 15 Q8 32 16 21'))
    }
    oval(0,22,i===2?15:11,3+open*7,ink)
    if(open>.45||i===7)oval(0,26,6,5,pink)
    c.restore()
  }
  function singer(i,x,y,beat,power,lead){
    const s=Math.sin(beat*Math.PI+i*.37), hop=Math.max(0,Math.sin(beat*2*Math.PI-i*.24))*power
    const col=colors[i],paw=i===4?'#a74d31':i===0?'#683b28':i===7||i===3?white:col
    oval(x,y,66,9,'#30115499')
    c.save();c.translate(x+s*9,y-hop*20);c.rotate(.06*s)
    for(const d of [-1,1]){
      plush(d*22,-14-(d*s>0?10*Math.abs(s):0),18,18,i===0?paw:col)
      const up=(d*s*.5+.5)*power
      line(d*28,-58,d*62,-42-66*up,22,col);oval(d*62,-42-66*up,12,12,paw)
    }
    plush(0,-50,42,44,col)
    if(i===0)shape('M-40 -69 L40 -69 L5 -37Z','#f33')
    if(i===2)oval(0,-47,24,24,white)
    if(i===6)for(const x of [-24,0,24])oval(x,-38+(x?8:0),6,6,'#eeff58')
    head(i,s,.5+.5*Math.sin(beat*Math.PI*4+i))
    if(lead){
      const mx=i===5?-48:12,my=i===4?-55:-83+s*4
      line(32,-52,mx,my,13,ink);line(30,-53,mx,my,4,'#e1c4fa')
      oval(mx,my,12,12,ink);oval(mx-2,my-3,8,7,'#ad9acd')
      line(34,-42,29,-59,20,col);oval(29,-59,11,11,paw)
    }
    c.restore()
  }
  let last=-1
  return {draw(beat,mode,now){
    if(now>=last&&now-last<1/30)return
    last=now;c.clearRect(0,0,880,448)
    const power=mode==='talk'?.32:mode==='chorus'?1.25:1
    for(let row=0;row<2;row++){
      const y=row?421:225
      c.fillStyle='#331254';c.fillRect(0,y-6,880,28)
      c.fillStyle='#c386fd';c.fillRect(0,y-9,880,8)
      for(let j=0;j<44;j++)oval(j*20+10,y+10,6,4,(j+Math.floor(beat))%3?pink:white)
      for(let k=0;k<4;k++){
        const i=k+4*row
        singer(i,122+k*210+(row?-7:7),y-6,beat,power,mode==='chorus'||(i+Math.floor(beat/4))%2===0)
      }
    }
    texture.needsUpdate=true
  },dispose(){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();texture.dispose()}}
}
