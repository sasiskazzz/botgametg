// Всё содержание в одном месте. Репозиторий открытый: личное сюда не писать.
export const TITLE=['Наш 2026','история одного года'], HERO={she:'Рыжик',he:'Монстрик',cat:'Кассир',thai:'Инструктор',stew:'Стюардесса',mum:'Мама',sis:'Сестрёнка',pal:'Подруга'};
export const TEST=1; // 1: на время проверки на карте есть кнопки «открыто всё» и «начать заново». Перед подарком поставить 0
// Точки на карте по порядку. letter — письмо дня, go — сцена или игра, mem — открытка в альбоме, soon — ещё готовится
// Остановки по порядку. side: L — воспоминание, R — дорога на Пхукет; mem — открытка в альбоме, soon — ещё готовится
export const NODES=[
  {id:'photo',side:'L',icon:'cam',name:'Фотосессия',sub:'14 февраля',mem:'a-photo',text:'Пульт от камеры был у нас в руках, поэтому все кадры мы сняли сами. Половина из них смешные.'},
  {id:'coffee',side:'L',icon:'cup',name:'Кофейня',sub:'14 февраля',mem:'a-coffee',text:'После съёмки пошли пить кофе и просидели до темноты. Одна помпа ванили, как всегда.'},
  {id:'bag',side:'R',icon:'bag',name:'Собери чемодан',sub:'Сборы'},
  {id:'plane',side:'R',icon:'plane',name:'Самолёт',sub:'Десять часов рядом',soon:1},
  {id:'bkk',side:'R',icon:'hat',name:'Бангкок',sub:'Прилёт и лавка'},
  {id:'cabin',side:'L',icon:'home',name:'Пять лет вместе',sub:'13 апреля',mem:'m2',text:'А-фрейм за городом, мангал, горячая купель под звёздами и сериал до ночи.'},
  {id:'money',side:'R',icon:'coin',name:'Где взять баты',sub:'Обмен'},
  {id:'phone',side:'L',icon:'phone',name:'Новый телефон',sub:'Июнь',mem:'m3',soon:1,text:'Был пятнадцатый, стал семнадцатый. Первым делом проверили, как он снимает нас.'},
  {id:'shop',side:'R',icon:'cart',name:'Шопинг',sub:'Сэндвичи и костюм',soon:1},
  {id:'sea',side:'L',icon:'sea',name:'Калининград',sub:'1 июля, вчетвером',mem:'m4',soon:1,text:'Море, черепичные крыши и ветер, который всё время поправлял причёску.'},
  {id:'bday',side:'L',icon:'cake',name:'День рождения',sub:'11 сентября',soon:1},
  {id:'range',side:'R',icon:'aim',name:'Стрельбище',sub:'Пиу-пиу',soon:1},
  {id:'concert',side:'L',icon:'note',name:'Концерт при свечах',sub:'19 сентября',mem:'a-concert',text:'Сотни свечей, темнота и музыка, которую знаешь наизусть.'},
  {id:'padel',side:'L',icon:'ball',name:'Сюрприз: падл',sub:'19 октября',soon:1},
  {id:'office',side:'L',icon:'nail',name:'Твой кабинет',sub:'Ноябрь',mem:'a-office',text:'Стол, лампа, тумба и мягкий стул. Каждую вещь собрали вдвоём.'},
  {id:'bike',side:'R',icon:'bike',name:'Байк до Карона',sub:'Гонка'},
  {id:'alarm',side:'L',icon:'bell',name:'Ночная тревога',sub:'Одна из ночей'},
  {id:'series',side:'L',icon:'tv',name:'Ходячие мертвецы',sub:'Вечера',mem:'m6',soon:1,text:'Один плед, одно ведро попкорна и общий договор: дальше без меня не смотреть.'},
  {id:'final',side:'R',icon:'heart',name:'У моря',sub:'Новый год'}];
export const COUPONS=[
  {id:'c1',n:1,title:'Вкусно — и точка',text:'Один поход за всем, что захочется. Без вопросов про вторую картошку.'},
  {id:'c2',n:2,title:'Массаж на час',text:'Ровно шестьдесят минут. Продлить можно по договорённости.'},
  {id:'c5',n:3,title:'Золотое Яблоко, 1000 ₽',text:'На всё, что пахнет, блестит или увлажняет.'},
  {id:'c3',n:4,title:'Завтрак в постель',text:'В любой выходной. Меню выбираешь ты.',price:1500},
  {id:'c4',n:5,title:'Одно желание',text:'Любое, какое придумаешь. Действует весь 2027 год.',price:3000}];

// Чемодан: размер в клетках, чьё, нужно ли; say — что скажут, когда вещь положат
export const BAG=[
  {id:'docs',w:1,h:1,of:'she',must:1,name:'Документы',say:[['he','Документы… точно. Ты молодец.']]},
  {id:'ring',w:2,h:2,of:'she',must:1,name:'Надувной круг',say:[['he','Круг?! Он же полчемодана займёт!'],['she','Потом сам в нём плавать будешь.']]},
  {id:'money',w:1,h:1,of:'he',must:1,name:'Деньги',say:[['he','Деньги на мне. Это самое важное.']]},
  {id:'cosm',w:2,h:1,of:'she',must:1,name:'Косметика',say:[['he','Там же море. Зачем столько крема?'],['she','Это уход. С уходом не спорят.']]},
  {id:'dress',w:2,h:2,of:'she',name:'Платье',say:[['he','Ещё одно платье?'],['she','Это первое. Остальные потом.']]},
  {id:'shirts',w:2,h:2,of:'he',name:'Рубашки',say:[['she','Три одинаковые рубашки?'],['he','Это называется стиль.']]},
  {id:'food',w:2,h:2,of:'she',must:1,name:'Еда в дорогу',say:[['he','Нас же в самолёте покормят!'],['she','Ты первый и попросишь.']]},
  {id:'coat',w:3,h:2,of:'he',bad:1,name:'Пуховик',say:[['she','Пуховик? На Пхукет?'],['he','А вдруг там кондиционер.']]},
  {id:'swim',w:2,h:1,of:'she',must:1,name:'Купальники',say:[['she','Вот это точно пригодится.']]},
  {id:'cream',w:1,h:2,of:'she',must:1,name:'Крем от солнца',say:[['he','Я не сгораю.'],['she','Ага. Каждый раз.']]},
  {id:'skates',w:2,h:2,of:'he',bad:1,name:'Коньки',say:[['she','Коньки?!'],['he','Новый год же.']]},
  {id:'charge',w:1,h:1,of:'he',must:1,name:'Зарядка',say:[['he','Без зарядки не будет фоток.']]},
  {id:'flip',w:2,h:1,of:'he',name:'Шлёпки',say:[['he','Парадная обувь.']]},
  {id:'aid',w:2,h:1,of:'she',name:'Аптечка',say:[['he','Зачем аптечка?'],['she','Чтобы не пригодилась.']]},
  {id:'pot',w:2,h:2,of:'he',bad:1,name:'Кастрюля',say:[['she','Положи. Кастрюлю. На место.']]}];

// Гардероб. part: какая часть модели, color: во что красим
export const SLOTS=[['head','Шапки'],['neck','Шарфы'],['glasses','Очки'],['top','Одежда'],['shoes','Обувь']];
export const ITEMS=[
  {id:'santa',slot:'head',part:'c3',color:'#c8283c',name:'Новогодний колпак',price:0},{id:'santag',slot:'head',part:'c3',color:'#1f7a55',name:'Колпак эльфа',price:0},{id:'flower',slot:'head',part:'fl',name:'Цветок',price:0},{id:'cap',slot:'head',part:'c1',color:'#d8404a',name:'Кепка',price:350},{id:'capb',slot:'head',part:'c1',color:'#2f6fb8',name:'Синяя кепка',price:350},{id:'straw',slot:'head',part:'c2',name:'Шляпка',price:500},
  {id:'sred',slot:'neck',part:'n',color:'#c8283c',name:'Красный шарф',price:0},{id:'sgreen',slot:'neck',part:'n',color:'#1f7a55',name:'Зелёный шарф',price:0},{id:'sblue',slot:'neck',part:'n',color:'#3a5fb0',name:'Синий шарф',price:250},
  {id:'avi',slot:'glasses',part:'g1',name:'Авиаторы',price:250},{id:'love',slot:'glasses',part:'g2',name:'Сердечки',price:400},
  {id:'vteal',slot:'top',part:'v',color:'#14b8b0',name:'Жилетка у моря',price:0},{id:'vcoral',slot:'top',part:'v',color:'#ff6d5a',name:'Коралловая',price:0},{id:'vsun',slot:'top',part:'v',color:'#ffc02e',name:'Солнечная',price:300},{id:'twhite',slot:'top',part:'t',color:'#fff6ea',name:'Футболка',price:450},{id:'tnight',slot:'top',part:'t',color:'#4b4fb0',name:'Ночная футболка',price:450},
  {id:'suit',slot:'top',part:'k',only:1,name:'Костюм с полосками',price:0},
  {id:'kred',slot:'shoes',part:'s',color:'#d8404a',name:'Красные кеды',price:400},{id:'kwhite',slot:'shoes',part:'s',color:'#fff8f0',name:'Белые кеды',price:400}];
export const WEAR={she:{head:'santa',neck:'sred',top:'vteal'},he:{head:'santag',neck:'sgreen',top:'vcoral'}};
