# Барабан для «Колеса удачи»: wheel-disc (крутится), wheel-frame (обод и стойка), wheel-tip (язычок)
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from kit import *
P=[('c','#c4243a','1 000 000 ₽',None),('p','#0f7a74','iPhone 18','Pro Max'),('t','#7a48d6','10 концертов','BTS'),('c','#f2a51e','1 000 000 ₽',None),('p','#2a56bd','iPhone 18','Pro Max'),('k','#fff0d0','12 000','морковок'),('t','#ea4f8d','10 концертов','BTS'),('c','#2d9558','1 000 000 ₽',None)]
what=sys.argv[1:] or ['disc','frame','tip']
def gold(): return mat('gold','#f0b64a',.22,1)
STUDIO=[(0,'#2a1408'),(.35,'#7a4218'),(.55,'#ffd9a0'),(.68,'#5a2c12'),(.8,'#fff2d8'),(.9,'#fff8ea'),(.965,'#8a5426'),(1,'#5a3416')]
if 'disc' in what:
    reset(1400,1400,110); world_bands(STUDIO,.66); area((0,0,5),(0,0,0),5,190,'#fff6ea'); ortho(0,0,2.04); G=gold(); W=mat('w','#fffaf0',.35,0,.6); BR=mat('br','#b03a06',.4,0,.2); DK=mat('dk','#2a1230',.5)
    K=len(P); st=2*pi/K
    for i,(ic,col,t1,t2) in enumerate(P):
        e=empty(None,(0,0,0),(0,0,-i*st)); m=mat('s%d'%i,col,.42,0,.18); m.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.12
        # цвет чуть темнее к центру
        nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); vl=nt.nodes.new('ShaderNodeVectorMath'); vl.operation='LENGTH'; r=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Object'],vl.inputs[0]); nt.links.new(vl.outputs['Value'],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color']); c=srgb(col); r.color_ramp.elements[0].position=.1; r.color_ramp.elements[0].color=tuple(v*.42 for v in c[:3])+(1,); r.color_ramp.elements[1].position=.8; r.color_ramp.elements[1].color=c
        n=28; g=.012; arc=[(math.cos(pi/2+st/2-g-(st-2*g)*k/n)*.985,math.sin(pi/2+st/2-g-(st-2*g)*k/n)*.985) for k in range(n+1)]; poly([(0,.05)]+arc,.05,m,e,bevel=.014)
        cream=ic=='k'; tm=BR if cream else W; mo=None if cream else DK; z=.055
        if t2: arc_text(t1,.83,.118,tm,e,z,maxw=.52,mo=mo); arc_text(t2,.715,.112,tm,e,z,maxw=.43,mo=mo)
        else: arc_text(t1,.79,.13,tm,e,z,maxw=.53,mo=mo)
        y=(.42 if ic=='k' else .46) if t2 else .53
        if ic=='c':
            pg=mat('n','#ffd9b8',.6); pt=mat('n2','#f08a5a',.6); bd=mat('bd','#fff3d8',.5); q=empty(e,(0,y,.17),(-.95,0,.0))
            for k,(dx,dy,dz,rz) in enumerate([(-.09,0,0,.12),(.1,.02,0,-.1),(0,.0,.1,.06)]):
                s=empty(q,(dx,dy,dz),(0,0,rz)); prim('cube',pg,s,scale=(.12,.062,.042),bevel=.006,size=2); prim('cube',pt,s,(0,0,.043),scale=(.112,.054,.002),size=2); prim('cube',bd,s,scale=(.032,.0635,.0445),bevel=.004,size=2); glyph('₽',.085,BR,s,(0,-.028,.047),(0,0,0),ext=.002,bev=.001)
                for k2 in range(5): prim('cube',pt,s,(0,-.0625,-.03+.015*k2),scale=(.119,.0012,.0016),size=2)
        if ic=='p':
            ti=mat('ti','#d8cfc4',.28,.75); gl=mat('gl','#0c0f1c',.08,.2,1); le=mat('le','#1b2a4a',.05,.6,1); q=empty(e,(0,y,.12),(-.25,.0,0)); s=empty(q,(-.055,0,0),(0,0,.16)); f=empty(q,(.075,-.005,-.035),(0,0,-.14))
            def rr(w,h,r0,n=8): return [(sx*(w-r0)+r0*math.cos(a0+k/n*pi/2),sy*(h-r0)+r0*math.sin(a0+k/n*pi/2)) for sx,sy,a0 in((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,1.5*pi)) for k in range(n+1)]
            poly(rr(.082,.168,.03),.026,ti,s,bevel=.008); poly(rr(.066,.056,.022),.012,ti,s,(-.008,.1,.026),bevel=.005)
            for lx,ly in((-.034,.127),(-.034,.077),(.018,.102)): prim('cylinder',gl,s,(lx,ly,.043),radius=.0225,depth=.016,vertices=32); prim('uv_sphere',le,s,(lx,ly,.05),scale=(.013,.013,.005),segments=20,ring_count=12)
            poly(rr(.082,.168,.03),.022,ti,f,bevel=.006); sc=mat('sc','#ff7ab0',.12,0,1,emit=.25); poly(rr(.074,.16,.024),.003,sc,f,(0,0,.022),bevel=0); s2=mat('sc2','#ffc46a',.12,0,1,emit=.3); prim('uv_sphere',s2,f,(.012,.03,.0245),scale=(.045,.045,.002),segments=30,ring_count=8); s3=mat('sc3','#7a5cf0',.12,0,1,emit=.25); poly([(-.074,-.13),(-.05,-.05),(-.01,-.085),(.03,-.02),(.074,-.07),(.074,-.13),(.05,-.158),(-.05,-.158)],.002,s3,f,(0,0,.0252),bevel=0)
        if ic=='t':
            q=empty(e,(0,y,.09),(-.2,0,0)); cols=[('#ffd36a','#c4243a'),('#fff4e2','#7a48d6' if col!='#7a48d6' else '#ea4f8d')]
            for k,(c1,c2) in enumerate(cols):
                s=empty(q,((-.035,.03)[k],(.035,-.03)[k],.035*k),(0,0,(.38,-.12)[k])); m1=mat('t%d'%k,c1,.5); m2=mat('u%d'%k,c2,.4); w,h,n=.185,.092,8
                pts=[(w,h),(.09+.018,h)]+[(.09+.018*math.cos(a),h+.018*math.sin(a)) for a in[-j*pi/n for j in range(1,n)]]+[(.09-.018,h),(-w,h),(-w,-h),(.09-.018,-h)]+[(.09-.018*math.cos(a),-h+.018*math.sin(a)) for a in[j*pi/n for j in range(1,n)]]+[(.09+.018,-h),(w,-h)]
                poly(pts,.014,m1,s,bevel=.004)
                for j in range(6): prim('cube',m2,s,(.09,-.06+.024*j,.0148),scale=(.003,.007,.001),size=2)
                star=[(.052*(1 if j%2==0 else .45)*math.cos(pi/2+j*pi/5)-.055,.052*(1 if j%2==0 else .45)*math.sin(pi/2+j*pi/5)) for j in range(10)]; poly(star,.012,m2,s,(0,0,.013),bevel=.003)
                for yy,ww in((.03,.026),(0,.032),(-.03,.02)): prim('cube',m2,s,(.137,yy,.0148),scale=(ww,.006,.001),size=2)
        if ic=='k':
            o=mat('o','#ff7a12',.42,0,.35); g2=mat('g2','#3f9a34',.55)
            for k,(dx,a,dz) in enumerate([(-.085,.36,0),(.085,-.36,0),(0,.0,.07)]): carrot(e,o,g2,.33,.062,(dx,y-.03,.12+dz),(-pi/2,0,a),top=.55)
    for i in range(K):
        a=pi/2-st/2-i*st; prim('cylinder',G,None,(math.cos(a)*.555,math.sin(a)*.555,.05),(pi/2,0,a+pi/2),radius=.013,depth=.86,vertices=20); prim('uv_sphere',G,None,(math.cos(a)*.955,math.sin(a)*.955,.075),scale=(.026,.026,.05),segments=24,ring_count=16)
    prim('torus',G,None,(0,0,.03),major_radius=.99,minor_radius=.018,major_segments=160,minor_segments=16)
    lathe([(.17,.03),(.175,.07),(.16,.095),(.125,.1),(.118,.09),(0,.09)][::-1],G); hub=mat('hub','#b8182e',.2,0,1); prim('uv_sphere',hub,None,(0,0,.09),scale=(.115,.115,.05),segments=48,ring_count=24); poly([(.06*(1 if j%2==0 else .45)*math.cos(pi/2+j*pi/5),.06*(1 if j%2==0 else .45)*math.sin(pi/2+j*pi/5)) for j in range(10)],.02,G,None,(0,0,.132),bevel=.006)
    for i in range(16): a=i/16*2*pi; prim('uv_sphere',G,None,(math.cos(a)*.205,math.sin(a)*.205,.055),scale=.011,segments=16,ring_count=10)
    render('disc'); Q==1 and webp('disc','wheel-disc.webp',(1024,1024),90,1.18)
if 'frame' in what:
    reset(1000,1290,70); world_bands(STUDIO,.7,'Y'); area((-2.5,3,5),(0,0,0),2.5,260,'#fff2e0'); area((3,0,4),(0,0,0),2,60,'#ff9ab0'); ortho(0,-.12,3.36); G=gold(); R=mat('r','#b8142c',.25,0,1); W=mat('w','#fff3dc',.35,0,.7)
    # стойка: две точёные ноги с красной лентой, поперечина и тяжёлое основание
    for s in(-1,1):
        L=1.3; e=empty(None,(s*.36,-.35,-.2),(0,0,0)); ang=s*.27
        n=40; pts=[(.05+.018*math.sin(k/n*pi*6)**2*(1 if 3<k<37 else 0),-L*k/n) for k in range(n+1)]; g=empty(e,(0,0,0),(0,0,ang)); h=empty(g,(0,0,0),(pi/2,0,0)); lathe([(r,-z) for r,z in pts],W,h,n=40)
        hel=[(.071*math.cos(k*.36),.071*math.sin(k*.36),.12+k*.0068) for k in range(150)]; tube(hel,.013,R,h)
        for zz in(.62,L-.02): prim('uv_sphere',G,h,(0,0,zz),scale=(.095,.095,.075),segments=32,ring_count=20)
    prim('cylinder',G,None,(0,-1.27,-.18),(0,pi/2,0),radius=.03,depth=1.16,vertices=24); prim('uv_sphere',R,None,(0,-1.27,-.14),scale=.09,segments=32,ring_count=20); prim('torus',G,None,(0,-1.27,-.12),major_radius=.092,minor_radius=.014)
    prim('cube',R,None,(0,-1.62,-.1),scale=(1.02,.1,.24),bevel=.05,size=2); prim('cube',G,None,(0,-1.525,-.1),scale=(1.05,.018,.26),bevel=.012,size=2); prim('cube',G,None,(0,-1.715,-.1),scale=(1.05,.018,.26),bevel=.012,size=2)
    for i in range(9): prim('uv_sphere',G,None,(-.88+.22*i,-1.62,.145),scale=(.022,.022,.014),segments=20,ring_count=12)
    # обод
    ring=[(1.02,-.08),(1.02,.06),(1.03,.075),(1.15,.075),(1.16,.06),(1.16,-.08)]; lathe(ring,R,n=160); prim('torus',G,None,(0,0,.07),major_radius=1.015,minor_radius=.03,major_segments=180,minor_segments=20); prim('torus',G,None,(0,0,.04),major_radius=1.175,minor_radius=.046,major_segments=180,minor_segments=24)
    bulb=mat('bulb','#ffe9b0',.18,0,1,emit=.55)
    for i in range(24): a=(i+.5)/24*2*pi; x,y=math.cos(a)*1.094,math.sin(a)*1.094; prim('torus',G,None,(x,y,.08),major_radius=.036,minor_radius=.009,major_segments=32,minor_segments=10); prim('uv_sphere',bulb,None,(x,y,.088),scale=(.033,.033,.026),segments=28,ring_count=16)
    # корона наверху
    cr=[(-.3,1.17),(-.36,1.43),(-.2,1.33),(-.115,1.5),(0,1.36),(.115,1.5),(.2,1.33),(.36,1.43),(.3,1.17)]; poly(cr[::-1],.07,G,None,(0,0,.06),bevel=.018); poly([(-.27,1.17),(.27,1.17),(.25,1.255),(-.25,1.255)],.03,R,None,(0,0,.125),bevel=.01)
    for x,y in((-.36,1.44),(-.115,1.51),(.115,1.51),(.36,1.44)): prim('uv_sphere',R if abs(x)>.2 else W,None,(x,y,.1),scale=.038,segments=28,ring_count=18)
    for x in(-.17,0,.17): prim('uv_sphere',W,None,(x,1.212,.16),scale=(.028,.028,.018),segments=24,ring_count=14)
    render('frame')
    # внутри обода пусто: барабан рисуется под этой картинкой, а ножки должны уходить за него
    from PIL import Image,ImageDraw,ImageChops
    p=os.path.join(TMP,'frame.png'); im=Image.open(p).convert('RGBA'); w,h=im.size; u=h/3.36; m=Image.new('L',(w*2,h*2),255); cx,cy,r=w,2*1.56*u,2*.99*u; ImageDraw.Draw(m).ellipse((cx-r,cy-r,cx+r,cy+r),fill=0); im.putalpha(ImageChops.multiply(im.getchannel('A'),m.resize((w,h),Image.LANCZOS))); im.save(p)
    Q==1 and webp('frame','wheel-frame.webp',(800,1032),90,1.1)
if 'tip' in what:
    reset(300,420,110); world_bands(STUDIO,.8,'Y'); area((-2.5,3,5),(0,0,0),2,260,'#fff2e0'); ortho(0,-.12,.5); G=gold(); R=mat('r','#d81e36',.18,0,1)
    n=20; pts=[(.1*math.cos(a),.1*math.sin(a)) for a in[pi*1.06*k/n-.03*pi for k in range(n+1)]]+[(-.045,-.16),(0,-.31),(.045,-.16)]; poly(pts,.05,G,None,bevel=.014); pt2=[(x*.74,y*.8-.008) for x,y in pts]; poly(pt2,.03,R,None,(0,0,.045),bevel=.016); prim('uv_sphere',G,None,(0,.012,.085),scale=(.034,.034,.022),segments=30,ring_count=16)
    render('tip'); Q==1 and webp('tip','wheel-tip.webp',(150,210),92)
