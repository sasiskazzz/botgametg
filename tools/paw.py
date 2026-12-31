# Плюшевая лапа белого медведя для маникюра: assets/paw.webp (лапа) и assets/paw-top.webp (мех поверх корней ногтей).
# Координаты общие с src/lv_nails.js: viewBox 0 -50 320 350. python3 tools/paw.py
import numpy as np, cv2, os
R=np.random.default_rng(7); S=6; W,H=320*S,350*S
TIP=[(60,84,-15),(126,48,-5),(195,49,5),(260,86,16)]
A=os.path.join(os.path.dirname(__file__),'..','assets')
yy,xx=np.mgrid[0:H:2,0:W:2].astype(np.float32); X=xx/S; Y=yy/S-50
def ell(cx,cy,rx,ry,rz,a=0,z0=0):
    a=np.radians(a); dx,dy=X-cx,Y-cy; u=dx*np.cos(a)+dy*np.sin(a); v=-dx*np.sin(a)+dy*np.cos(a)
    q=1-(u/rx)**2-(v/ry)**2; return np.where(q>0,z0+rz*np.sqrt(np.maximum(q,0)),-60)
def smax(a,b,k): h=np.clip(.5+.5*(a-b)/k,0,1); return b+(a-b)*h+k*h*(1-h)
z=ell(160,206,112,92,62); z=smax(z,ell(160,275,88,90,56),18)
for x,y,r in TIP:
    a=np.radians(r); cx,cy=x-22*np.sin(a),y+22*np.cos(a); z=smax(z,ell(cx,cy,37,45,42,r,14),11)
z=np.where(z<0,0,z).astype(np.float32); mask=(z>0).astype(np.float32)
zs=cv2.GaussianBlur(z,(0,0),3); gx=cv2.Sobel(zs,cv2.CV_32F,1,0,ksize=3)/8*(S/2); gy=cv2.Sobel(zs,cv2.CV_32F,0,1,ksize=3)/8*(S/2)
n=np.dstack([-gx,-gy,np.ones_like(gx)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
L=np.array([-.42,-.62,.66]); L/=np.linalg.norm(L); dif=np.clip(n@L,-.3,1)
ao=np.clip((cv2.GaussianBlur(z,(0,0),26)-z)/22,0,1)*.55+np.clip((cv2.GaussianBlur(z,(0,0),9)-z)/7,0,1)*.45
sh=np.clip(.36+.56*dif-.46*ao,0,1.0)
CUF=258
def samp(a,x,y): return a[np.clip(((y+50)*S/2).astype(int),0,a.shape[0]-1),np.clip((x*S/2).astype(int),0,a.shape[1]-1)]
DK,MD,LT=np.array([150,150,182.]),np.array([232,226,226.]),np.array([255,253,248.])
RD,RM,RL=np.array([88,10,28.]),np.array([186,32,48.]),np.array([240,92,92.])
def tint(s,red=False):
    a,b,c=(RD,RM,RL) if red else (DK,MD,LT); s=np.clip(s,0,1)[:,None]; return np.where(s<.6,a+(b-a)*(s/.6),b+(c-b)*((s-.6)/.4))
def fur(N,keep,ln,red=False):
    img=np.zeros((H,W,3),np.uint8); al=np.zeros((H,W),np.uint8)
    x=R.uniform(0,320,N); y=R.uniform(-50,300,N); k=(samp(mask,x,y)>0)&keep(x,y); x,y=x[k],y[k]; m=len(x)
    nx,ny=samp(n[:,:,0],x,y),samp(n[:,:,1],x,y); fx,fy=(x-160)/190,-np.ones(m)*.75
    cl=np.sin(x*.21+np.sin(y*.13)*2)*np.cos(y*.19+np.sin(x*.11)*2) # завитки: ворс лежит прядками
    a=np.arctan2(fy+ny*1.1,fx+nx*1.1)+cl*.5+R.normal(0,.28,m); l=ln*R.uniform(.6,1.25,m)*(.45+.55*np.hypot(nx,ny)+.3)
    s=samp(sh,x,y)+cl*.05+R.normal(0,.055,m); c=tint(s,red); c2=tint(s+.13,red); o=np.argsort(y)
    for i in o:
        p=np.array([x[i],y[i]+50])*S; d=np.array([np.cos(a[i]),np.sin(a[i])])*l[i]*S; b=np.array([-d[1],d[0]])*.10*R.normal()
        pts=[p,p+d*.38+b,p+d*.72+b,p+d]; w=(5,4,2)
        for j in range(3):
            q0,q1=(int(pts[j][0]),int(pts[j][1])),(int(pts[j+1][0]),int(pts[j+1][1])); col=tuple(int(v) for v in (c[i]*(1-j/2)+c2[i]*(j/2))[::-1]); cv2.line(img,q0,q1,col,w[j],cv2.LINE_AA); cv2.line(al,q0,q1,255,w[j],cv2.LINE_AA)
    return img,al
def base(red=None):
    c=tint(sh.ravel()-.04).reshape(*sh.shape,3)[:,:,::-1]; return cv2.resize(c.astype(np.float32),(W,H)),cv2.resize(mask,(W,H))
def over(I,Al,img,al):
    a=(al/255.)[:,:,None]; o=I*(1-a)+img*a; return o,np.maximum(Al,al/255.)
I,Al=base(); i1,a1=fur(150000,lambda x,y:np.ones_like(x,bool),8.5); I,Al=over(I,Al,i1,a1)
# вязаный манжет: резинка из петель
y0=np.arange(H)/S-50; Xf=np.arange(W)/S; XX,YY=np.meshgrid(Xf,y0); mid=CUF+10*np.sin(np.clip((XX-60)/200,0,1)*np.pi); hw=99+.6*np.sin(YY*.84); cm=np.clip((1-np.abs((XX-160)/hw)**14)*8,0,1)*np.clip((YY-mid)*1.2,0,1)
rib=(XX-160)/hw; th=np.arcsin(np.clip(rib,-1,1)); u=th*22; col=np.abs(((u)%1)-.5)*2; v=((YY-mid)/7.5+col*.55)%1
s=.30+.42*np.cos(th*.95+.35)*(.45+.55*np.sin(np.pi*v)**.7)*(.45+.55*np.sin(np.pi*np.clip(col*1.02,0,1))**.6)+.16*np.exp(-((YY-mid-5)/5)**2); C=tint(s.ravel(),True).reshape(H,W,3)[:,:,::-1]
sd=np.clip(1-(mid-YY)/11,0,1)*(YY<mid); I*=(1-.26*sd**2)[:,:,None]; I=I*(1-cm[:,:,None])+C*cm[:,:,None]; Al=np.maximum(Al*(YY<mid+6),cm)
# мех над корнем ногтя
def root(x,y):
    k=np.zeros_like(x,bool)
    for tx,ty,r in TIP:
        a=np.radians(r); dx,dy=x-tx,y-ty; u=dx*np.cos(a)+dy*np.sin(a); v=-dx*np.sin(a)+dy*np.cos(a); k|=(np.abs(u)<27)&(v>31-.012*u*u)&(v<46)
    return k
i2,a2=fur(150000,root,9.5); a2=a2.astype(np.float32)/255
# тень от меха на ноготь
def save(I,al,name,q):
    o=np.dstack([np.clip(I,0,255),al*255]).astype(np.float32); o[:,:,:3]*=al[:,:,None]; o=cv2.resize(o,(960,1050),interpolation=cv2.INTER_AREA); a=np.maximum(o[:,:,3:]/255,1e-3); o[:,:,:3]/=a; cv2.imwrite(os.path.join(A,name),np.clip(o,0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
save(I,Al,'paw.webp',86); save(i2.astype(np.float32),a2,'paw-top.webp',86)
