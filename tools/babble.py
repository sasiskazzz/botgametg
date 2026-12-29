# «Ра-та-та» вместо слов: у каждого героя свой голос, фразы короткие, средние и длинные, с точкой, вопросом и восклицанием
import sys,os,subprocess,json,glob; sys.path.insert(0,'/tmp'); import numpy as np,soundfile as sf
from say import say
R='/home/claude/botgametg/'; O=R+'assets/v/'
D='ru_RU-denis-medium';I='ru_RU-irina-medium';RU='ru_RU-ruslan-medium';DM='ru_RU-dmitri-medium'
WHO={'she':(I,1.36,1.2),'he':(D,1.3,1.18),'cat':(DM,1.2,1.42),'mum':(I,1.12,1.12),'sis':(I,1.6,1.25),'pal':(I,1.24,1.3),'thai':(RU,1.24,1.36),'stew':(I,1.18,1.2),'tuk':(D,1.06,1.4)}
P={'s.':['Ра-та-та.','Та-ра-та.'],'s?':['Ра-та-та?'],'s!':['Та-ра-та-та!','Ра-та!'],
'm.':['Ратата, тара-тата.','Тара-та, ратата-та.'],'m?':['Тара ратата, тата?'],'m!':['Ратата! Тара-тата!'],
'l.':['Ратата таратата, ратара тата, тара-та.','Тарара ратата, тата ратара, рата-тата.'],'l?':['Ратата таратата, ратара татата?'],'l!':['Ратата! Таратата, ратара тата! Тата-ра!']}
E2={'cat':{'l.':['Баба-лака, ракака тарата, пам-пара-та.'],'m.':['Кака-рата, лабала-та.'],'l!':['Рата-бала! Кака-рата, тарака бала! Татата-ра!'],'m!':['Бала-рата! Така-така-та!']},'thai':{'s!':['Пиу-пиу!','Пиу! Пиу-пиу-пиу!']}}
def main():
    dur={}
    for f in glob.glob(O+'*.mp3'):
        if not os.path.basename(f).startswith('x-'): os.remove(f)
    for w,(v,pt,sp) in WHO.items():
        dur[w]={}
        for k,L in P.items():
            L=E2.get(w,{}).get(k,L); dur[w][k]=[]
            for i,t in enumerate(L):
                a,r=say(v,t,sp*(1.06 if '!' in t else 1),.85,1.0); a=a/max(.05,abs(a).max())*.95; sf.write('/tmp/b.wav',a,r); n={'.':'p','?':'q','!':'e'}[k[1]]; p=f'{O}{w}-{k[0]}{n}{i}.mp3'
                loud='4.2' if w in('cat','tuk','thai') else '2.4'
                subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/b.wav','-af',f"asetrate={int(r*pt)},aresample=24000,atempo={1/pt:.4f},highpass=f=130,acompressor=threshold=-22dB:ratio=4:attack=3:release=70:makeup={loud},silenceremove=start_periods=1:start_threshold=-44dB,areverse,silenceremove=start_periods=1:start_threshold=-44dB,areverse,alimiter=limit=.94",'-ac','1','-ar','24000','-b:a','40k',p],check=True)
                dur[w][k].append(round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout),2))
    open(R+'src/voices.js','w').write('// Создаётся tools/babble.py: сколько длятся фразы «ра-та-та» у каждого героя\nexport const BAB='+json.dumps(dur,separators=(',',':'))+';\n')
    print(dur['she'],dur['cat']); print(sum(os.path.getsize(f) for f in glob.glob(O+'*'))//1024,'КБ')
main()
