import sys,time; sys.path.insert(0,'/home/claude/qa'); from t import *; from t import OUT,ROOT
import os; LIM=int(os.environ.get('LIM','150')); ids=sys.argv[4:]; WANT=[w for w in os.environ.get('WANT','').split('|') if w]; GS=[int(q) for q in os.environ.get('GS','').split(',') if q]; W,H,PT=map(int,sys.argv[1:4]); names=[]
SOLVE={'row':"()=>{RW.hit();APP.X.held(5)}",
'photo2':"()=>{const P=window.PH,n=P.next();if(n){n.click();return}const k=window.PK=(window.PK??-1)+1;P.run(['Обняться','Прыгнуть','Лечь','Поцелуй в щёку',''][k%5]);if(k===1)P.spawn('sign');if(k===3)P.spawn('balls');APP.X.held(46);if(k===4){P.fin();return}APP.X.once(.03,3);P.shot();APP.X.held(12)}",
'site':"()=>{APP.X.held(3);const g=document.getElementById('game'),q=x=>g.querySelector(x);if(q('.cpg')){if(q('h4').textContent.startsWith('Похоже'))return;const n=q('.cpg .on')?1:0;if(!n){for(const i of(window.CP=(window.CP||0)+1)===1?[0,1]:[0,2,4,5])q('[data-k=\"'+i+'\"]').click();return}q('[data-k=go]').click();if(q('h4').textContent.includes('Ещё раз'))for(const b of g.querySelectorAll('.cpg .on'))b.click();return}const b=q('[data-k]');b&&!b.disabled&&!b.hidden&&b.click()}",
'rhythm':"()=>{const p=document.querySelector('#pulse20'),e=(x)=>({isPrimary:true,isTrusted:false,pointerId:1,clientX:x,clientY:300});for(let i=0;i<14;i++){APP.X.held(1);const h=p.querySelector('em').textContent,t=p.querySelector('strong').textContent;if(h==='Жми!'){p.onpointerdown(e(200));p.onpointerup(e(200))}else if(h==='Сейчас!'){const d=/вправо/.test(t)?1:-1;p.onpointerdown(e(200));p.onpointermove(e(200+d*120));p.onpointerup(e(200+d*120))}}}",
'comic':"()=>{APP.X.held(10);document.querySelector('#strip20').onclick()}",
'bts':"()=>{if(document.querySelector('#bt.wv')){window.BW.go((window.WV=(window.WV||0)+1)%2?1:-1);APP.X.held(22);return}const q=window.BT;const n=q.L.find(o=>!o.d);for(let i=0;i<14;i++){APP.X.held(1);const n=q.L.find(o=>!o.d);if(n&&Math.abs(n.t-q.clk())<.05)q.tap()}}",
'photoX':"()=>{const P=window.PH;if(P&&!P.off){P.n=P.shots.length;P.set('wait',.02,'');APP.X.held(3);P.set('go',9,'Замерли! Снимай');P.cool=0;APP.X.held(26);for(let i=0;i<2;i++)APP.X.once(.03,3);P.shot()}else APP.X.held(8)}",
'menu':"()=>{window.MN=(window.MN??-1)+1;document.querySelectorAll('.menu button')[[1,0][window.MN%2]].click()}",
'globe':"()=>APP.X.held(12)",
'bag':"()=>{if(window.BG.busy()){if(document.querySelector('.ov')){PT.hit();APP.X.held(6)}else APP.X.held(3);return}const b=window.BG;if(!b.did){b.did=1;document.getElementById('b2').click();return}const L=['docs','ring','money','cosm','food','swim','cream','charge','dress','fen','pot','shirts','flip','aid'];const k=L.find(k=>!b.put()[k]&&!(k==='pot'&&window.PT));if(k){b.place(k,b.fit(k))}else document.getElementById('bok').click()}",
'money':"()=>{const g=document.getElementById('game'),q=s=>g.querySelector(s);if(q('.fork')){const w=window.MW=(window.MW||0)+1;q(`[data-k=\"${['air','atm','city'][Math.min(2,w-1)]}\"]`).click()}else if(q('.as')){const b=q('.as button:last-child');b&&(g.textContent.includes('КОМИССИЯ')&&!window.MF?(window.MF=1,b.click()):(g.textContent.includes('КОМИССИЯ')?q('.as button').click():b.click()))}else if(q('.res'))(q('.res .sec')||q('.res .pri')).click();else if(q('.cnt'))(q('h3').textContent.includes('1000 бат?')?q('.sec'):q('.pri')).click()}",
'piano':"()=>{const p=window.PN;if(p.stat()[4]){p.step(.01);p.again();return}for(let i=0;i<34;i++){for(const q of p.notes)if(!q.d1&&Math.abs(q.t-p.T())<.03)p.tap(q.l);p.step(.03)}}",
'sky':"()=>{const s=window.SK;const q=document.querySelector('#skq .pri');if(q&&!document.getElementById('skq').hidden){q.click();window.LOSE=(window.LOSE||0)+1}APP.X.held(2);const v=APP.X.she.root.position.clone(),e=document.getElementById('skt'),L=document.getElementById('stage').getBoundingClientRect().left,T=o=>{v.copy(o).project(APP.cam);e.onpointerdown({clientX:(v.x*.5+.5)*APP.X.W+L,clientY:(.5-v.y*.5)*APP.X.H})};if(s.ds().some(d=>d.hard&&!d.dead))s.charge();const f=s.fs().find(f=>!f.gone);if(f)T(f.m.position);else{const d=s.ds().filter(d=>!d.dead&&!d.mark&&d.k>.1).sort((a,b)=>b.k-a.k)[0];if(d)T(d.o.position)}}",
'office':"()=>{const o=window.OF;APP.X.held(4);const b=o.bd&&o.bd();if(b){const i=b.fx.findIndex(f=>!f.done);if(i>=0){b.hold=i;if(b.fx[i].h)b.fx[i].k=1;APP.X.held(8)}else APP.X.held(6);return}const c=o.cur();if(!c)return;if(!c.a){c.a=1;o.call(o.she);return}if(c.q.two&&c.a===1){c.a=2;APP.X.held(30);o.strain();APP.X.held(4);return}if(c.q.two&&c.a===2){c.a=3;o.call(o.he);return}APP.X.held(30);if(!c.b){c.b=1;return}o.put()}",
'bbq':"()=>{for(let k=0;k<4;k++){APP.X.held(4);const q=BQ;q.S.forEach((z,i)=>{if(z.off||z.f)return;const d=1-z.up;if(z.s[d]>.86&&z.s[z.up]<.74)q.flip(z,1);else if(z.s[0]>=.75&&z.s[1]>=.75)q.take(z)})}}",
'jz':"()=>{const n=window.JN=(window.JN??-1)+1;JZ.go(['led','pow','spl','div','nx','nx','nx','nx','nx'][n]);APP.X.held(n===3?30:12)}",
'casej':"()=>{CJ.hit();APP.X.held(16)}",
'nails':"()=>{NL.all();APP.X.once(.05,2)}",
'wheel':"()=>{if(window.WL){const w=WL;window.WL=null;w.go()}APP.X.held(20);APP.X.once(.02,2)}",
'fly2':"()=>{window.FL=(window.FL??-1)+1;APP.X.held(3);const b=document.querySelectorAll('#flb button');if(FL<4&&b[FL])b[[0,1,2,3][FL]].click();else APP.X.held(120)}",
'tik':"()=>{APP.X.held(6);APP.X.once(.02,2);const b=document.querySelector('.nx');b&&b.click()}",
'box3':"()=>{const r=document.getElementById('stage').getBoundingClientRect(),n=window.B3=(window.B3??-1)+1;const e=document.querySelector('.box3 .gin');e.onpointerdown&&e.onpointerdown({clientX:r.left+r.width*[.2,.5,.8][n%3]})}",
'mixg':"()=>{const g=document.querySelector('.mixg .gin'),t=k=>g.onpointerdown({target:g.querySelector('[data-k='+k+']'),pointerId:1}),s=MX.st();if(s===1){t('mg');t('en');t('next')}else if(s===2){t('ice');t('ice');t('noice')}else if(MX.lv()<.75){MX.hold(true);for(let i=0;i<90&&MX.lv()<.8;i++)APP.X.held(1);MX.hold(false)}}",
'swg':"()=>{for(let i=0;i<4;i++){SW.toss();APP.X.held(2)}}",
'walk':"()=>{WK.go(true);APP.X.held(26)}",
'cats':"()=>{for(let i=0;i<3;i++){APP.X.held(12);KT.eat()}}",
'gull':"()=>{GU.force()}",
'eat':"()=>{if(document.getElementById('eb'))for(let i=0;i<4;i++){ET.bite();APP.X.held(2)}else{BL.on(true);APP.X.held(14)}}",
'padel':"()=>{for(let i=0;i<24;i++){PD.auto();APP.X.held(1)}}",
'range':"()=>{RG.auto();APP.X.held(9)}",
'tv':"()=>{if(!window.TV)return;if(document.getElementById('nxe'))return;for(let i=0;i<12;i++){APP.X.held(2);const l=TV.live();if(l)TV.hit(l)}}"}
AI="""(n)=>{const G=APP.X.game;if(!G||!G.R)return 'нет';for(let i=0;i<n&&APP.X.game;i++){const r=G.R();if(r.end){G.tick(1/120);continue}const d=APP.X.street.dist;const nx=r.ob.filter(q=>!q.hit&&q.k!==12&&q.k!==16&&q.z>d-1.5).sort((a,b)=>a.z-b.z);if(nx.length){const z=nx[0].z,row=nx.filter(q=>Math.abs(q.z-z)<1);const at=l=>row.find(q=>q.l===l);const block=q=>q&&(q.k===5||q.k===6||q.k===15);if(z-d<13&&block(at(r.l))){const t=[0,1,2].filter(l=>!block(at(l))).sort((a,b)=>Math.abs(a-r.l)-Math.abs(b-r.l))[0];APP.ride.move(t<r.l?'l':'r')}const m=at(r.l);if(m&&!block(m)){if((m.k===7||m.k===8)&&z-d<3.2&&r.y<.02)APP.ride.move('u');if(m.k===9&&z-d<3&&!r.duck)APP.ride.move('d')}}G.tick(1/120)}const r=G.R();return r&&[Math.round(APP.X.street.dist),r.coins,r.lives,r.t.toFixed(1),r.end]}"""
with app(W,H,1,None,PT) as g:
    g.evaluate("APP.X.hold=true;APP.mode(1)")
    def shot(k):
        g.evaluate("if(!APP.X.cover)for(let i=0;i<2;i++)APP.X.once(.04,2)"); g.wait_for_timeout(80); nm=f't{W}_{k}'; g.screenshot(path=f'{OUT}/{nm}.png'); names.append(nm)
    for id in ids:
        seen={}
        g.evaluate("i=>{void APP.play(i)}",id); t0=time.time(); last='';n=0;gs=0; key=''
        while time.time()-t0<LIM:
            st=g.evaluate("()=>{const v=i=>!document.getElementById(i).hidden;return{card:v('card'),game:v('game')&&document.getElementById('game').className,cp:v('coupon'),memo:v('memo'),map:v('map'),win:v('win'),dress:v('dress'),deal:v('deal'),tx:document.getElementById('tx').textContent.length,set:(APP.X.o&&APP.X.o.set||APP.X.mode)+'|'+document.getElementById('film').textContent,go:v('go'),op:v('opts')}}")
            if st['map'] and time.time()-t0>3: break
            if st['win']: g.wait_for_timeout(1900); shot(f'{id}{n}w'); n+=1; g.evaluate("document.querySelector('#win .pri').click()"); g.wait_for_timeout(300); continue
            if st['dress']: g.wait_for_timeout(300); shot(f'{id}{n}dr'); n+=1; g.evaluate("document.getElementById('wx').click()"); g.wait_for_timeout(300); continue
            if st['cp']: shot(f'{id}{n}cp') if 'cp' not in key else 0; key+='cp'; g.evaluate("document.querySelector('#coupon .pri').click()"); g.wait_for_timeout(200); continue
            if st['memo']: g.wait_for_timeout(300); shot(f'{id}{n}m'); n+=1; g.evaluate("document.querySelector('#memo .x').click()"); g.wait_for_timeout(200); continue
            if st['card']:
                g.evaluate("document.getElementById('card').onpointerdown({target:0})")
                tx=g.evaluate("document.getElementById('tx').textContent"); hw=[w for w in WANT if w in tx]
                if hw: WANT.remove(hw[0]); g.wait_for_timeout(300); g.evaluate('if(!APP.X.cover)APP.X.held(14)'); shot(f'{id}W{n}'); n+=1
                elif not WANT and not os.environ.get('WANT') and (st['set']!=last or st['op']): 
                    g.wait_for_timeout(700); shot(f'{id}{n}'); n+=1; last=st['set']
                g.evaluate("()=>{const o=document.getElementById('opts');if(!o.hidden){const b=[...o.querySelectorAll('button')];(id=>{const i=window.PI=(window.PI||0)+1;b[b.length-1].click()})()}else if(!document.getElementById('go').hidden)document.getElementById('go').click()}"); g.wait_for_timeout(130); continue
            if st['deal']:
                g.evaluate("()=>{const d=document.getElementById('deal');d.onpointerdown&&d.onpointerdown()}"); g.wait_for_timeout(200)
                if not st.get('x') : 
                    n+=1
                    if n in (2,3,5): shot(f'{id}{n}d')
                g.evaluate("()=>{const b=document.querySelector('#db .pri');b&&b.click()}"); g.wait_for_timeout(300); continue
            if g.evaluate("!!document.querySelector('#cert .pri')"):
                for q in (900,900,1500,1800): g.wait_for_timeout(q); g.screenshot(path=f'{OUT}/t{W}_ce{q}{n}.png'); names.append(f't{W}_ce{q}{n}')
                g.evaluate("document.querySelector('#cert .pri').click()"); g.wait_for_timeout(500); continue
            if g.evaluate("!document.getElementById('hud').hidden"):
                gs+=1
                if gs in (4,14,26,40,55,64): 
                    if gs==14: g.evaluate("()=>{const G=APP.X.game,r=G.R();r.duck=.8;for(let i=0;i<40;i++)G.tick(1/120)}")
                    shot(f'{id}{n}r{gs}')
                g.evaluate(AI,170); g.wait_for_timeout(60); continue
            if st['game']:
                gs+=1; st['game']=st['game'].split()[0]
                gg=st['game']; seen[gg]=seen.get(gg,0)+1; lim={'rhythm':6,'comic':3,'photo2':4,'piano':9,'site':12,'row':3,'bts':7,'bag':9,'tik':4,'wheel':4,'nails':5,'bbq':3,'jz':3,'casej':3,'office':0,'padel':3,'range':6,'sky':3,'walk':5}.get(gg,2)
                if os.environ.get('WANT') or GS:
                    if gs in GS: shot(f'{id}G{gs}')
                elif (gg=='office' and seen[gg] in (3,7,9,12,20,34,48,62,75)) or (gg!='office' and seen[gg]<=lim*3 and seen[gg]%3==1): shot(f'{id}{n}g{gs}')
                g.evaluate(SOLVE[st['game']]); g.wait_for_timeout({'photo2':900,'piano':30,'menu':600,'bag':350,'site':450,'row':900,'money':900,'nails':500,'box3':500,'casej':1100,'jz':600,'swg':250,'comic':450}.get(st['game'],60)); continue
            g.evaluate("if(!APP.X.cover)APP.X.once(.05,3)"); g.wait_for_timeout(90)
        print('  без голоса:',g.evaluate("[...APP.snd.miss].join(' ~ ')")[:1500])
        print(id,round(time.time()-t0,1),'готово' if st['map'] else 'ЗАВИСЛО '+str(st),g.evaluate("[APP.store.get().bat,APP.store.get().rub,Object.keys(APP.store.get().coupons).join()]"))
        g.wait_for_timeout(400)
import math
a=[Image.open(f'{OUT}/{n}.png').convert('RGB').resize((236,round(236*H/W))) for n in names]; c=8; o=Image.new('RGB',(236*c,a[0].height*math.ceil(len(a)/c)))
for i,m in enumerate(a): o.paste(m,(236*(i%c),m.height*(i//c)))
o.save(f'{OUT}/tour{PT}.png'); print(len(a),o.size)
