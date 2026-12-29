from piper import PiperVoice,SynthesisConfig
import numpy as np,soundfile as sf
M={}
def say(v,t,speed=1.0,ns=.72,nw=.9):
    if v not in M: M[v]=PiperVoice.load(f'/tmp/tts/vits-piper-{v}/{v}.onnx')
    a=[c.audio_float_array for c in M[v].synthesize(t,SynthesisConfig(length_scale=1/speed,noise_scale=ns,noise_w_scale=nw))]
    return np.concatenate(a),M[v].config.sample_rate
if __name__=='__main__':
    import time
    for v in ('ru_RU-denis-medium','ru_RU-irina-medium','ru_RU-ruslan-medium','ru_RU-dmitri-medium','en_US-joe-medium'):
        t=time.time(); a,r=say(v,'Не ходи туда! Там зомби! Я же говорила, не ходи.' if 'ru' in v else 'No no no, my friend!'); print(v,r,len(a)/r,round(time.time()-t,2),float(abs(a).max())); sf.write(f'/tmp/tts/{v}.wav',a,r)
