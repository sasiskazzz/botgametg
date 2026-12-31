# Общее для рендеров: python3.11 с пакетом bpy (pip install bpy numpy pillow fonttools brotli)
import bpy, math, os, sys
from mathutils import Vector, Euler, Matrix
from fontTools.ttLib import TTFont
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..')); A=os.path.join(ROOT,'assets'); TMP=os.environ.get('TMPR','/tmp/wh'); os.makedirs(TMP,exist_ok=True)
Q=float(os.environ.get('Q','1')) # Q=.4 — быстрый черновик
pi=math.pi
def srgb(h,a=1):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return tuple(v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4 for v in c)+(a,)
_F={}
def reset(w,h,spp=96,alpha=True):
    _F.clear(); bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=max(12,int(spp*Q)); s.cycles.use_denoising=True; s.cycles.max_bounces=6; s.render.resolution_x=int(w*Q); s.render.resolution_y=int(h*Q); s.render.film_transparent=alpha; s.view_settings.view_transform='Standard'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; s.cycles.use_adaptive_sampling=True; s.world=bpy.data.worlds.new('w'); s.world.use_nodes=True; return s
def mat(name,color,rough=.45,metal=0,coat=0,emit=0,sheen=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; c=srgb(color) if isinstance(color,str) else color
    b.inputs['Base Color'].default_value=c; b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.12
    if emit: b.inputs['Emission Color'].default_value=c; b.inputs['Emission Strength'].default_value=emit
    if sheen: b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.5
    return m
def obj(me,m=None,parent=None,loc=(0,0,0),rot=(0,0,0),name='o',smooth=True):
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if m: me.materials.append(m)
    if smooth and hasattr(me,'polygons'):
        for p in me.polygons: p.use_smooth=True
    if parent: o.parent=parent
    return o
def empty(parent=None,loc=(0,0,0),rot=(0,0,0),scale=1):
    o=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=(scale,)*3
    if parent: o.parent=parent
    return o
def prim(fn,m,parent=None,loc=(0,0,0),rot=(0,0,0),scale=None,smooth=True,bevel=0,**k):
    getattr(bpy.ops.mesh,'primitive_'+fn+'_add')(**k); o=bpy.context.object; o.location=loc; o.rotation_euler=rot
    if scale is not None: o.scale=scale if hasattr(scale,'__len__') else (scale,)*3
    if m: o.data.materials.append(m)
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
    if bevel:
        if scale is not None: bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=4; b.limit_method='ANGLE'
    if parent: o.parent=parent
    return o
def lathe(pts,m,parent=None,loc=(0,0,0),rot=(0,0,0),n=64):
    v=[];f=[]
    for r,z in pts:
        for i in range(n): a=i/n*2*pi; v.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(pts)-1):
        for i in range(n): k=(i+1)%n; f.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.update(); return obj(me,m,parent,loc,rot)
def poly(pts,h,m,parent=None,loc=(0,0,0),rot=(0,0,0),bevel=.01):
    me=bpy.data.meshes.new('p'); n=len(pts); v=[(x,y,0) for x,y in pts]+[(x,y,h) for x,y in pts]; f=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]; me.from_pydata(v,[],f); me.update(); o=obj(me,m,parent,loc,rot,smooth=False)
    if bevel: b=o.modifiers.new('b','BEVEL'); b.width=bevel; b.segments=4; b.limit_method='ANGLE'; b.angle_limit=.6
    return o
def tube(pts,r,m,parent=None,loc=(0,0,0),rot=(0,0,0),closed=False,taper=None):
    cu=bpy.data.curves.new('c','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=6; s=cu.splines.new('POLY' if len(pts)>12 else 'NURBS'); s.points.add(len(pts)-1); s.use_cyclic_u=closed
    if s.type=='NURBS': s.use_endpoint_u=True; s.order_u=min(4,len(pts))
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=taper(i/(len(pts)-1)) if taper else 1
    cu.use_fill_caps=True; o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; cu.materials.append(m)
    if parent: o.parent=parent
    return o
def font(kind,part):
    k={'t':'yeseva-one-%s-400-normal','b':'onest-%s-700-normal'}[kind]%part
    if k not in _F:
        f=TTFont(os.path.join(A,k+'.woff2')); f.flavor=None; p=os.path.join(TMP,k+'.ttf'); f.save(p); _F[k]=(bpy.data.fonts.load(p),f,f.getBestCmap(),f['hmtx'],f['head'].unitsPerEm)
    return _F[k]
def pickf(ch,kind):
    for part in('cyrillic','latin'):
        F=font(kind,part)
        if ord(ch) in F[2]: return F
    F=font('b','latin'); return F if ord(ch) in F[2] else None
def adv(ch,kind,size):
    if ch=='₽': return adv('Р',kind,size)*1.15
    F=pickf(ch,kind); return .3*size if ch==' ' or not F else F[3][F[2][ord(ch)]][0]/F[4]*size
def glyph(ch,size,m,parent,loc,rot,kind='b',ext=.012,bev=.004,mo=None):
    if ch=='₽': # знака рубля в шрифте нет: буква Р и поперечная черта
        o=glyph('Р',size,m,parent,loc,rot,kind,ext,bev,mo); q=empty(parent,loc,rot); prim('cube',m,q,(-size*.07,size*.185,0),scale=(size*.27,size*.042,ext+bev*2),size=2); return o
    F=pickf(ch,kind); cu=bpy.data.curves.new('g','FONT'); cu.body=ch; cu.font=F[0]; cu.size=size*1.2; cu.align_x='CENTER'; cu.extrude=ext; cu.bevel_depth=bev; cu.bevel_resolution=2; o=bpy.data.objects.new('g',cu); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.parent=parent; cu.materials.append(m)
    if mo: c2=cu.copy(); c2.materials.clear(); c2.materials.append(mo); c2.offset=size*.055; c2.extrude=ext*.6; c2.bevel_depth=0; q=bpy.data.objects.new('g2',c2); bpy.context.collection.objects.link(q); q.location=(loc[0],loc[1],loc[2]-ext*.7); q.rotation_euler=rot; q.parent=parent
    return o
def arc_text(s,r,size,m,parent,z,kind='b',maxw=None,mo=None,ext=.012):
    # буквы стоят по дуге, верхом наружу; если не влезает в сектор, размер уменьшается сам
    adv2=lambda c:adv(c,kind,size)*1.06; w=sum(adv2(c) for c in s)
    if maxw and w>maxw: size*=maxw/w; w=maxw
    x=-w/2
    for c in s:
        a=adv2(c); mid=x+a/2; x+=a
        if c!=' ': th=pi/2-mid/r; glyph(c,size,m,parent,(r*math.cos(th),r*math.sin(th),z),(0,0,th-pi/2),kind,ext,mo=mo)
def area(loc,to,size,power,color='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.size=size; l.color=srgb(color)[:3]; o=bpy.data.objects.new('a',l); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def point(loc,power,color='#ffcc88',r=.05):
    l=bpy.data.lights.new('p','POINT'); l.energy=power; l.shadow_soft_size=r; l.color=srgb(color)[:3]; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.location=loc; return o
def world_bands(stops,strength=1,axis='Z'):
    # мягкая «студия» для металла: цвет зависит только от высоты, поэтому барабан можно вращать
    nt=bpy.context.scene.world.node_tree; n=nt.nodes; bg=n['Background']; tc=n.new('ShaderNodeTexCoord'); sp=n.new('ShaderNodeSeparateXYZ'); mp=n.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1; r=n.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[axis],mp.inputs[0]); nt.links.new(mp.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=strength
    e=r.color_ramp.elements
    while len(e)>1: e.remove(e[0])
    e[0].position=stops[0][0]; e[0].color=srgb(stops[0][1])
    for p,c in stops[1:]: q=e.new(p); q.color=srgb(c)
def ortho(x,y,scale,loc_z=6):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=scale; o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o); o.location=(x,y,loc_z); bpy.context.scene.camera=o; return o
def render(name):
    p=os.path.join(TMP,name+'.png'); bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True); print('снято',p); return p
def webp(name,out,size=None,q=88,sat=1):
    from PIL import Image
    im=Image.open(os.path.join(TMP,name+'.png'))
    if size: im=im.resize(size,Image.LANCZOS)
    if sat!=1:
        from PIL import ImageEnhance
        al=im.getchannel('A') if im.mode=='RGBA' else None; im=ImageEnhance.Contrast(ImageEnhance.Color(im.convert('RGB')).enhance(sat)).enhance(1.05)
        if al: im.putalpha(al)
    im.save(os.path.join(A,out),quality=q,method=6); print(out,os.path.getsize(os.path.join(A,out))//1024,'КБ')
def carrot(parent,m,g,L=.5,R=.1,loc=(0,0,0),rot=(0,0,0),top=1):
    e=empty(parent,loc,rot); P=[(0,-L*.62),(R*.12,-L*.6),(R*.34,-L*.42),(R*.62,-L*.16),(R*.86,L*.1),(R,L*.28),(R*.93,L*.37),(R*.6,L*.42),(0,L*.425)]
    pts=[]
    for j in range(len(P)-1):
        for k in range(6):
            t=k/6; r=P[j][0]*(1-t)+P[j+1][0]*t; z=P[j][1]*(1-t)+P[j+1][1]*t; pts.append((max(0,r*(1+.03*math.sin(z/L*46))),z))
    pts.append(P[-1]); o=lathe(pts,m,e,n=36)
    for k in range(5): a=k/5*2*pi; tube([(0,0,L*.4),(R*.35*math.cos(a),R*.35*math.sin(a),L*(.4+.16*top)),(R*(.7+.3*(k%2))*math.cos(a),R*(.7+.3*(k%2))*math.sin(a),L*(.4+(.32+.08*(k%3))*top))],R*.2,g,e,taper=lambda t:.6+.9*math.sin(t*pi*.8))
    return e
