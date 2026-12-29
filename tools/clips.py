# Готовые звуки: сирена с диктором, ругань таксиста, толпа
import sys,subprocess,os; sys.path.insert(0,'/tmp'); import numpy as np,soundfile as sf
from say import say
O='/home/claude/botgametg/assets/v/x-'; R=24000; rng=np.random.default_rng(3)
def res(a,r,k=1.0):
    n=int(len(a)*R/(r*k)); return np.interp(np.arange(n)*(r*k)/R,np.arange(len(a)),a)
def bp(a,lo,hi):
    F=np.fft.rfft(a);f=np.fft.rfftfreq(len(a),1/R);F*=1/(1+(lo/np.maximum(f,1))**4)*1/(1+(f/hi)**4);return np.fft.irfft(F,len(a))
def rev(a,t=1.6,w=.35):
    n=int(R*t);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/R*4.2/t);ir/=np.sqrt((ir**2).sum());m=len(a)+n;return np.concatenate([a,np.zeros(n)])*(1-w*.3)+np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(ir,m),m)*w
def siren(T,rise=2.6,fall=3.0,hold=2.0,lo=130,hi=430): # механическая: ротор раскручивается и сбрасывает обороты
    n=int(T*R);t=np.arange(n)/R;f=np.zeros(n);c=rise+hold+fall
    p=t%c;f=np.where(p<rise,lo+(hi-lo)*(1-np.exp(-p*1.7)),np.where(p<rise+hold,hi*(1-.0*p),hi-(hi-lo)*(1-np.exp(-(p-rise-hold)*.9))));f[p<rise+hold]=np.minimum(f[p<rise+hold],hi)
    k=np.ones(400)/400;f=np.convolve(np.pad(f,(200,199),'edge'),k,'valid')[:n];ph=2*np.pi*np.cumsum(f)/R;s=sum(np.sin(ph*h)/h**.85 for h in(1,2,3,4,5,6,8))+.6*sum(np.sin(ph*1.2*h)/h for h in(1,2,3,4))
    s=np.tanh(s*.7);return bp(s,180,2600)*(.55+.45*np.clip((f-lo)/(hi-lo),0,1))
def save(n,a,q='56k'):
    a=a/abs(a).max()*.93; sf.write('/tmp/c.wav',a,R); subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/c.wav','-ac','1','-b:a',q,O+n+'.mp3'],check=True); print(n,round(len(a)/R,2),os.path.getsize(O+n+'.mp3')//1024)
def radio(t,sp=.8,k=.9):
    a,r=say('ru_RU-ruslan-medium',t,sp,.75,.95); a=res(a/abs(a).max(),r,k); a=bp(a,320,2900); return np.tanh(a/abs(a).max()*2.1)
if __name__=='__main__':
    P=lambda s:np.zeros(int(R*s)); c=np.concatenate
    v=c([P(2.7),radio('Граждане!'),P(.55),radio('Воздушная тревога!'),P(.5),radio('Беспилотная опасность!'),P(.7),radio('Воздушная тревога!'),P(.6)])
    s=siren(len(v)/R+.01)[:len(v)]; g=np.ones(len(v));e=abs(v)>.02;g=np.convolve(np.where(e,.24,1.),np.ones(6000)/6000,'same'); save('alarm',rev(v*.95+s*g*.75,1.8,.4))
    save('siren',siren(7.6*2)[:int(R*15.2)],'40k')
    save('allclear',rev(c([P(.2),radio('Граждане!'),P(.4),radio('Отбой воздушной тревоги!')]),1.6,.38))
    # таксист злится: английский вперемешку с неразборчивым
    M=['Ay ay ay! What the hell!','Oh my God! Are you crazy, my friend?','Damn it! Damn damn damn!','Bloody hell! No no no!','Aroi mak kap wadee kapoon bullshit!','Holy moly! You kill me!','Nuk tuk mai dai! Crap!','What the heck, my friend!','Shabala bala kong! God damn!','Jesus! Look at the road!']
    for i,t in enumerate(M):
        a,r=say('en_US-joe-medium',t,1.25,.95,1.1); a=res(a/abs(a).max(),r,1.17); a=np.tanh(bp(a,140,7000)*2.4); save(f'mad{i}',a,'48k')
    for i,t in enumerate(['Mm, kap kap, too cheap, too cheap.','Bala bala, crazy tourist, mm.','Aroi mai, no money, no honey.','Shuka laka, my poor bike.']):
        a,r=say('en_US-joe-medium',t,1.15,.8,1.); a=res(a/abs(a).max(),r,1.1); save(f'grum{i}',np.tanh(bp(a,120,5200)*1.7),'40k')
