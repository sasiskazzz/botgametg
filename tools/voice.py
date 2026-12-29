# Озвучка: собирает реплики из src, говорит их голосами Piper, поднимает тон и складывает в assets/v
import re,os,sys,json,subprocess,glob
sys.path.insert(0,'/tmp'); import numpy as np, soundfile as sf
R='/home/claude/botgametg/'; O=R+'assets/v/'; os.makedirs(O,exist_ok=True)
D='ru_RU-denis-medium';I='ru_RU-irina-medium';RU='ru_RU-ruslan-medium';DM='ru_RU-dmitri-medium';J='en_US-joe-medium'
# голос, во сколько раз выше, темп
WHO={'she':(I,1.34,1.08),'he':(D,1.27,1.1),'cat':(DM,1.16,1.22),'mum':(I,1.1,1.05),'sis':(I,1.55,1.12),'pal':(I,1.22,1.16),'thai':(RU,1.2,1.12),'stew':(I,1.16,1.1),'ann':(RU,.93,.86),'eng':(J,1.14,1.12),'tuk':(D,1.05,1.25)}
def h(s):
    x=2166136261
    for c in s.encode('utf-16-le')[::2] and [ord(q) for q in s]: x=((x^c)*16777619)&0xffffffff
    d='0123456789abcdefghijklmnopqrstuvwxyz';o=''
    while x: x,r=divmod(x,36);o=d[r]+o
    return o or '0'
S=r"'((?:[^'\\]|\\.)*)'"; W='|'.join(WHO)
un=lambda t:t.replace("\\'","'").replace('\\u00a0','\u00a0').replace('\\n',' ')
def lines(src):
    for m in re.finditer(r"'(%s)',\s*(%s|\[)"%(W,S),src):
        w=m.group(1)
        if m.group(2)=='[':
            i=m.end();b=src[i:]; k=re.match(r"\s*%s(?:\s*,\s*%s)*\s*\]"%(S,S),b)
            if k:
                for q in re.finditer(S,k.group(0)): yield w,un(q.group(1))
        else: yield w,un(m.group(3))
FIX=[(r'₽','рублей'),(r'(\d)\u00a0(\d)',r'\1\2'),(r'А-фрейм','а-фр+ейм'),(r'UnionPay','ЮнионПэй'),(r'Wi-Fi','вай-фай'),(r'TikTok|ТикТок','ТикТок'),(r'\+','')]
def norm(t):
    for a,b in FIX: t=re.sub(a,b,t)
    return t
def main():
    from say import say
    G={}; all_={}
    for f in sorted(glob.glob(R+'src/*.js')):
        n=os.path.basename(f)[:-3]
        if n in('voices','main','days','sound','core'): continue
        src=open(f).read(); src=re.sub(r"^// .*$",'',src,flags=re.M)
        parts=re.split(r"\n async (\w+)\(c\)",src) if n=='story' else [src]
        L=[({'piano':'concert','sky':'alarm','ride':'bike','drinks':'coffee'}.get(n,n),parts[0])] if n!='story' else list(zip(parts[1::2],parts[2::2]))
        for id_,b in L:
            for w,t in (list(lines(b))+([(('tuk' if re.search('[Тт]ук|Найн|лайф',q) else 'cat'),un(q)) for m in re.finditer(r"(?:say\(|hi:|go:)(\[[^\]]*\]|%s)"%S,b) for q in re.findall(S,m.group(1))] if n=='ride' else [])):
                if len(t)<2 or not re.search('[А-Яа-яA-Za-z]',t): continue
                k=h(w+'|'+t); all_[k]=(w,t); G.setdefault(id_,[]); 
                if k not in G[id_]: G[id_].append(k)
    if os.path.exists('/tmp/lp/voice_extra.json'):
        for id_,w,t in json.load(open('/tmp/lp/voice_extra.json')): k=h(w+'|'+t); all_[k]=(w,t); G.setdefault(id_,[]).append(k)
    dur={}; idx=O+'../../tools/voices.json'; old=json.load(open(idx)) if os.path.exists(idx) else {}
    for k,(w,t) in all_.items():
        p=O+k+'.mp3'; sig=[w,t,list(WHO[w])]
        if os.path.exists(p) and k in old and old[k][:3]==sig: dur[k]=old[k][3]; old[k]=old[k]; continue
        v,pt,sp=WHO[w]; ex=t.count('!'); a,r=say(v,norm(t),sp*(1.06 if ex else 1)/pt*1.0 if False else sp*(1.05 if ex else 1),.8 if ex else .7,.95)
        a=a/max(.05,abs(a).max())*.95; sf.write('/tmp/v.wav',a,r)
        f=f"asetrate={int(r*pt)},aresample=24000,atempo={1/pt:.4f}" if pt>=1 else f"asetrate={int(r*pt)},aresample=24000,atempo={1/pt:.4f}"
        f+=",highpass=f=120,acompressor=threshold=-20dB:ratio=3:attack=4:release=90:makeup=2.2,silenceremove=start_periods=1:start_threshold=-46dB,alimiter=limit=.93"
        if w=='ann': f=f.replace(',highpass=f=120',',highpass=f=330,lowpass=f=3000')+",acrusher=bits=9:mix=.25,aecho=.8:.75:190|420:.42|.24"
        subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/v.wav','-af',f,'-ac','1','-ar','24000','-b:a','40k',p],check=True)
        d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout); dur[k]=round(d,2); old[k]=sig+[dur[k]]; print(w,dur[k],t[:70])
    for p in glob.glob(O+'*.mp3'):
        k=os.path.basename(p)[:-4]
        if k not in dur and not k.startswith('x-'): os.remove(p)
    json.dump({k:old[k] for k in dur},open(idx,'w'),ensure_ascii=False,indent=0)
    open(R+'src/voices.js','w').write('// Создаётся сам: какие реплики озвучены и сколько длятся\nexport const DUR='+json.dumps(dur,separators=(',',':'))+',GROUP='+json.dumps(G,separators=(',',':'))+';\n')
    print(len(dur),'реплик,',sum(os.path.getsize(p) for p in glob.glob(O+'*'))//1024,'КБ')
if __name__=='__main__': main()
