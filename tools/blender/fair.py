# Ярмарочная сцена для «Колеса удачи»: assets/bg-fair.webp. Камера та же, что в игре (view 'set' в src/core.js), поэтому пол и герои сходятся
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from kit import *; import random
random.seed(4)
s=reset(1215,1620,72,alpha=False); s.cycles.max_bounces=5
W3=lambda x,y,z:(x,-z,y) # координаты игры -> Blender
def g3(x,y,z): return W3(3.1+x,-.13+y,-8.4+z) # от середины сцены, как в c.view
c=bpy.data.cameras.new('c'); c.sensor_fit='VERTICAL'; c.angle_y=math.radians(36); o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=W3(2.6,2.35,1.3); d=Vector(W3(3.05,1,-8.4))-o.location; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler(); s.camera=o; c.shift_y=-.062 # кадр сразу опущен, как в игре (shift в lv_wheel.js), иначе снизу не хватает пола
c.clip_start=.05; c.clip_end=200
G=mat('gold','#f0b64a',.25,1); RED=mat('red','#9c0f26',.45,0,.12); CR=mat('cream','#f2dfbd',.6)
world_bands([(0,'#1a1030'),(.5,'#e8865a'),(.56,'#c65a86'),(.7,'#5a3a8c'),(1,'#141a4a')],.55)
# пол: настил причала, доски уходят к морю
wood=[mat('w%d'%i,h,.55,0,.12) for i,h in enumerate(['#7a4a36','#87533b','#6d412f','#935d42','#7f4c3c'])]
for i in range(34):
    x=-5.2+i*.31; prim('cube',wood[random.randrange(5)],None,g3(x,-.05,3),scale=(.146,7.0,.05),bevel=.014,size=2)
    for z in(-1.2,.9,3.0,5.1): prim('uv_sphere',G,None,g3(x+.08*(-1)**i,.002,z+.2*(i%2)),scale=.013,segments=10,ring_count=6)
# занавес: тёмно-синий бархат со складками, внизу золотая кайма
def curtain(x0,x1,z,y0,y1,m,amp=.13,per=.42,gather=None,nx=220,ny=30):
    v=[];f=[]
    for j in range(ny+1):
        t=j/ny
        for i in range(nx+1):
            u=i/nx; x=x0+(x1-x0)*u
            if gather: gx,gy,gw=gather; k=math.exp(-((t-gy)/.33)**2); x=x*(1-k*gw)+gx*k*gw
            v.append(g3(x,y0+(y1-y0)*t,z+amp*(math.sin(u*(x1-x0)/per*2*pi)+.35*math.sin(u*(x1-x0)/per*4.7+1.3))*(1-.25*t)))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; f.append((a,a+1,a+nx+2,a+nx+1))
    me=bpy.data.meshes.new('cu'); me.from_pydata(v,[],f); me.update(); return obj(me,m)
NAVY=mat('navy','#16236a',.8,0,0,0,.18); VEL=mat('vel','#a50f2a',.75,0,0,0,.2)
curtain(-3.2,3.2,-1.75,0,4.3,NAVY,.1,.5)
# звёзды на занавесе
st=mat('st','#ffd98a',.4,.6,0,.5)
for x,y,r in[(-1.35,2.35,.09),(-1.1,3.2,.07),(1.38,2.3,.09),(1.1,3.25,.08),(-1.45,1.65,.07),(1.5,1.55,.07),(-1.3,1.0,.06),(1.35,.95,.055),(-.75,2.9,.05),(.8,2.85,.055),(.0,3.45,.06)]:
    poly([(r*(1 if j%2==0 else .42)*math.cos(pi/2+j*pi/5),r*(1 if j%2==0 else .42)*math.sin(pi/2+j*pi/5)) for j in range(10)],.03,st,None,g3(x,y,-1.55),(pi/2,0,0),bevel=.008)
# боковые красные шторы, подвязаны золотым шнуром
for sd in(-1,1):
    curtain(sd*1.42,sd*3.5,-1.25,0,4.4,VEL,.1,.3,(sd*2.5,.42,.62))
    prim('torus',G,None,g3(sd*2.42,1.86,-1.22),(0,.25*sd,0),major_radius=.24,minor_radius=.035)
# навес: красно-белые фестоны сверху
n=13; AR=mat('ar','#7a0a1c',.6); AC=mat('ac','#dcc8a4',.7)
for i in range(n):
    x=-3.0+i*.5; m=AR if i%2 else AC; pts=[(-.25,.62),(-.25,0)]+[(-.25+.25*(1-math.cos(a)),-.2*math.sin(a)) for a in[pi*k/14 for k in range(1,14)]]+[(.25,0),(.25,.62)]
    poly(pts[::-1],.03,m,None,g3(x,3.55,-.9),(pi/2-.12,0,0),bevel=.006)
    tube([(-.25+.25*(1-math.cos(pi*k/20)),-.2*math.sin(pi*k/20),0) for k in range(21)],.014,G,None,g3(x,3.55,-.88),(pi/2-.12,0,0))
# гирлянды
lamps=[mat('l%d'%i,h,.3,0,0,9) for i,h in enumerate(['#ffc46a','#ff8a5a','#ffd98a','#ffb04a'])]; wire=mat('wire','#1a1420',.7)
def garland(x0,y0,z0,x1,y1,z1,sag,n,r=.042):
    P=[]
    for k in range(n*3+1): t=k/(n*3); P.append((x0+(x1-x0)*t,y0+(y1-y0)*t-sag*4*t*(1-t),z0+(z1-z0)*t))
    tube([g3(*p) for p in P],.009,wire)
    for k in range(1,n*3,3): x,y,z=P[k]; prim('uv_sphere',lamps[(k//3)%4],None,g3(x,y-.07,z),scale=(r,r,r*1.25),segments=16,ring_count=12); prim('cylinder',wire,None,g3(x,y-.015,z),radius=.018,depth=.05,vertices=10)
garland(-3.4,3.5,-.6,3.4,3.55,-.6,.55,20); garland(-3.2,2.2,.6,-1.5,3.7,-.7,.35,7); garland(3.2,2.2,.6,1.5,3.7,-.7,.35,7)
# помост: круглый, с лампочками по кругу
lathe([(0,.18),(1.42,.18),(1.46,.165),(1.46,.02),(1.42,0)][::-1],RED,None,g3(0,0,-.35),n=120); prim('torus',G,None,g3(0,.17,-.35),major_radius=1.45,minor_radius=.028,major_segments=140); prim('torus',G,None,g3(0,.015,-.35),major_radius=1.47,minor_radius=.028,major_segments=140)
bul=mat('bul','#ffdf9a',.3,0,0,7)
for i in range(40): a=i/40*2*pi; prim('uv_sphere',bul,None,g3(1.475*math.cos(a),.092,-.35+1.475*math.sin(a)),scale=.032,segments=14,ring_count=10)
carpet=mat('carpet','#8a0f28',.9,0,0,0,.1); lathe([(0,.184),(1.2,.184),(1.21,.18)][::-1],carpet,None,g3(0,0,-.35),n=100); prim('torus',G,None,g3(0,.184,-.35),major_radius=1.2,minor_radius=.012,major_segments=120)
# ящики с морковкой, подарки, шарики по бокам
OR=mat('or','#ff7a12',.45,0,.3); GR=mat('gr','#3f9a34',.6); CW=mat('cw','#c08a52',.65); CW2=mat('cw2','#a87242',.65)
def crate(x,z,ry,n=18,sc=1):
    e=empty(None,g3(x,0,z),(0,0,ry),sc)
    for k in range(3):
        for sy in(-1,1): prim('cube',CW if k%2 else CW2,e,(0,sy*.24,.09+k*.15),scale=(.36,.018,.062),bevel=.008,size=2); prim('cube',CW2 if k%2 else CW,e,(sy*.35,0,.09+k*.15),scale=(.018,.24,.062),bevel=.008,size=2)
    for a in(-1,1):
        for b in(-1,1): prim('cube',CW2,e,(a*.33,b*.225,.23),scale=(.028,.028,.23),bevel=.006,size=2)
    prim('cube',CW2,e,(0,0,.2),scale=(.33,.22,.16),size=2)
    for k in range(n): carrot(e,OR,GR,.34,.062,(random.uniform(-.24,.24),random.uniform(-.15,.15),.42+random.uniform(0,.17)),(random.uniform(-2.2,-.9),random.uniform(-.5,.5),random.uniform(0,6.28)),top=.8)
crate(-1.85,-.75,.3); crate(1.9,-.75,-.25); crate(-2.0,.35,-.2,14,.8); crate(2.1,.45,.35,14,.8)
def gift(x,z,ry,w,h,c1,c2):
    e=empty(None,g3(x,0,z),(0,0,ry)); m=mat('g'+c1,c1,.4,0,.4); b=mat('b'+c2,c2,.35,0,.5); prim('cube',m,e,(0,0,h/2),scale=(w,w,h/2),bevel=.02,size=2); prim('cube',b,e,(0,0,h/2),scale=(w*1.015,w*.2,h/2*1.01),size=2); prim('cube',b,e,(0,0,h/2),scale=(w*.2,w*1.015,h/2*1.01),size=2)
    for sd in(-1,1): prim('torus',b,e,(sd*w*.42,0,h+.07),(pi/2,sd*.5,0),scale=(1,.75,1.6),major_radius=w*.36,minor_radius=w*.1)
gift(-2.75,.35,.3,.22,.4,'#157a72','#ffd36a'); gift(2.8,.3,-.4,.24,.46,'#7a48d6','#ffd36a'); gift(-2.6,1.25,-.3,.17,.26,'#ea4f8d','#fff3dc'); gift(2.72,1.45,.2,.18,.28,'#f2a51e','#a5122a')
for x,y,z,h in[(-1.82,2.5,-.7,'#e23a50'),(-1.5,2.95,-.85,'#f2b23c'),(-2.12,2.95,-.8,'#2aa39a'),(1.86,2.6,-.7,'#ea6aa0'),(1.55,3.0,-.85,'#6f7cf0'),(2.16,3.0,-.8,'#f2b23c')]:
    m=mat('ba'+h+str(x),h,.12,0,1); prim('uv_sphere',m,None,g3(x,y,z),scale=(.2,.2,.24),segments=40,ring_count=28); tube([g3(x,y-.24,z),g3(x+(.0 if x<0 else -.0),y-.9,z+.1),g3((-1.95 if x<0 else 2.0),.9,-.45)],.005,CR)
# свет: тёплый прожектор на барабан, розовый закат сбоку, холодный сверху
area(g3(-1.8,4.6,4.2),g3(0,1.2,-.6),1.4,330,'#ffe2b8'); area(g3(2.6,3.8,4.8),g3(0,.6,0),2.4,130,'#ffb0a0'); area(g3(0,4.2,-.4),g3(0,1.4,-1.7),1.6,60,'#8fa0ff'); area(g3(0,5.2,6.5),g3(0,0,2),4,120,'#ffd9b0')
for x in(-1.0,0,1.0): point(g3(x,.35,1.3),6,'#ffb45a',.2)
render('fair'); Q==1 and webp('fair','bg-fair.webp',(1215,1620),88,1.12)
