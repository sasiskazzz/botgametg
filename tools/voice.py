# Озвучка всех реплик. Голоса Supertonic 3 (открытая модель, работает без интернета), ударения silero-stress,
# «беличий» тембр и размах интонации через Praat, проверка каждой фразы распознаванием речи. Новые реплики доозвучивает сама.
# Нужно: pip install sherpa-onnx praat-parselmouth soundfile num2words silero-stress torch; npm i acorn; ffmpeg; модели в $TTS
#   python3 tools/voice.py          собрать всё новое
import os,re,sys,json,glob,subprocess,difflib,warnings; warnings.filterwarnings('ignore')
import numpy as np,soundfile as sf,sherpa_onnx,parselmouth
from parselmouth.praat import call
from num2words import num2words
R=os.path.abspath(os.path.dirname(__file__)+'/..')+'/'; O=R+'assets/v/'; IDX=R+'tools/voices.json'; TTS=os.environ.get('TTS','/tmp/tts'); W='/tmp/vox-work/'; os.makedirs(W,exist_ok=True)
# голос модели, границы тона, размер «рта», средний тон, размах интонации, длительность, темп
V={'she':(1,120,420,1.22,330,1.45,.94,1.05),'he':(6,60,260,1.2,172,1.35,.95,1.05),'cat':(7,65,280,1.3,215,1.5,.92,1.05),'mum':(4,90,330,1.08,205,1.3,1.0,1.0),'sis':(3,120,420,1.38,430,1.5,.95,1.05),
'pal':(2,100,350,1.24,275,1.4,.9,1.1),'thai':(9,60,260,1.06,112,1.6,.98,1.0),'stew':(0,110,380,1.14,265,1.5,1.0,1.0),'bari':(5,75,300,1.12,165,1.3,1.02,1.0),'lucky':(8,70,300,1.25,235,1.8,.92,1.05),'tuk':(7,65,280,1.05,120,1.7,.86,1.1),
'd1':(8,70,300,1.3,225,1.6,.9,1.05),'d2':(5,75,300,1.38,260,1.7,.88,1.1),'d3':(9,60,260,1.2,150,1.5,1.02,.98),'d4':(6,60,260,1.42,290,1.6,.86,1.1),'sm':(9,60,260,.9,88,1.3,1.05,1.0)}
RU={'she','he','mum','sis','pal','bari','sm'}  # чистый русский: ударения и строгая проверка; у остальных нарочно ломаный английский
FIX=[(r'<[^>]+>',' '),(r'BTS','Би-Ти-Эс'),(r'UnionPay','Юнион-Пэй'),(r'iPhone','айфон'),(r'₽','рублей'),(r'(\d)[\u00a0 ](\d{3})',r'\1\2'),(r'[«»"]',''),(r' [—–] ',', '),(r'…','...'),(r'#',''),(r'[\u00a0]',' '),(r'ТикТок','Тик-Ток'),(r'А-фрейм','А-фрэйм')]
def norm(t):
    for a,b in FIX: t=re.sub(a,b,t)
    t=re.sub(r'\d+',lambda m:num2words(int(m[0]),lang='ru'),t)
    t=re.sub(r'[А-ЯЁ]{3,}',lambda m:m[0].capitalize() if m.start()==0 else m[0].lower(),t)
    return re.sub(r'^\.\.\.\s*','',t).strip()
_a=None
def stress(t):
    global _a
    if _a is None:
        from silero_stress import load_accentor; _a=load_accentor()
    return re.sub(r'\+([аеёиоуыэюяАЕЁИОУЫЭЮЯ])',lambda m:m[1]+('' if m[1] in 'ёЁ' else '\u0301'),_a(t))
_t=None
def tts(t,sid,speed,steps=10):
    global _t
    if _t is None:
        d=glob.glob(TTS+'/sherpa-onnx-supertonic-3*/')[0]; c=sherpa_onnx.OfflineTtsConfig(); c.model.num_threads=2
        c.model.supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(*[d+n for n in('duration_predictor.int8.onnx','text_encoder.int8.onnx','vector_estimator.int8.onnx','vocoder.int8.onnx','tts.json','unicode_indexer.bin','voice.bin')]); _t=sherpa_onnx.OfflineTts(c)
    g=sherpa_onnx.GenerationConfig(); g.sid=sid; g.speed=speed; g.num_steps=steps; g.extra={'lang':'ru' if re.search('[а-яА-Я]',t) else 'en'}; a=_t.generate(t,g); return np.array(a.samples,dtype='float32'),a.sample_rate
def make(w,t,src):
    sid,lo,hi,fr,med,rng,du,sp=V[w]
    if '!' in src: med*=1.09; rng*=1.15; du*=.95
    if src.rstrip().endswith('?'): rng*=1.12
    if src.startswith('…') or src.rstrip().endswith('…'): med*=.95; du*=1.08
    a,r=tts(t,sid,sp); a=a/max(.01,abs(a).max())*.9; s=parselmouth.Sound(a.astype('float64'),r)
    try: s=call(s,'Change gender',lo,hi,fr,med,rng,du)
    except Exception as e: print('без обработки',w,t,e)
    return s.values[0].astype('float32'),int(s.sampling_frequency)
def save(a,r,p):
    sf.write(W+'a.wav',a,r); f="silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.05,areverse,highpass=f=110,acompressor=threshold=-20dB:ratio=3:attack=4:release=80:makeup=2.4,treble=g=2:f=4500,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=24000"
    subprocess.run(['ffmpeg','-v','error','-y','-i',W+'a.wav','-af',f,'-ac','1','-ar','24000','-b:a','32k',p],check=True); return round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout),2)
_r=None
def hear(p):
    global _r
    if _r is None:
        d=glob.glob(TTS+'/sherpa-onnx-small-zipformer-ru*/')[0]; _r=sherpa_onnx.OfflineRecognizer.from_transducer(encoder=d+'encoder.int8.onnx',decoder=d+'decoder.onnx',joiner=d+'joiner.int8.onnx',tokens=d+'tokens.txt',num_threads=2,model_type='transducer')
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-ac','1','-ar','16000',W+'r.wav'],check=True); a,r=sf.read(W+'r.wav',dtype='float32'); s=_r.create_stream(); s.accept_waveform(r,a); _r.decode_stream(s); return s.result.text
flat=lambda s:re.sub('[^а-я]','',s.lower().replace('ё','е'))
def key(s):
    x=2166136261
    for i in range(0,len(b:=s.encode('utf-16-le')),2): x=((x^(b[i]|b[i+1]<<8))*16777619)&0xffffffff
    d='0123456789abcdefghijklmnopqrstuvwxyz';o=''
    while x: x,m=divmod(x,36);o=d[m]+o
    return o or '0'
def main():
    subprocess.run(['node',R+'tools/lines.mjs',R,W+'lines.json'],check=True); L=json.load(open(W+'lines.json')); old=json.load(open(IDX)) if os.path.exists(IDX) else {}; new={}; G={}
    for l,w,t in L: G.setdefault(l,[]).append(key(w+'|'+t))
    todo=[(w,t) for _,w,t in L]; n=0
    for w,t in dict.fromkeys(todo):
        k=key(w+'|'+t); p=O+k+'.mp3'; sig=[w,t,list(V[w])]
        if k in old and old[k][:3]==sig and os.path.exists(p): new[k]=old[k]; continue
        T=norm(t)
        if not re.search('[а-яА-Яa-zA-Z]{2}',T): continue
        x=stress(T) if w in RU else T; best=None
        for i in range(4 if w in RU else 1):
            a,r=make(w,x if i<3 else T,t); d=save(a,r,W+'t.mp3'); q=difflib.SequenceMatcher(None,flat(T),flat(hear(W+'t.mp3'))).ratio() if w in RU else 1
            if best is None or q>best[0]: best=(q,d); os.replace(W+'t.mp3',p)
            if q>=.9: break
        new[k]=sig+[best[1],round(best[0],2)]; n+=1
        if n%20==0: json.dump({**old,**new},open(IDX,'w'),ensure_ascii=False,indent=0); print(n,w,best,t[:60],flush=True)
    for p in glob.glob(O+'*.mp3'):
        k=os.path.basename(p)[:-4]
        if k not in new and not k.startswith('x-'): os.remove(p)
    json.dump(new,open(IDX,'w'),ensure_ascii=False,indent=0)
    open(R+'src/voices.js','w').write('// Создаётся tools/voice.py: сколько длится каждая реплика и что звучит в каком уровне\nexport const DUR='+json.dumps({k:v[3] for k,v in new.items()},separators=(',',':'))+',GROUP='+json.dumps({l:[k for k in q if k in new] for l,q in G.items()},separators=(',',':'))+';\n')
    lo=sorted((v[4],v[0],v[1]) for v in new.values() if v[4]<.75); print(len(new),'реплик,',sum(os.path.getsize(p) for p in glob.glob(O+'*'))//1024,'КБ; невнятных',len(lo)); [print(*q) for q in lo[:60]]
if __name__=='__main__': main()
