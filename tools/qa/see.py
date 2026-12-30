import sys,time; sys.path.insert(0,'/home/claude/qa'); from t import *; from t import OUT,ROOT
LIM=int(__import__('os').environ.get('LIM','150'))
# see.py порт id выражение-пропуска кадры... : прогоняет уровень до нужной реплики и снимает кадры по ходу
PRE=__import__('os').environ.get('PRE','')
def run(port,id,until,steps,js={},vw=393,vh=740,picks=None,store=None,d=1,clip=None):
    names=[]
    with app(vw,vh,d,None,port) as g:
        g.evaluate("APP.X.hold=true;APP.mode(1)"); PRE and g.evaluate(PRE); g.evaluate("i=>{void APP.play(i)}",id); t=time.time(); hit=False; pi=0
        while time.time()-t<LIM and not hit:
            st=g.evaluate("()=>{const v=i=>!document.getElementById(i).hidden;return{card:v('card'),game:v('game')&&document.getElementById('game').className,tx:document.getElementById('tx').textContent,go:v('go'),op:v('opts')}}")
            if st['card']:
                g.evaluate("document.getElementById('card').onpointerdown({target:0})"); tx=g.evaluate("document.getElementById('tx').textContent")
                if until in tx: hit=True; break
                g.evaluate("k=>{const o=document.getElementById('opts');if(!o.hidden){const b=[...o.querySelectorAll('button')];b[Math.min(b.length-1,k)].click()}else if(!document.getElementById('go').hidden)document.getElementById('go').click()}",(picks or [9])[min(pi,len(picks or [9])-1)]); pi+=st['op']; g.wait_for_timeout(120); continue
            if st['game']:
                k=st['game'].split()[0]
                if until==k: hit=True; break
                if k in js or k in SV: g.evaluate(js.get(k) or SV[k]); g.wait_for_timeout(500); continue
            g.evaluate("()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent==='В альбом'&&b.offsetParent);if(b)b.click();if(!APP.X.cover)APP.X.held(4)}"); g.wait_for_timeout(60)
        print(id,'дошли' if hit else 'НЕТ '+str(st))
        for i,(c,fr,ms) in enumerate(steps):
            if c: g.evaluate(c); 
            g.wait_for_timeout(ms); g.evaluate("n=>{APP.X.held(n);for(let i=0;i<2;i++)APP.X.once(.02,2)}",fr); g.wait_for_timeout(60); n=f'v{port}_{i}'; g.screenshot(path=f'{OUT}/{n}.png',**({'clip':dict(zip(('x','y','width','height'),clip))} if clip else {})); names.append(n)
    return names
_s=open('/home/claude/qa/tour-all.py').read();_a=_s.index('SOLVE={');exec(_s[_a:_s.index('\nAI=',_a)])
SV=SOLVE
GO="document.getElementById('go').click()"
