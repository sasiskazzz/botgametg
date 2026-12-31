import {playAlbum} from './album.js';
import {blackTie} from './plush.js';
import {heroShape} from './heroShape.js';
// Сценарии: что говорят и делают герои на каждой остановке. c — помощник из main.js, он сам останавливается, если уйти назад.
// Голоса: он говорит коротко, про еду и деньги, а нежность прячет за ворчанием. Она быстрая, решает за двоих и признаётся не сразу.
import {X,$,confetti,burst,cheer,mix,cl,sm,rnd,T,V,cam,scene,mood3,free,GOLD,WHITE,PINK,TEAL} from './core.js'; import * as snd from './sound.js'; import * as photo from './photo.js'; import * as bag from './bag.js'; import {fight,pot} from './lv_pot.js'; import {idea} from './lv_idea.js'; import {bts,crowd} from './lv_bts.js'; import * as M from './money.js'; import * as piano from './piano.js'; import * as sky from './sky.js'; import * as office from './office.js'; import * as ride from './ride.js'; import {MENU,drink,moustache} from './drinks.js'; import {drive,hand,grip,reach,SIT,CHIN,UP} from './poses.js'; import {nails} from './lv_nails.js'; import {plane,landing,seat2,PLANEV,SEAT as SEATP} from './lv_plane.js'; import {closeCase} from './lv_case.js'; import {bbq} from './lv_bbq.js'; import {jacuzzi} from './lv_tub.js'; import {makeTV,TVBOX} from './lv_series.js'; import {phone} from './lv_phone.js'; import {shop} from './lv_shop.js'; import {sea} from './lv_sea.js'; import {bday} from './lv_bday.js'; import {wheel} from './lv_wheel.js'; import {range} from './lv_range.js'; import {series} from './lv_series.js'; import {row} from './lv_row.js'; import {cafeSet,TOP} from './cafe.js'; import {ITEMS,WHEN} from './days.js';
const PAIR=(s=.74,z=.1)=>({she:[-.56,0,z,s,.24],he:[.58,0,z-.1,s*1.02,-.24],shift:-.045});
// где герои сейчас по дороге на Пхукет: оттуда вспоминают и туда же возвращаются
// место, а дальше подпись: где и когда они сейчас
export const SPOTS={photo:['room','Дома','Билеты на месте'],coffee:['plane','В самолёте','Где-то над облаками'],cabin:['air','Бангкок','Только что из самолёта'],phone:['city','Бангкок','У обменника'],sea:['shop','Бангкок','Магазин 24 часа'],concert:['stadium','Бангкок','Ночь после концерта'],bday:['lavka','Пхукет','Морковки уже едут'],alarm:['range','Пхукет','Стрельбище, перерыв'],office:['bar','Карон','Закат'],series:['bar','Карон','Стемнело']};
export function spot(c,id){const p=(SPOTS[id]||['room'])[0];if(p==='plane'){c.view('set',PLANEV);X.pose=seat2}else c.view('set',{set:p,...PAIR(p==='bar'?.84:.74,.1),...(p==='air'?{she:[-.5,0,.5,.72,.3],he:[.55,0,.4,.74,-.2],pan:.05}:p==='shop'?{she:[-.6,0,.2,.7,.25],he:[.6,0,.1,.72,-.25]}:p==='stadium'?{she:[-.58,0,.15,.76,.12],he:[.6,0,.1,.78,-.12]}:id==='series'?{mood:'eve'}:{})});if(p==='stadium')crowd();if(id==='series')c.dim(.34)}
// костюм купили в декабре: в воспоминаниях его ещё нет
const past=c=>{c.dim(0);for(const[q,k]of[[X.she,'vteal'],[X.he,'vcoral']])if(q.on&&q.on.top&&q.on.top.part==='k')q.wear({...q.on,top:ITEMS.find(i=>i.id===k)});c.clean(()=>c.dress())};
// уход в воспоминание: разговор там, где они сейчас, оба поднимают глаза, потом облачко
async function remember(c,lines,pic){const id=c.id;await c.load(SPOTS[id][0]);await c.scene(()=>{c.film(SPOTS[id][1],SPOTS[id][2],WHEN[id]);spot(c,id)});for(const[w,t]of lines.slice(0,-1))await c.say(w,t);const l=lines[lines.length-1];await c.say(l[0],l[1],'Вспомнить');const pl=SPOTS[id][0]==='plane',b=pl?SEATP:{};X.pose=(dt,t)=>{drive(X.she,{...b,ly:.22,lx:-.34,lz:.1,...CHIN},dt,2.6);drive(X.he,{...b,ly:-.26,lx:-.34,lz:-.08,h0:[-.16,1.02,.52],...(pl?{h1:[.5,.62,.34]}:{})},dt,2.6)};c.film();await c.dream(pic);past(c)}
const W=(x,y,z)=>V(3.1+x,-.13+y,-8.4+z);
// меню кофейни
const menu=(c,who)=>c.game(new Promise(ok=>{const g=c.ui.game(`<h3>${who==='she'?'Что возьмёт Куки?':'А Монстрику?'}</h3><div>${MENU.map((q,i)=>`<button type="button" data-i="${i}"><i class="gl-${q.id}"><u></u></i><b>${q.n}</b><small>${q.s}</small></button>`).join('')}</div>`,'menu '+who);g.onclick=e=>{const b=e.target.closest('[data-i]');if(!b)return;g.onclick=null;snd.tap();c.ui.buzz('light');b.classList.add('sel');setTimeout(()=>{c.ui.game();ok(MENU[+b.dataset.i].id)},320)}}));
export const PLAY={
 async intro(c){await c.scene(()=>c.view('home',{shift:-.12,lift:.13}));X.he.happy=1.2;await c.say('he','Привет! Я Монстрик.');X.she.happy=1.2;await c.say('she','А я Куки!');await c.say('he','Куки, расскажем нашу историю?');await c.say('she','Скоро Новый год, и мы хотим вспомнить весь этот.');await c.say('he','Он вышел длинный. С самолётами, шашлыком и одной кастрюлей.');await c.say('she','Справа на карте наше путешествие, слева воспоминания.');await c.say('he','А началось всё в январе. С одного крика.','Начинаем!');},

 async idea(c){return idea(c)},
 async bts(c){return bts(c)},

 async photo(c){await c.load('studio');await remember(c,[['he','Билеты на месте. Лежали в кастрюле, с января.'],['she','Ну и год был! А помнишь, у нас в этом году была фотосессия?'],['he','Четырнадцатого февраля. Фотограф отдал нам пульт и сбежал.']]);
  await c.scene(()=>{c.mem(1);c.film('14 февраля','Фотостудия');c.view('set',{set:'studio',...PAIR(.78,.2),shift:-.09})},1);
  await c.say('she','Так. Фотографа нет, пульт у нас. Что может пойти не так?');await c.say('he','Я моргну.');await c.say('she','Будем кривляться. А ты нас хватай, ставь как хочешь и снимай!','Беру пульт');c.hide();c.film();
  const shots=await c.game(photo.play(c.ui));c.savePhotos(shots);await c.scene(()=>{c.ui.game();c.view('set',{set:'studio',...PAIR(.78,.2),shift:-.09})});await c.strip(shots);cheer();snd.cheer();confetti();await c.wait(1200);await c.say('she','Вот эта! Тут ты красивый.');await c.say('he','Тут я тебя держу.');await c.say('she','Поэтому и красивый.');return{coins:120,win:'Плёнка готова!',say:'Моргнули все, кому положено.',after:[['he','Да, хорошие были воспоминания. И я почти не моргнул.'],['she','А самолёт, между прочим, завтра.'],['he','Как завтра?! А чемодан?!']]}},

 async coffee(c){
  await c.load('cafeout','cafe');await c.phu();
  await remember(c,[['he','Помнишь наш кофе после съёмки?'],['she','В «Сёрфе»? Ещё бы!']]);
  await c.scene(()=>{c.mem(1);c.film('14 февраля','Кофейня «Сёрф»');c.view('set',{set:'cafeout',she:[-.6,0,.1,.7,.5],he:[.5,0,0,.72,-.3],shift:0})},1);
  await c.say('she','Бежим в «Сёрф», я замёрзла!','Зайти');
  let waiter,walk=0,leaving=false;
  await c.scene(()=>{
    c.film();c.view('set',{set:'cafe',she:[-.76,.33,-.42,.88,.26],he:[.78,.24,-.45,.9,-.26],shift:.045,lift:-.125,nosh:1});const hall=cafeSet();scene.add(hall);c.clean(()=>free(hall));
    waiter=c.cat({x:-5,y:0,z:-2.1,s:1.14,ry:1.15,hat:'#8a5230',top:'#3f6a52'});
    X.pose=(dt,t)=>{
      drive(X.she,{...SIT,h0:[-.36,.62,.42],h1:[.36,.62,.42]},dt);drive(X.he,{...SIT,h0:[-.5,.62,.4],h1:[.5,.62,.4]},dt);
      walk=cl(walk+dt/1.35);
      const k=sm(0,1,walk),stride=Math.sin(Math.PI*walk);
      waiter.tick(dt,t);
      waiter.root.position.x=3.1+(leaving?5*k:-5*(1-k));
      waiter.root.rotation.y=1.15*(leaving?k:1-k);
      waiter.root.position.y+=.038*stride*Math.abs(Math.sin(walk*21));
      waiter.uRun.value.set(stride,walk*21);
    };
  });
  const arrive=async()=>{while(walk<1)await c.wait(35)};
  await arrive();await c.say('bari','Добро пожаловать в «Сёрф»! Что вам?','Меню');c.hide();
  const a=await menu(c,'she'),b=await menu(c,'he');
  await c.say('bari','На чьё имя?');
  await c.say('he','Куки и Монстрик.');
  await c.say('bari','Куки и Министр. Записал!');
  c.hide();leaving=true;walk=0;await arrive();waiter.root.removeFromParent();
  await cafe(c,a,b);
  return{coins:80,win:'Согрелись!',say:'Два напитка и одно повышение.',after:[['he','Карточку с именем заберу!']]}},


 async bag(c){await c.load('room','bed');await c.scene(()=>{c.film('Дома','Завтра самолёт');c.view('set',{set:'room',...PAIR()})});
  await c.say('he','Чемодан пустой. Мне нравится. Лёгкий.');await c.say('she','Я составила список вещей!');await c.say('he','Тут три листа.');await c.say('she','Это оглавление.');await c.say('he','Нет. Нам нужен всего один чемодан.');await c.say('she','Нам нужно два чемодана. По-любому.');c.hide();c.film();await row(c);const pack=()=>{c.view('set',{set:'bed',she:[-.72,.42,-.35,.6,.3],he:[.72,.42,-.4,.62,-.3],shift:-.19,nosh:1});X.pose=(dt)=>{for(const[q,s]of[[X.she,1],[X.he,-1]])drive(q,{f0:[-.3,.2,.5],f1:[.3,.2,.5],h0:[-.45,.55,.35],h1:[.45,.55,.35],lx:.12},dt)}};await c.scene(()=>{c.hide();c.film();pack()});const r=await c.game(bag.play(c.ui,c.ui.src,(back,hide)=>fight(c,()=>{pack();back()},hide)));c.store.bag={two:r.two,items:r.items};await closeCase(c,r.two);
  await c.scene(()=>{c.ui.game();c.view('set',{set:'room',...PAIR()})});
  if(r.bad.includes('coat')){await c.say('she','Ты всё-таки положил пуховик.');await c.say('he','Ты мне потом спасибо скажешь. Из-под него.')}else if(r.bad.includes('skates')){await c.say('she','Ты всё-таки положил коньки.');await c.say('he','А вдруг каток.')}
  await c.say('she','Документы у меня. Круг у меня. Ты у меня. Летим!');await c.say('she','А почему твой рюкзак звенит?');await c.say('he','Это… от волнения.');return{coins:r.good*15,win:'Чемодан собран!',say:r.two?'Чемоданов два. По-любому.':'Чемодан один. Он сам не верит, что закрылся.'}},

 async bkk(c){await landing(c);await c.load('air','lavka');await c.scene(()=>{c.film('Бангкок','Аэропорт');c.view('set',{set:'air',she:[-.5,0,.5,.72,.3],he:[.55,0,.4,.74,-.2],shift:-.045,pan:.05})},1);
  await c.say('she','Жара! В декабре!');await c.say('he','А мы в шапках.');await c.say('she','На досмотре спросили, что у тебя в рюкзаке гремит.');await c.say('he','Я сказал: сердце. О, лавка! Зайдём?',0,1);
  if(await c.pick([['Сначала есть','лавка подождёт'],['Зайти в лавку','шапки, очки, футболки','pri']])===1){if(!c.store.seen.lavka){c.store.seen.lavka=1;c.pay(0,400)}await c.scene(()=>{c.hide();c.film();c.view('set',{set:'lavka',she:[-.6,0,.4,.72,.25],he:[.6,0,.3,.74,-.25],shift:-.045})});await c.say('he','Только посмотрим.');await c.say('she','Только посмотрим.','Смотреть');c.hide();await c.shop('lavka','Готово, идём');await c.scene(()=>c.view('set',{set:'lavka',she:[-.6,0,.4,.72,.25],he:[.6,0,.3,.74,-.25],shift:-.045}));await c.say('he','Посмотрели.');await c.say('she','Теперь мы местные.')}
  await c.say('she','Дышать можно? Воздух тёплый, как суп.');await c.say('he','Том-ям. Мы внутри том-яма.');await c.say('she','До концерта три дня. Успеем всё попробовать!','Идём');return{coins:100,win:'Мы прилетели!',say:'До ближайшего сугроба семь тысяч километров.'}},

 async cabin(c){await c.load('grill','tub','cabin');await remember(c,[['he','Фух. На улице жара, как от мангала.'],['she','А помнишь, как мы в апреле уехали в лес?'],['he','Тринадцатое апреля. Пять лет вместе. Лес, дом и тишина.']]);
  await c.scene(()=>{c.mem(1);c.film('13 апреля','Пять лет вместе');c.view('set',{set:'grill',she:[-.58,0,-.1,.76,.25],he:[.6,0,-.15,.78,-.2],shift:-.045})},1);
  await c.say('she','Смотри, какой домик!');await c.say('he','Это А-фрейм. По-модному: сканди-хаус.');await c.say('she','А шашлык у нас тоже сканди?');await c.say('he','Шашлык у нас нормальный.','К мангалу');
c.hide();X.pose=(dt,t)=>{drive(X.he,{ry:.1,lx:.25,w1:[.3,1.0+.12*Math.sin(t*2),.42],w0:[.12,.85,.45]},dt);drive(X.she,{ly:.3,lx:.15,...CHIN},dt)};c.film();const grilled=await c.game(bbq(c));c.ui.game();X.pose=(dt,t)=>{drive(X.he,{ry:.1,...UP},dt);drive(X.she,{ry:-.1,...UP},dt)};snd.cheer();cheer();confetti();c.big(grilled===3?'Шашлык удался!':grilled>1?'Почти всё съедобно!':'Будет пицца');await c.wait(1700);X.pose=null;if(grilled<2)await c.say('she','Угольки полезны. Наверное.');
  await c.say('she','Пять лет, а ты всё так же смотришь на мясо.');await c.say('he','На тебя я тоже так смотрю.');await c.say('she','Как на шашлык?');await c.say('he','Лучше. Шашлык я могу и не доесть.','А вечером…');
  const dry=await jacuzzi(c);let telly;await c.scene(()=>{dry();c.film();const g=c.ui.game(TVBOX,'tv');telly=makeTV(g.querySelector('canvas'));g.querySelector('#tvc').textContent='«Ходячие мертвецы»';setTimeout(()=>{const e=g.querySelector('#tvc');if(e)e.textContent=''},3000);X.L_=0;c.view('set',{set:'cabin',she:[-.6,.36,-.62,.7,.24],he:[.62,.36,-.65,.72,-.24],shift:.12,nosh:1});X.pose=tv;X.tel=telly});
  await c.say('she','Не ходи туда! Там зомби!');await c.say('he','Он тебя не слышит.');telly.boo();snd.no();snd.boom();c.ui.buzz('heavy');{let q=0;X.pose=(dt,t)=>{tv(dt,t);q+=dt;const a=Math.max(0,1-q*1.4);X.she.root.position.y+=.22*a;X.he.root.position.y+=.28*a;X.she.rig.to(0,-.2,1.12,.55);X.she.rig.to(1,.2,1.12,.55)}}await c.say('she','А-а-а! Я же говорила!');await c.say('he','Я тоже. Мысленно.');await c.say('she','Ещё серию?');await c.say('he','Ещё. Только сядь поближе.','Обнять');c.hide();
  X.pose=(dt,t)=>{telly.draw(dt);X.she.fear=X.he.fear=0;const s=.02*Math.sin(t*1.8);drive(X.she,{x:.02,y:.12,rz:-.05+s,ry:.5,ly:-.25,lz:-.13,lx:.04,w1:[.66,1.12,.12],w0:[.3,1.0,.2]},dt,4);drive(X.he,{x:-.03,y:.12,rz:.05+s,ry:-.5,ly:.25,lz:.13,lx:.04,w0:[-.62,1.06,.14],w1:[-.2,1.02,.22]},dt,4)};X.after=()=>{X.she.face(true,false);X.he.face(true,false)};snd.dreamy();c.hearts(9,44);await c.wait(3000);X.after=null;return{coins:80,win:'Пять лет вместе!',say:'Мясо съедено, зомби не прошли, плед один на двоих.',after:[['she','Да, хорошие были выходные.'],['he','И сейчас будут. Только денег наменяем.']]}},

 async money(c){await c.load('air','atm','city');await c.phu();const S=c.store,W=X.street.walk[0],first=!S.done.money&&!S.seen.stash&&S.rub<3500,real=first||S.rub>=3500,seen={};let k,cost,got=1000,place;c.clean(()=>{W.root.removeFromParent();X.street.run.add(W.root);W.root.rotation.order='YXZ'});
  const cat=(x,y,z,s,col)=>{scene.add(W.root);W.root.position.set(3.1+x,-.13+y,-8.4+z);W.root.scale.setScalar(s);W.root.rotation.set(0,-.15,0);W.angry=false;W.uRun.value.set(0,0);W.wear({head:{part:'c3',color:'#c8283c'},top:{part:'v',color:col}});W.shells(9);W.blink=2;return(dt,t)=>{W.blink-=dt;if(W.blink<-.12)W.blink=rnd(1.5,4);W.look(W.talk?.05*Math.sin(t*6):.02*Math.sin(t*2),.12*Math.sin(t*.8)-.1,.03*Math.sin(t*1.3));W.face(W.blink<0,W.talk?Math.sin(t*19)>-.1:true)}};
  const at={air(){c.view('set',{set:'air',she:[-.62,0,.75,.66,.65],he:[-.06,0,.2,.68,.55],shift:-.07,pan:.1});X.pose=cat(1.08,.12,-1.85,.9,'#2a4f96')},atm(){W.root.removeFromParent();c.view('set',{set:'atm',she:[-.75,0,.3,.72,.5],he:[1.75,0,.1,.74,-.4],shift:-.02,pan:.09})},city(){c.view('set',{set:'city',she:[-.62,0,.7,.66,.65],he:[-.06,0,.15,.68,.55],shift:-.07,pan:.1});X.pose=cat(.85,.12,-2.05,.9,'#2f8f66')}};
  await c.scene(()=>{at.air()},1);
  await c.say('she','Такси хочет баты. Манго хочет баты. А у нас?');if(first){await c.say('he',S.bat>0?'У нас горсть мелочи. И пять тысяч рублей. Моя заначка.':'А у нас пять тысяч рублей. Моя заначка.');S.seen.stash=1;c.pay(-5000,0);c.purse();snd.note();snd.win();await c.say('she','Какая ещё заначка?');await c.say('he','…Наша заначка.')}if(real)await c.say('he','Нужна тысяча бат. За деньги отвечаю я. Но решаешь ты.','Осмотримся');else await c.say('he','Туристы просят помочь: им нужна тысяча бат. Найдём хороший курс, и нам оставят чаевые.','Помогу');
  for(;;){c.hide();place=k=await M.choose(c.ui,c.w,seen);c.ui.game();seen.last=k;
   if(k==='air'){await c.scene(()=>{at.air()});await c.say('cat','Хэллоу, май фрэнд! Вери-вери гуд рейт! Тысяча бат, три пятьсот рублей!');seen.air=3500;await c.say('he','Зато никакой очереди. Интересно почему.',0,1);if(await c.pick([['Уйти','поищем лучше'],['Поменять','3\u00a0500 ₽','pri']])===0)continue;cost=3500;break}
   if(k==='atm'){await c.scene(()=>{at.atm()});await c.say('she','Карта UnionPay работает. Главное, внимательно читать экран.','К банкомату');c.hide();const r=await M.atm(c.ui,c.w);c.ui.game();if(!r){await c.say('he','Комиссия двести двадцать бат? Пойдём отсюда.');continue}seen.atm=r.cost;cost=r.cost;place=r.trap?'atmbad':'atm';snd.note();await(r.trap?c.say('he','С конверсией курс придумал сам банкомат. Надо было без неё.'):c.say('she','Без конверсии! Курс посчитал наш банк, так честнее.'));break}
   await c.scene(()=>{at.city()});await c.say('he','Двадцать минут пешком. По жаре. В шапке.');await c.say('she','Зато шаги.');await c.say('cat','Хэллоу, май фрэнд! Тысяча бат, две семьсот рублей! Ноу комишн!');seen.city=2700;await c.say('she','Вот это курс!',0,1);if(await c.pick([['Уйти','подумаем'],['Поменять','2\u00a0700 ₽','pri']])===0)continue;cost=2700;c.hide();
   {const a=await M.count(c.ui,c.w);c.ui.game();if(a.got){got=900;await c.say('he','Стой… тут девятьсот. Надо было пересчитать у окошка.')}else{W.angry=true;c.ui.buzz('medium');await c.say('cat','Ой-ой! Сорри-сорри, май фрэнд! Ван хандред мор!');c.hide();W.angry=false;await M.count2(c.ui,c.w);c.ui.game()}}break}
  let extra=0;c.hide();if(real){c.pay(cost,got);const rate=k==='air'?3.5:2.7,left=S.rub;extra=Math.max(0,Math.floor((k==='atm'?left/2.7-220:left/rate)/10)*10);if(extra<50)extra=0}snd.win();c.ui.buzz('success');c.purse();
  if(await M.result(c.ui,c.w,place,cost,extra)){c.pay(S.rub,extra);snd.note();snd.win();await c.wait(900)}c.ui.game();
  const tip={city:got===1000?150:80,atm:70,atmbad:40,air:30}[place];return{coins:real?(got===1000&&cost===2700?100:30):tip,win:cost===2700?'Лучший курс!':'Баты у нас!',say:real?`Теперь в кошельке ${M.fmt(S.bat)} бат. Можно выходить в город.`:`Нам оставили чаевые: ${tip} бат.`}},

 async concert(c){await c.load('stage');await remember(c,[['she','У меня в ушах до сих пор звенит. От счастья.'],['he','А помнишь, у нас был концерт потише? При свечах.'],['she','Девятнадцатое сентября. Ты боялся чихнуть!']]);
  await c.scene(()=>{c.mem(1);for(const q of [X.she,X.he])c.clean(blackTie(q,X.env));c.film('19 сентября','Концерт при свечах');c.view('set',{set:'stage',she:[-.55,.07,.35,.68,.24],he:[.57,.07,.3,.7,-.24],shift:-.02})},1);
  await c.say('she','Смотри, клавиши прямо на полу. Большие!');await c.say('he','Даже не думай.');await c.say('she','Я прыгаю «Джингл беллс», а ты дирижируешь.');await c.say('he','Новогоднюю? В сентябре?');await c.say('she','Мы хозяйственные. Всё запасаем заранее.');await c.say('he','…Палочку дайте.');await c.say('she','Нажимай на дорожку, когда нота дойдёт до золотой линии!','Играем');
  await c.scene(()=>{c.hide();c.film();c.view('set',{set:'stage',she:[-1.2,.07,.35,.44,.1],he:[1.2,.07,.35,.5,-.1],shift:-.31})});const r=await c.game(piano.play(c.ui)),p=r.hit/r.all;
  await c.scene(()=>{c.ui.game();c.view('set',{set:'stage',she:[-.55,.07,.35,.68,.24],he:[.57,.07,.3,.7,-.24],shift:-.02})});snd.cheer();cheer();confetti();await c.wait(1500);await c.say('he','Это всё дирижёр.');await c.say('she','Конечно, маэстро.');return{coins:Math.round(r.hit*2.2),win:['Как душевно!','Зал аплодирует!','Браво! На бис!'][p>.85?2:p>.5?1:0],say:`Ноты: ${r.hit} из ${r.all}`,after:[['he','Два концерта за год. Мы культурные.'],['she','Маэстро, ты стоишь на моей лапке.'],['he','Утром самолёт. К морю!']]}},

 async alarm(c){await c.load('room','roof');await c.garb();await c.props();await remember(c,[['she','Бах-бах. У меня до сих пор уши дрожат.'],['he','А помнишь ту ночь с сиреной?'],['she','Когда ты вышел в одном тапке?'],['he','Тапок был стратегический.']],'bg-roof');const see=()=>c.view('set',{set:'room',...PAIR(),mood:'dark'});snd.prepClip('alarm','siren','allclear');await c.scene(()=>{c.mem(1);c.film('Одна ночь 2026 года','Ночная тревога');c.dim(.62);see();X.she.sleep=X.he.sleep=0});
  await c.say('she','Спокойной ночи.');await c.say('he','Спокойной. Завтра рано вставать.','Спать');c.hide();X.she.sleep=X.he.sleep=1;c.dim(.78);const zz=setInterval(()=>{snd.snore((Math.random()*2)|0);c.zz()},900);c.clean(()=>clearInterval(zz));await c.wait(3000);clearInterval(zz);
  const ann=snd.clip('alarm',{v:1.15});c.clean(ann);c.alarm(true);c.ui.buzz('heavy');await c.wait(1300);X.she.sleep=X.he.sleep=0;c.dim(.45);X.pose=(dt,t)=>{drive(X.she,{ly:.4,lx:-.2,...CHIN},dt);drive(X.he,{ly:-.3,lx:-.25,h0:[-.5,1.3,.2],h1:[.5,1.3,.2]},dt)};await c.nap(snd.on?8200:3200,'Нажми, чтобы проснуться');ann(.12);await c.say('he','Опять?!');await c.say('she','В жизни мы идём в коридор, подальше от окон, и ждём отбоя.');await c.say('he','А во сне?');await c.say('she','А во сне у нас снегомёт!','В строй!');c.alarm(false);
  const mil={head:{part:'mil'},top:{part:'m'}},form=()=>{for(const q of[X.she,X.he]){q.wear(mil);q.stern=1}};c.clean(()=>{X.she.stern=X.he.stern=0;c.dress()});const hum=snd.clip('siren',{v:.2,loop:1});c.clean(hum);
  await c.scene(()=>{c.hide();c.dim(0);c.view('set',{set:'roof',she:[-.66,0,.4,.8,.3],he:[.68,0,.35,.82,-.3],shift:-.02});form();X.pose=(dt,t)=>{drive(X.she,{h0:[-.42,.5,.1],h1:[.42,1.52,.18]},dt);drive(X.he,{h0:[-.42,.5,.1],h1:[.42,.5,.1]},dt)}});
  await c.say('he','Рядовой Куки! Доложите обстановку!');await c.say('she','Почему это рядовой? Я генерал.');await c.say('he','Виноват, товарищ генерал! Дроны на подлёте!');await c.say('she','Снегомёт к бою. Бронированных сбиваем… друг другом.');await c.say('he','Чем?!','К бою!');
  await c.scene(()=>{c.hide();c.view('set',{set:'roof',she:[-.95,0,.5,.62,.3],he:[.95,0,.5,.64,-.3],shift:.13});form()});X.flew=0;const r=await c.game(sky.play(c.ui)),nf=X.flew;hum(1);await c.wait(3200);
  await c.scene(()=>{c.ui.game();c.view('set',{set:'roof',she:[-.66,0,.4,.8,.3],he:[.68,0,.35,.82,-.3],shift:-.02});form();X.pose=(dt)=>{drive(X.she,{h0:[-.42,.5,.1],h1:[.4,1.55,.2]},dt);drive(X.he,{h0:[-.42,.5,.1],h1:[.4,1.55,.2]},dt)}});await c.say('she','Служу котикам и сну.');await c.say('he',nf?`Меня кинули ${nf} ${nf%10===1&&nf%100!==11?'раз':nf%10>1&&nf%10<5&&(nf%100<12||nf%100>14)?'раза':'раз'}. Я считал.`:'Меня ни разу не кинули. Даже обидно.');return{coins:60+r.score*4,win:'Отбой! Спим дальше',say:`Сбито: ${r.score}. Огни в городе горят.`,after:[['she','Хорошо, что дроны были во сне.'],['he','А спина болит по-настоящему.'],['she','Значит, едем на Карон! Новый год встретим у самой воды.']]}},

 async office(c){await c.load('office');await c.props();await remember(c,[['she','Какой закат! Вот бы лак такого цвета.'],['he','А помнишь, как мы собирали твой кабинет?'],['she','Ноябрь. Пустая комната и гора коробок!']]);
  await c.scene(()=>{c.mem(1);c.film('Ноябрь','Твой кабинет');c.view('set',{set:'office',she:[-1,0,2.2,.82,.2],he:[1,0,2.2,.84,-.2],shift:0})},1);await c.say('she','Тут будет стол, тут тумба, а сюда пушистый ковёр!');await c.say('he','А где мебель?');await c.say('she','В коробках. В разобранном виде.');await c.say('he','…Отвёртку дай.','Собираем');
  c.hide();c.film();await c.game(office.play(c.ui));await c.say('she','Мой кабинет. Настоящий!');await c.say('he','И ни одной лишней детали. Почти.');await c.say('she','Садись. Будешь первым клиентом.','Садимся');await nails(c);return{coins:140,win:'Кабинет открыт!',say:'Первый клиент доволен. Держит шашлык красиво.',after:[['he','Френч, кстати, до сих пор держится.'],['she','Мастер хороший. Ой, темнеет уже.'],['he','Ещё пять минут посидим. И за стол.']]}},

 async plane(c){return plane(c)},
 async phone(c){return phone(c,remember)},
 async shop(c){return shop(c)},
 async sea(c){return sea(c,remember)},
 async bday(c){return bday(c,remember)},
 async wheel(c){await c.load('air','lavka');await c.scene(()=>{c.film('Бангкок','Утро после концерта','6 декабря');spot(c,'cabin')});await c.say('she','Концерт был. Теперь по плану лежать.');await c.say('he','Лететь час двадцать. Даже поспать не успею.');await c.say('she','Ты уже спишь.');await c.say('he','Это разминка.','На Пхукет!');await c.globe({stops:['bkk','hkt'],near:1,top:'Летим на Пхукет'});return wheel(c)},
 async range(c){return range(c)},
 async series(c){return series(c,remember)},

 async bike(c){await c.load('bar');await c.phu();snd.prep();let d;await c.scene(()=>{c.purse(1);d=ride.deal()});d=await c.game(d);if(!d)throw c.STOP;c.pay(0,-Math.min(d.price,c.store.bat));let res;await c.scene(()=>{ride.stop();c.purse(-1);$('snd').hidden=true;$('hud').hidden=false;res=ride.race(d)});res=await c.game(res);
  await c.scene(()=>{ride.stop();$('hud').hidden=true;c.ui.hint();$('snd').hidden=false;c.view('set',{set:'bar',...PAIR(.84,.1),shift:0})});await c.say('she','Доехали! Живые!');await c.say('he','Половину дороги я не ехал, а бежал. За байком.');await c.say('she','Бежал ты, а спина болит у меня. От волнения.');await c.say('he','Ладно. С меня массаж. Ровно час, я засеку.');if(res.apple)await c.say('she','А сертификат на Золотое Яблоко у меня!');return{coins:res.coins,coupon:'c2',extra:res.apple?'c5':0,win:'Карон!',say:'Куки ехала, Монстрик бежал, таксист поседел.'}},

 final:playAlbum
};
// смотрят сериал: свет экрана дрожит, лапы у мордочек, брови домиком
const tv=(dt,t)=>{if(X.tel)X.tel.draw(dt);const f=.9+.1*Math.sin(t*7)*Math.sin(t*3.1);X.L[1].intensity=1.5*f;X.she.fear=X.he.fear=1;drive(X.she,{ly:.12,lx:-.1,rz:.012*Math.sin(t*31),h0:[-.2,1.04,.56],h1:[.2,1.04,.56]},dt);drive(X.he,{ly:-.12,lx:-.1,rz:.012*Math.sin(t*29+1),h0:[-.2,1.02,.56],h1:[.2,1.02,.56]},dt)};
// кофе: берут двумя лапами, пьют, в стакане убывает, на мордочке пенка
async function cafe(c,a,b){const A=drink(a,'#f4e8d8'),B=drink(b,'#c8384a'),D=[{g:A,q:X.she,x:-.46,s:1,l:1},{g:B,q:X.he,x:.47,s:-1,l:1}],ms=[];for(const d of D){d.g.scale.setScalar(.92);d.t=-1;d.y=TOP;d.z=.34;d.cl=0;d.g.position.copy(W(d.x,d.y,d.z))}c.clean(()=>{for(const d of D)scene.remove(d.g);ms.forEach(m=>m.removeFromParent())});snd.clink();c.ui.buzz('light');
  let clk=0;X.pose=(dt,t)=>{D.forEach((d,i)=>{const q=d.q,s=d.s;if(d.t>=0)d.t+=dt;const T0=d.t,up=T0<0?0:sm(.45,1.15,T0)*(1-sm(2.75,3.4,T0)),dr=T0<0?0:sm(1.15,1.45,T0)*(1-sm(2.45,2.75,T0)),near=clk>0?1:T0>=0&&T0<3.7?1:.0,lip=q.HD.localToWorld(V(...heroShape(q).mouth)),mx=lip.x-3.1,my=lip.y+.13,mz=lip.z+8.4,h=d.g.userData.mouth*.92;if(clk>0){const e=Math.sin(cl(clk/1.3)*Math.PI);d.g.position.copy(W(mix(d.x,s*-.16,e),d.y+.42*e,d.z+.05*e));d.g.rotation.set(0,0,-s*.22*e)}else{const tl=-.62*dr;d.g.position.copy(W(mix(d.x,mx,up),mix(d.y,my-h*Math.cos(tl)+.02,up),mix(d.z,mz-h*Math.sin(tl)*1.0+.05,up)));d.g.rotation.set(tl,0,0)}
     if(dr>.5){d.l=Math.max(d.lo||0,d.l-dt*.3);d.g.userData.level(d.l);if(!d.sn){d.sn=1;snd.sip()}}if(T0>2.8&&!d.m){d.m=1;const f={cap:'#fff4e2',mat:'#b8d890',coc:'#e8c8b0'}[[a,b][i]]||'#fff6ea';const u=moustache(q,f);ms.push(u)}
     const p=d.g.position,o={...SIT,ry:-s*.0,ly:up>.3?0:.32*s*(T0<0?1:.3),lx:up*.02-.16*dr};if(!near){o.h0=[-.4,.66,.5];o.h1=[.4,.66,.5]}drive(q,o,dt,9);if(near&&!(q.cheer>0)){const k=[a,b][i],tall=k==='ice'||k==='mat';for(const s of[-1,1])reach(q,s<0?0:1,d.g,{at:[0,tall?.26:k==='hal'?.2:.16,0],n:[-s,0,-.55],r:tall?.155:k==='hal'?.15:.2,free:1})}});clk=Math.max(0,clk-dt)};
  X.after=()=>D.forEach(d=>{if(d.t>1.1&&d.t<2.8)d.q.face(true,false)});
  const sip=async i=>{D[i].t=0;D[i].sn=0;D[i].lo=Math.max(.15,D[i].l-.4);while(D[i].t<3.42)await c.wait(35);D[i].t=-1};
  // бумажные карточки с именами у чашек
  const tag=(s,x,r)=>{const v=document.createElement('canvas');v.width=300;v.height=110;const k=v.getContext('2d');k.fillStyle='#fffaf0';k.fillRect(0,0,300,110);k.strokeStyle='#c8a878';k.lineWidth=6;k.strokeRect(8,8,284,94);k.fillStyle='#4a2a1c';k.font='700 46px Onest,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(s,150,58,264);const u=new T.CanvasTexture(v);u.colorSpace=T.SRGBColorSpace;const o=new T.Mesh(new T.PlaneGeometry(.5,.183),new T.MeshBasicMaterial({map:u,toneMapped:false}));o.position.copy(W(x,TOP+.1,.98));o.rotation.set(-.2,r,0);scene.add(o);ms.push(o)};tag('МИНИСТР',.38,-.12);tag('КУКИ',-.4,.12);
  await c.wait(350);await c.say('she','Ваш кофе, господин Министр!');
  c.hide();await sip(0);await sip(1);
  await c.say('he','Куки, у тебя усы!');
  await c.say('she','У тебя тоже. Чокаемся?');
  c.hide();clk=1.3;await c.wait(620);snd.clink();burst(3.1,1.15,-7.7,16,{c:GOLD,s:1.6,up:1.8});c.ui.buzz('medium');while(clk>0)await c.wait(35);await c.wait(350);X.after=null}
