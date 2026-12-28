// «Сабай-сабай»: главный экран, письма, купоны, гардероб и переходы между играми
import {X,$,wait,load,start,view,cheer,confetti,calm,scene,cam,V} from './core.js'; import * as snd from './sound.js'; import * as store from './store.js'; import * as flight from './flight.js'; import * as exch from './exchange.js'; import {TITLE,TEST_ALL_OPEN,DAYS,COUPONS,GAMES,ITEMS,SLOTS,WEAR} from './days.js';
const S=store.get, fmt=exch.fmt, stage=$('stage'), esc=s=>s; let TG=null,tab='home',busy=false,testOpen=TEST_ALL_OPEN;
const tg=()=>window.Telegram&&window.Telegram.WebApp, ver=v=>TG&&TG.isVersionAtLeast&&TG.isVersionAtLeast(v);
window.onTg=()=>{TG=tg();if(!TG)return;TG.ready();TG.expand();if(ver('7.7'))TG.disableVerticalSwipes();if(ver('6.1')){TG.setHeaderColor('#7f86ee');TG.BackButton.onClick(()=>back())}store.link(TG,()=>{if(X.tex){dressAll();refresh()}})};
const buzz=k=>{if(ver('6.1'))k==='success'?TG.HapticFeedback.notificationOccurred(k):TG.HapticFeedback.impactOccurred(k)};
const show=(id,on)=>$(id).hidden=!on, tgBack=on=>{if(ver('6.1'))on?TG.BackButton.show():TG.BackButton.hide()};
let backFn=null;const back=()=>{if(busy)return;if(!$('coupon').hidden){$('coupon').querySelector('.pri').click();return}const f=backFn;if(f){snd.tap();f()}},setBack=f=>{backFn=f;tgBack(!!f)};

/* ───── всплывающее ───── */
let sayT=0,hintT=0,toastT=0;const big=s=>{const b=$('big');b.textContent=s;b.className='';void b.offsetWidth;b.className='on'};
const toast=s=>{clearTimeout(toastT);$('toast').textContent=s;show('toast',false);void stage.offsetWidth;show('toast',true);toastT=setTimeout(()=>show('toast',false),2200)};
const ui={big,toast,buzz,rub:()=>S().rub,hint(s){clearTimeout(hintT);show('hint',!!s);if(s)$('hint').querySelector('span').textContent=s},say(s){clearTimeout(sayT);$('say').textContent=s;show('say',true);sayT=setTimeout(()=>show('say',false),1900)},sayOn:()=>!$('say').hidden,place(x,y){const e=$('say'),w=e.offsetWidth;e.style.transform=`translate(${Math.max(8,Math.min(X.W-w-8,x-w+44))}px,${y-46}px)`},ask:async(t,b)=>{view2Card(true);await talk(t,b);show('card',false)}};
const view2Card=()=>{};
let typing=0;
function talk(text,btn){return new Promise(ok=>{show('card',true);const p=$('tx'),b=$('go'),t0=performance.now();let ls=0,fin=false;b.textContent=btn;clearInterval(typing);p.textContent='';X.he.talk=1;const full=()=>{fin=true;clearInterval(typing);p.textContent=text;X.he.talk=0};
  typing=setInterval(()=>{const i=Math.floor((performance.now()-t0)/24);if(i>text.length)return full();p.textContent=text.slice(0,i);if(i>=ls+3&&text[i]!==' '){ls=i;snd.talk(i)}},26);
  $('card').onpointerdown=e=>{snd.unlock();if(!fin&&e.target!==b)full()};b.onclick=()=>{snd.unlock();snd.tap();buzz('light');full();b.onclick=null;ok()}})}
async function swap(f){const c=$('cur');busy=true;c.className='in';snd.land();await wait(520);f();await wait(110);c.className='out';await wait(560);c.className='';busy=false}

/* ───── кошелёк ───── */
let shown={rub:0,bat:0},purseT=0;
function purse(jump){const d=S(),a={...shown},t0=performance.now(),D=jump?1:750;clearInterval(purseT);const set=()=>{const k=jump?1:Math.min(1,(performance.now()-t0)/D);for(const q of['rub','bat'])shown[q]=Math.round(a[q]+(d[q]-a[q])*(1-(1-k)**3));$('pb').querySelector('b').textContent=fmt(shown.bat);$('pr').querySelector('b').textContent=fmt(shown.rub);show('pr',shown.rub>0||d.rub>0);if(k>=1)clearInterval(purseT)};set();if(!jump)purseT=setInterval(set,30)}
const pay=(rub,bat)=>{const d=S();d.rub-=rub;d.bat+=bat;store.save();purse()};

/* ───── главный экран ───── */
const unlocked=d=>testOpen||Date.now()>=new Date(...d.at).getTime();
const HEART='<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15.500 1 11.500 1 7a5.700 5.700 0 0 1 11-2.200A5.700 5.700 0 0 1 23 7c0 4.500-4 8.500-11 14z"/></svg>';
const env=(d,cls='')=>`<div class="env ${d.tint} ${cls}"><div class="bk"></div><div class="pp"><i></i><i></i><i></i></div><div class="pk"></div><div class="fl"><div></div></div><div class="sl">${HEART}</div></div>`;
function days(){const d=S();$('days').innerHTML=DAYS.map((q,i)=>{const op=unlocked(q),seen=d.opened[q.id],done=q.game&&d.done[q.game],st=!op?'lock':!seen?'new':done?'done':'seen';
  return `<button type="button" class="day ${st}" data-i="${i}" style="--i:${i}">${env(q,seen?'open':'')}<span class="dt"><b>${q.date.split(' ')[0]}</b> ${q.date.split(' ')[1]}</span>${st==='lock'?'<svg class="lk" viewBox="0 0 24 24" aria-label="Закрыто"><rect x="4" y="10" width="16" height="11" rx="3.500" fill="#fff"/><path d="M8 10V7.500a4 4 0 0 1 8 0V10" fill="none" stroke="#fff" stroke-width="2.600"/></svg>':st==='new'?'<em>Новое</em>':st==='done'?'<svg class="ok" viewBox="0 0 24 24" aria-label="Пройдено"><circle cx="12" cy="12" r="11" fill="#1fae7a"/><path d="M7 12.500l3.500 3.500L17 9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</button>`}).join('')+(TEST_ALL_OPEN?`<button type="button" id="tst">Проверка: ${testOpen?'все дни открыты':'как увидит она'}</button>`:'');}
$('days').onclick=e=>{snd.unlock();if(busy)return;if(e.target.closest('#tst')){testOpen=!testOpen;snd.tap();days();return}const b=e.target.closest('.day');if(!b)return;const d=DAYS[+b.dataset.i];if(!unlocked(d)){snd.no();buzz('light');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');toast('Это письмо откроется '+d.date);return}letter(d,b)};
const undress=()=>{if(tryOn){tryOn=null;dressAll()}};
function home(){undress();tab='home';view('home');X.cover=false;show('home',true);for(const k of['coupons','games','dress','hud','xch','card','bk','say','hint'])show(k,false);show('nav',true);show('purse',true);show('snd',true);$('purse').className='';days();nav();purse(true);setBack(null)}
const TABS=[['home','Главная','<path d="M3 11.500L12 4l9 7.500M5.500 10v9.500h13V10"/><path d="M12 19.500v-5"/>'],['coupons','Купоны','<path d="M3 7h18v3.500a2 2 0 0 0 0 3.500v3.500H3V14a2 2 0 0 0 0-3.500z"/><path d="M14.500 8v1.500M14.500 12v1M14.500 15.500V17"/>'],['games','Игры','<rect x="2.500" y="7" width="19" height="11" rx="5.500"/><path d="M8 10.500v4M6 12.500h4M15.500 11.500h.1M17.800 13.800h.1"/>'],['dress','Гардероб','<path d="M8.500 4L3 7.500l2 4L7 10.500V20h10v-9.500l2 1 2-4L15.500 4a3.500 3.500 0 0 1-7 0z"/>']];
function nav(){$('nav').innerHTML=TABS.map(([k,n,p])=>`<button type="button" data-t="${k}" class="${k===tab?'on':''}" ${k===tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round">${p}</svg>${n}</button>`).join('')}
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;snd.unlock();if(b.dataset.t!==tab){snd.tap();buzz('light');open(b.dataset.t)}};
function open(t){if(t==='home')return home();undress();tab=t;show('home',false);for(const k of['coupons','games','dress'])show(k,k===t);$('purse').className=t;show('snd',false);setBack(home);if(t==='dress'){try{dress()}catch(e){console.error(e)}}else{X.cover=true;(t==='coupons'?coupons:games)()}nav()}
const refresh=()=>{if(tab==='home'&&!$('home').hidden){days();purse()}else if(tab==='coupons'&&!$('coupons').hidden)coupons()};

/* ───── письмо ───── */
async function letter(d,btn){busy=true;$('letter').onclick=null;snd.paper();buzz('light');const L=$('letter'),r=btn.querySelector('.env').getBoundingClientRect(),s=stage.getBoundingClientRect(),first=!S().opened[d.id];
  L.innerHTML=`<div class="big">${env(d)}</div><article class="sheet ${d.tint}"><img src="assets/st-${d.stamp}.webp" alt=""><small>${d.date}</small><h2>${d.title}</h2>${d.text.map(t=>`<p>${t}</p>`).join('')}${d.gift&&first?`<div class="gift"><b>+${fmt(d.gift.rub)} руб.</b> на дорогу</div>`:''}<button type="button" class="pri">${d.game?S().done[d.game]?'Сыграть ещё':d.go:'Закрыть письмо'}</button>${d.game?'<button type="button" class="sec">Закрыть письмо</button>':'<span class="soon">Игра этого дня скоро появится</span>'}</article>`;
  show('letter',true);const b=L.querySelector('.big'),e=b.firstChild,sh=L.querySelector('.sheet'),W=e.offsetWidth;const fx=r.left-s.left+r.width/2-X.W/2,fy=r.top-s.top+r.height/2-X.H*.56,k=r.width/W;
  if(!calm){b.animate([{transform:`translate(${fx}px,${fy}px) scale(${k})`},{transform:'translate(0,0) scale(1)'}],{duration:480,easing:'cubic-bezier(.3,1.3,.5,1)',fill:'both'});await wait(520);e.classList.add('shake');await wait(330);e.classList.add('unseal');snd.tap();await wait(240);e.classList.add('open');snd.open();buzz('medium');hearts(L);await wait(420);e.classList.add('out');await wait(430)}
  b.classList.add('gone');sh.classList.add('on');if(first){S().opened[d.id]=Date.now();if(d.gift)S().rub+=d.gift.rub;store.save();if(d.gift)setTimeout(()=>{snd.win();purse()},500)}
  let shut=false;const close=async()=>{if(shut)return;shut=true;L.onclick=null;setBack(null);snd.paper();sh.classList.add('bye');await wait(260);show('letter',false);L.innerHTML='';refresh()};busy=false;setBack(close);
  L.onclick=ev=>{if(ev.target===L||ev.target.closest('.sec')||(ev.target.closest('.pri')&&!d.game))close();else if(ev.target.closest('.pri')){snd.tap();buzz('light');setBack(null);play(d.game)}}}
function hearts(p){for(let i=0;i<14;i++){const h=document.createElement('i');h.className='ht';h.innerHTML=HEART;p.appendChild(h);const a=-Math.PI/2+(Math.random()-.5)*2.2,r=110+Math.random()*150;h.animate([{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(${.7+Math.random()*.8}) rotate(${(Math.random()-.5)*90}deg)`,opacity:1,offset:.6},{transform:`translate(calc(-50% + ${Math.cos(a)*r*1.1}px),calc(-50% + ${Math.sin(a)*r+60}px)) scale(.5)`,opacity:0}],{duration:1100+Math.random()*500,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>h.remove()}}

/* ───── игры ───── */
function leave(){for(const k of['home','coupons','games','dress','letter','nav','purse','snd','card'])show(k,false);$('letter').innerHTML='';X.cover=false}
let run=0;const toMenu=async()=>{run++;const r=run;await swap(()=>{flight.stop();exch.stop();clearInterval(typing);X.he.talk=0;for(const k of['hud','xch','card','bk','say','hint'])show(k,false);$('big').className='';if(r===run)home()})};
async function play(id){const cid=id==='exchange'?'c1':'c2',my=++run,ok=()=>my===run,first=!S().coupons[cid];$('nm').textContent='Бельчонок';
  if(id==='exchange'){await swap(()=>{leave();view('duo');X.ticket.visible=false;show('bk',true);show('snd',true)});setBack(toMenu);const real=S().rub>0,part=real&&S().rub<5000;
    await talk(part?'Вернулась! У нас осталось '+fmt(S().rub)+' рублей, давай дообменяем.':real?'Савади-крап, прилетели! В кармане '+fmt(S().rub)+' рублей, а тут за всё платят батами. Я открыл обменник, но считаю неважно.':'Снова в обменник? Сегодня меняем чужие деньги. Нам остаются чаевые, если считать быстро.',real?'Помогу посчитать':'Давай');if(!ok())return;
    if(real&&!part){await talk('Смотри на курс, дели рубли и набирай баты купюрами. Чем быстрее посчитаешь, тем больше чаевых.','Открываем');if(!ok())return}
    let res;await swap(()=>{show('card',false);show('purse',true);$('purse').className='game';res=exch.begin(real,pay)});if(!ok())return;res=await res;if(!ok())return;reward(id,cid,0);await wait(300);if(!ok())return;
    await swap(()=>{exch.stop();view('duo');X.ticket.visible=first;show('snd',true)});if(!ok())return;
    await win(id,first,real?'Рубли обменяли, теперь мы при деньгах: '+fmt(S().bat)+' бат'+(res.tips?', из них чаевых '+res.tips:'')+'!':res.tips?'Всё сошлось! Чаевых набежало '+res.tips+' бат.':'Всё сошлось! Чаевых нет, зато все сдачу получили верно.','c1',ok)}
  else{await swap(()=>{leave();view('solo');show('bk',true);show('snd',true)});setBack(toMenu);
    await talk(first?'Я уже на пляже, и купон у меня в лапах! Дороги сюда нет, так что лети на водной доске.':'Опять летать? Я только за, монеты лишними не бывают.',first?'Как лететь?':'Полетели');if(!ok())return;
    if(first){await talk('Тапай по экрану: каждый тап подбрасывает вверх. Пролети 12 скал и лови монеты, они твои.','Полетели');if(!ok())return}
    let res;await swap(()=>{show('card',false);show('hud',true);res=flight.begin(n=>reward(id,cid,n*10))});if(!ok())return;res=await res;if(!ok())return;const sum=res.coins*10;
    await swap(()=>{flight.stop();show('hud',false);ui.hint();show('say',false);view('duo');X.ticket.visible=first});if(!ok())return;
    await win(id,first,'Долетела! По дороге поймано '+fmt(sum)+' бат, они уже в кошельке.','c2',ok)}}
const reward=(id,cid,bat)=>{const d=S();d.bat+=bat;d.done[id]=d.done[id]||Date.now();d.coupons[cid]=d.coupons[cid]||Date.now();if(id==='flight')d.best.flight=Math.max(d.best.flight||0,bat);store.save()};
async function win(id,first,text,cid,ok){X.he.talk=0;cheer();snd.cheer();buzz('success');confetti();big('Ура! Мы выиграли!');setTimeout(()=>{if(ok()){confetti();buzz('medium')}},900);show('purse',true);$('purse').className='game';purse();await wait(3300);if(!ok())return;
  await talk(text,first?'А купон?':'На главную');if(!ok())return;if(first){show('card',false);X.ticket.visible=false;await coupon(COUPONS.find(c=>c.id===cid),true);if(!ok())return}toMenu()}

/* ───── купоны и лавка ───── */
const ticket=c=>`<div class="tk"><div class="l"><small>Купон № ${c.n}</small><h2>${c.title}</h2><p>${c.text}</p></div><div class="r">${HEART}</div></div>`;
function coupon(c,fresh){return new Promise(r=>{const o=$('coupon');o.innerHTML=ticket(c)+`<button type="button" class="pri">${fresh?'Забрать купон':'Закрыть'}</button>`;show('coupon',true);if(fresh){snd.win();buzz('success');hearts(o)}else snd.paper();o.onclick=e=>{if(e.target!==o&&!e.target.closest('.pri'))return;snd.tap();show('coupon',false);r()}})}
function coupons(){const d=S(),have=COUPONS.filter(c=>d.coupons[c.id]),wait_=COUPONS.filter(c=>!d.coupons[c.id]&&!c.price),shop=COUPONS.filter(c=>!d.coupons[c.id]&&c.price);
  $('coupons').innerHTML=`<h2>Купоны</h2>${have.map(c=>`<button type="button" class="ck" data-c="${c.id}">${ticket(c)}</button>`).join('')||'<p class="mt">Пока пусто. Первый купон ждёт за игру в письме от 31 декабря.</p>'}${wait_.length&&have.length?wait_.map(c=>`<div class="ck off">${ticket({...c,title:'Ещё не получен',text:c.from})}</div>`).join(''):''}${shop.length?`<h3>Лавка</h3>${shop.map(c=>`<div class="ck sale">${ticket(c)}<button type="button" class="buy" data-b="${c.id}" ${d.bat<c.price?'data-no':''}>Купить за <img src="assets/coin.webp" alt="">${fmt(c.price)}</button></div>`).join('')}`:''}`}
$('coupons').onclick=e=>{const b=e.target.closest('[data-b]'),c=e.target.closest('[data-c]');if(b){const q=COUPONS.find(x=>x.id===b.dataset.b),d=S();if(d.bat<q.price){snd.no();buzz('light');toast('Не хватает '+fmt(q.price-d.bat)+' бат. Их можно поймать в полёте');return}if(b.dataset.sure&&performance.now()-b.dataset.sure<450)return;if(!b.dataset.sure){b.dataset.sure=performance.now();b.textContent='Точно купить?';snd.tap();setTimeout(()=>{if(b.isConnected){coupons()}},2600);return}pay(0,-q.price);d.coupons[q.id]=Date.now();store.save();coupons();coupon(q,true)}else if(c)coupon(COUPONS.find(x=>x.id===c.dataset.c))};
function games(){const d=S();$('games').innerHTML='<h2>Игры</h2>'+Object.entries(GAMES).map(([id,g])=>{const day=DAYS.find(q=>q.id===g.day),op=unlocked(day)&&d.opened[day.id];return `<button type="button" class="gm ${op?'':'off'}" data-g="${id}"><img src="assets/${g.cover}.webp" alt=""><span><b>${g.name}</b><small>${op?g.about:unlocked(day)?'Сначала открой письмо от '+day.date.replace('ь','я'):'Откроется '+day.date}</small>${op&&d.best[id]?`<small>Лучший улов: ${fmt(d.best[id])} бат</small>`:''}</span></button>`}).join('')+'<p class="mt">Новые игры появятся вместе с письмами.</p>'}
$('games').onclick=e=>{const b=e.target.closest('.gm');if(!b||busy)return;if(b.classList.contains('off')){snd.no();toast(b.querySelector('small').textContent);return}snd.tap();buzz('light');play(b.dataset.g)};

/* ───── гардероб ───── */
const item=id=>ITEMS.find(q=>q.id===id);let slot='glasses',tryOn=null;
const wearing=w=>{const d=S();return(d.wear&&d.wear[w])||WEAR[w]}, put=w=>{const o={...wearing(w)};if(tryOn&&X.who===w)o[tryOn.slot]=tryOn.id;X[w].wear(Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v&&item(v)])))}, dressAll=()=>{put('she');put('he')};
function dress(){X.who=X.who||'she';X.cover=false;tryOn=null;X.turn=0;view('dress');dressUI()}
function dressUI(){const old=$('dress').querySelector('.its'),sx=old&&old.dataset.s===slot?old.scrollLeft:0;const d=S(),w=wearing(X.who),me=tryOn;put(X.who);const list=ITEMS.filter(q=>q.slot===slot);
  $('dress').innerHTML=`<div class="who">${[['she','Рыжая'],['he','Бельчонок']].map(([k,n])=>`<button type="button" data-w="${k}" class="${k===X.who?'on':''}">${n}</button>`).join('')}</div><div class="pan"><div class="slots">${SLOTS.map(([k,n])=>`<button type="button" data-s="${k}" class="${k===slot?'on':''}">${n}</button>`).join('')}</div><div class="its" data-s="${slot}">${list.map(q=>{const own=d.own[q.id],on=w[q.slot]===q.id;return `<button type="button" class="it ${on?'on':''} ${me&&me.id===q.id?'try':''}" data-i="${q.id}"><img src="assets/i-${q.id}.webp" alt=""><b>${q.name}</b><small>${on?'Надето':own?'Есть':`<img src="assets/coin.webp" alt="">${q.price}`}</small></button>`}).join('')}</div><button type="button" class="pri" id="db">${me?`Купить за ${me.price} бат`:w[slot]&&slot!=='top'?'Снять':slot==='top'&&w.top?'Снять':'Выбери вещь'}</button></div>`;$('dress').querySelector('.its').scrollLeft=sx;$('db').disabled=!me&&!w[slot]}
$('dress').onclick=e=>{const q=e.target.closest('button');if(!q)return;const d=S(),setW=(k,v)=>{d.wear=d.wear||{};d.wear[X.who]={...wearing(X.who),[k]:v};store.save()};
  if(q.dataset.w){undress();X.who=q.dataset.w;snd.tap();view('dress');dressUI()}else if(q.dataset.s){slot=q.dataset.s;tryOn=null;snd.tap();dressUI()}
  else if(q.dataset.i){const it=item(q.dataset.i);snd.paper();buzz('light');if(d.own[it.id]){const on=wearing(X.who)[it.slot]===it.id;tryOn=null;setW(it.slot,on?null:it.id);if(!on)X[X.who].happy=.8}else tryOn=tryOn&&tryOn.id===it.id?null:it;dressUI()}
  else if(q.id==='db'){if(tryOn){if(d.bat<tryOn.price){snd.no();buzz('light');toast('Не хватает '+fmt(tryOn.price-d.bat)+' бат. Их можно поймать в полёте');return}d.own[tryOn.id]=1;const it=tryOn;tryOn=null;pay(0,-it.price);setW(it.slot,it.id);snd.win();buzz('success');X[X.who].happy=1.6;confetti(2.4,4.2,3);dressUI()}else if(wearing(X.who)[slot]){setW(slot,null);snd.paper();dressUI()}}};

/* ───── касания ───── */
let dr=null;
stage.addEventListener('pointerdown',e=>{snd.unlock();if(e.target.closest('button,#card,#letter,#coupon'))return;if(X.mode==='flight'&&X.go)flight.tap();else if(X.mode==='dress')dr={x:e.clientX,t:X.turn||0}});
addEventListener('pointermove',e=>{if(dr)X.turn=dr.t+(e.clientX-dr.x)*.012});addEventListener('pointerup',()=>dr=null);addEventListener('pointercancel',()=>dr=null);
addEventListener('keydown',e=>{if(e.repeat)return;if((e.key===' '||e.key==='ArrowUp')&&X.mode==='flight'&&X.go){e.preventDefault();flight.tap()}if(e.key==='Escape')back()});
$('bk').onclick=back;
const icon=()=>$('snd').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#3a2030" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="#3a2030"/>'+(snd.on?'<path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11"/>':'<path d="M16 9.500l5 5M21 9.500l-5 5"/>')+'</svg>';icon();$('snd').onclick=()=>{snd.unlock();snd.toggle();icon()};

/* ───── запуск ───── */
if(tg())onTg();
window.APP={X,cam,V,store,flight,exch,play,home,open,view,ui,ITEMS,item,setTry:(w,s,i)=>{X.who=w;slot=s;tryOn=i&&item(i);dressUI()}}; // для проверок
(async()=>{let n=0;const bar=k=>$('bar').style.width=k*100+'%';$('home').querySelector('h1').textContent=TITLE[0];$('home').querySelector('header p').textContent=TITLE[1];
  try{await load(p=>p.then(r=>{bar(.06+.86*(++n/8));return r}))}catch(e){console.error(e);$('load').innerHTML=/WebGL/i.test(e&&e.message||'')?'<p>Здесь не работает 3D.<br>Обнови Telegram или открой на другом телефоне.</p>':'<p>Не получилось загрузить.<br>Проверь интернет и открой ещё раз.</p>';return}
  flight.init(scene,ui);exch.init(ui);dressAll();start();shown={rub:S().rub,bat:S().bat};home();bar(1);await wait(160);$('load').style.opacity=0;await wait(450);$('load').remove()})();
