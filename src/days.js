// Всё содержание календаря в одном месте. Репозиторий открытый: личное сюда не писать.
export const TITLE=['Сабай-сабай','новогоднее путешествие'];
export const TEST_ALL_OPEN=true; // true: на время проверки все письма открыты. Перед подарком поставить false
export const DAYS=[
  {id:'d31',date:'31 декабря',short:'31 дек.',at:[2026,11,31],stamp:'palm',tint:'coral',title:'С\u00a0наступающим!',
   text:['Последний день года, а мы улетаем туда, где тепло. Пусть всё тяжёлое останется в старом году, оно не прошло по весу багажа.','В конверте деньги на дорогу. Только в Таиланде нужны баты, так что первым делом идём в обменник.'],
   gift:{rub:5000},game:'exchange',go:'В обменник'},
  {id:'d01',date:'1 января',short:'1 янв.',at:[2027,0,1],stamp:'she',tint:'teal',title:'С\u00a0Новым годом!',
   text:['Желаю тебе лёгкого года: чтобы получалось с первого раза, а если со второго, то весело.','До нашего пляжа нет дороги, зато есть летающая доска. Я уже на берегу, держу для тебя купон.'],
   game:'flight',go:'Полетели'},
  {id:'d02',date:'2 января',short:'2 янв.',at:[2027,0,2],stamp:'bar',tint:'sun',title:'День без будильника',
   text:['Сегодня можно никуда не торопиться. Завтракать долго, смеяться громко и не искать телефон.','Пусть таких дней в этом году будет больше, чем в прошлом.']},
  {id:'d03',date:'3 января',short:'3 янв.',at:[2027,0,3],stamp:'he',tint:'lilac',title:'На память',
   text:['Пусть этот год соберёт полный чемодан хороших историй: про море, про дорогу и про нас.','А я помогу его донести.']}];
export const COUPONS=[
  {id:'c1',n:1,title:'Тестовый купон',text:'За обмен денег. Здесь будет награда.',from:'Обменник, 31 декабря'},
  {id:'c2',n:2,title:'Тестовый купон',text:'За полёт к берегу. Здесь будет награда.',from:'Полёт к берегу, 1 января'},
  {id:'c3',n:3,title:'Купон из лавки',text:'Куплен за баты. Здесь будет награда.',price:1500},
  {id:'c4',n:4,title:'Большой купон',text:'Куплен за баты. Здесь будет награда побольше.',price:3000}];
export const GAMES={exchange:{name:'Обменник',about:'Посчитай, сколько бат отдать за рубли',day:'d31',cover:'cover-exchange'},flight:{name:'Полёт к берегу',about:'Тапай по экрану и пролетай между скалами',day:'d01',cover:'cover-flight'}};

// Гардероб. part: какая часть модели, color: во что красим
export const SLOTS=[['glasses','Очки'],['head','На голову'],['top','Одежда'],['shoes','Обувь']];
export const ITEMS=[
  {id:'avi',slot:'glasses',part:'g1',name:'Авиаторы',price:250},{id:'love',slot:'glasses',part:'g2',name:'Сердечки',price:400},
  {id:'flower',slot:'head',part:'fl',name:'Цветок',price:0},{id:'cap',slot:'head',part:'c1',color:'#ff5a5f',name:'Кепка',price:350},{id:'capb',slot:'head',part:'c1',color:'#2f7fd6',name:'Синяя кепка',price:350},{id:'straw',slot:'head',part:'c2',name:'Шляпка',price:500},
  {id:'vteal',slot:'top',part:'v',color:'#14b8b0',name:'Жилетка у моря',price:0},{id:'vcoral',slot:'top',part:'v',color:'#ff6d5a',name:'Коралловая',price:0},{id:'vsun',slot:'top',part:'v',color:'#ffc02e',name:'Солнечная',price:300},{id:'twhite',slot:'top',part:'t',color:'#fff6ea',name:'Футболка',price:450},{id:'tnight',slot:'top',part:'t',color:'#4b4fb0',name:'Ночная футболка',price:450},
  {id:'kred',slot:'shoes',part:'s',color:'#ff4f55',name:'Красные кеды',price:400},{id:'kwhite',slot:'shoes',part:'s',color:'#fff8f0',name:'Белые кеды',price:400}];
export const WEAR={she:{head:'flower',top:'vteal'},he:{glasses:'avi',top:'vcoral'}};
