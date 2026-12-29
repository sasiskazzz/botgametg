import subprocess,time,sys,os
ROOT=os.environ.get('ROOT','/home/claude/botgametg'); OUT=os.environ.get('OUT','/tmp/lp'); os.makedirs(OUT,exist_ok=True)
from contextlib import contextmanager
from playwright.sync_api import sync_playwright
from PIL import Image
@contextmanager
def app(vw=393,vh=740,d=1.5,store=None,port=8125):
    s=subprocess.Popen(['python3','-m','http.server',str(port),'--bind','127.0.0.1','-d',ROOT],stderr=subprocess.DEVNULL,stdout=subprocess.DEVNULL); time.sleep(1)
    try:
        with sync_playwright() as p:
            b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page(viewport={'width':vw,'height':vh},device_scale_factor=d,has_touch=True); g.set_default_timeout(90000)
            g.on('pageerror',lambda e:print('ERR',str(e)[:500])); g.on('console',lambda m:print('C',m.text[:500]) if m.type=='error' and 'ERR_FAILED' not in m.text else None); g.route('**/telegram.org/**',lambda r:r.abort())
            if store: g.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;localStorage.setItem('sabai-1',%s)}"%repr(store))
            g.goto(f'http://127.0.0.1:{port}/'); g.wait_for_selector('#load',state='detached'); yield g; b.close()
    finally: s.terminate()
def sheet(names,out,cols=4):
    a=[Image.open(f'{OUT}/{n}.png').convert('RGB') for n in names]; w,h=a[0].size; o=Image.new('RGB',(w*min(cols,len(a)),h*((len(a)-1)//cols+1)))
    for i,m in enumerate(a): o.paste(m,(w*(i%cols),h*(i//cols)))
    o.save(out)
