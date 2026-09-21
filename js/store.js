/* ════════════════════════════════════════════════════════════════
   РАКУРС · Общее хранилище (store.js)
   Единый источник правды для товаров и мастер-классов.
   Подключается админкой (admin.html), каталогом (catalog.html)
   и страницей мастер-классов (courses.html).
   Данные хранятся в localStorage под ключом lep_store_v1.
   Админка пишет — витрина читает.
═══════════════════════════════════════════════════════════════════ */
(function (global) {
  const KEY = 'lep_store_v1';

  /* ═══ БЭКЕНД ЗАЯВОК ═══════════════════════════════════════════════
     Заявки уходят в Telegram-бот + Google Таблицу через Google Apps Script.
     1. Разверните backend/Code.gs (см. backend/SETUP.md).
     2. Полученную ссылку «/exec» вставьте в BACKEND_URL ниже.
     Пока URL пустой — заявки только сохраняются локально (для админки). */
  const BACKEND_URL = 'https://script.google.com/macros/s/AKfycbz3oAdCatRUBxxofDP7UQVFo1yUNgd5PeFOFOwwqhZPuHQqSTjobV4dgYOJnJMPU1H-/exec';            // напр. 'https://script.google.com/macros/s/AKfyc.../exec'
  const BACKEND_SECRET = '';         // если задали SHARED_SECRET в Code.gs — впишите тот же текст

  function sendToBackend(app){
    if (!BACKEND_URL) return;
    try {
      const payload = Object.assign({}, app, {
        secret: BACKEND_SECRET,
        source: (typeof location !== 'undefined' ? location.pathname.split('/').pop() : '') || 'site',
      });
      fetch(BACKEND_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      }).catch(function(err){ console.warn('LepStore: заявка не доставлена на бэкенд', err); });
    } catch(e){ console.warn('LepStore: ошибка отправки на бэкенд', e); }
  }

  /* ─── Почты администраторов: вход с такой почтой ведёт в админ-панель ─── */
  const ADMIN_EMAILS = ['usachev-artem@bk.ru'];

  /* ─── ТАКСОНОМИЯ ФИЛЬТРОВ (общая для админки и каталога) ───
     categories редактируются в админке («Категории») и сохраняются в хранилище. */
  const FILTERS = {
    // value — то, что хранится в товаре (cat); pill — подпись во множественном числе в каталоге
    categories: [
      { value: 'Авторский букет', pill: 'Авторские букеты' },
      { value: 'Готовый букет',  pill: 'Готовые букеты' },
      { value: 'Монобукет',      pill: 'Монобукеты' },
      { value: 'Цветы в коробке', pill: 'В коробке' },
      { value: 'Цветы в корзине', pill: 'В корзине' },
      { value: 'Комнатные растения', pill: 'Комнатные растения' },
      { value: 'Сухоцветы',      pill: 'Сухоцветы' },
      { value: 'Подарок',        pill: 'Подарки' },
    ],
    colors: [
      { value: 'Розовый',   clr: '#ff7095' },
      { value: 'Красный',   clr: '#d62828' },
      { value: 'Белый',     clr: '#fbfaf8', border: true },
      { value: 'Жёлтый',    clr: '#f4c542' },
      { value: 'Сиреневый', clr: '#8a4d8a' },
      { value: 'Зелёный',   clr: '#4a8a52' },
      { value: 'Синий',     clr: '#2d5d8a' },
      { value: 'Бежевый',   clr: '#d4a574' },
      { value: 'Чёрный',    clr: '#1a1a1a' },
      { value: 'Микс',      clr: 'linear-gradient(135deg, #c1b7a3 0%, #ab9481 50%, #7d6e53 100%)' },
    ],
    occasions: ['Без повода','День рождения','Романтика','Свадьба','8 марта','14 февраля','Выписка','1 сентября','Юбилей','Извинения'],
    sizes: [
      { value: 'S', label: 'S · 15-25 см' },
      { value: 'M', label: 'M · 25-40 см' },
      { value: 'L', label: 'L · 40-60 см' },
      { value: 'XL', label: 'XL · 60+ см' },
    ],
    flowers: ['Розы','Пионы','Тюльпаны','Эустома','Хризантемы','Ранункулюсы','Орхидеи','Лилии','Гипсофила','Альстромерия'],
    styles: ['Классический','Романтичный','Минимализм','Полевой','Бохо','Винтаж'],
  };

  /* ─── КАНОНИЧЕСКИЙ СИД ТОВАРОВ ───
     photos: массив CSS-значений background (градиент-заглушка или url('data:...')).
     sizeCode: S/M/L/XL для фильтра размера. color/occasions/flowers/style — для фильтров. */
  const PG = {
    pink:'linear-gradient(135deg,#f4f2f0 0%,#d0c8b8 100%)', blush:'linear-gradient(135deg,#f0eeea 0%,#d0c8b8 100%)',
    peony:'linear-gradient(135deg,#edeae7 0%,#c6b6aa 100%)', dark:'linear-gradient(135deg,#1a1a1a 0%,#36352e 100%)',
    field:'linear-gradient(135deg,#e8e4e0 0%,#b7a393 100%)', lilac:'linear-gradient(135deg,#e3e0da 0%,#b0a288 100%)',
    candle:'linear-gradient(135deg,#f2f0ed 0%,#cbc2b2 100%)', silk:'linear-gradient(135deg,#f9f8f6 0%,#e3dfd9 100%)',
    box:'linear-gradient(135deg,#f4f2f0 0%,#b8ac95 100%)', eust:'linear-gradient(135deg,#ebe9e5 0%,#bcaf9a 100%)',
    whisper:'linear-gradient(135deg,#e8e6e0 0%,#bbaf99 100%)',
  };
  function p2(a,b){ return [a,b]; }

  const SEED_PRODUCTS = [
    { id:'p1', name:'Розовый рассвет', cat:'Авторский букет', price:7565, oldPrice:8900, badge:'−15%', badgeClass:'pink',
      photos:[PG.pink,'linear-gradient(135deg,#edebe6 0%,#d0c8b8 100%)','linear-gradient(180deg,#f9f8f6 0%,#d3cbbd 100%)'], letter:'A',
      sku:'LP-101', stock:18, status:'active', sold:142, rating:4.9, reviews:142,
      composition:[{name:'Пион',variety:'Sarah Bernhardt',qty:5,unit:'шт',desc:'Нежно-розовые крупные бутоны диаметром 12–14 см. Привезены с фермы в Нидерландах.'},{name:'Роза',variety:'кустовая',qty:7,unit:'шт',desc:'Кустовые розы сорта Pink Mondial. Стебель 40 см, обильное ветвление.'},{name:'Эустома',variety:'розовая',qty:5,unit:'шт',desc:'Нежные махровые цветы пыльно-розового оттенка. Долго стоят в букете.'},{name:'Ранункулюс',variety:'персиковый',qty:4,unit:'шт',desc:'Сезонные ранункулюсы из Нидерландов. Многослойные бутоны, акцент букета.'},{name:'Гипсофила',qty:3,unit:'ветки',desc:'Воздушная белая гипсофила добавляет лёгкость композиции.'},{name:'Эвкалипт',variety:'+ питтоспорум',qty:0,unit:'',desc:'Декоративная зелень для фактуры и объёма. Естественный серебристо-зелёный оттенок.'}], size:'M · 28×35 см', sizeCode:'M',
      color:'Розовый', occasions:['День рождения','Романтика'], flowers:['Пионы','Розы','Эустома'], style:'Романтичный',
      desc:'Воздушный букет из розовых пионов, сортовых роз и эустомы. Каждый стебель отбирается флористом вручную.' },
    { id:'p2', name:'Пионы · 25 шт', cat:'Монобукет', price:5200,
      photos:[PG.peony,'linear-gradient(135deg,#dfd9d5 0%,#b49e8e 100%)','linear-gradient(135deg,#dbd4cf 0%,#b49e8e 100%)'], letter:'P',
      sku:'LP-102', stock:7, status:'active', sold:89, rating:4.8, reviews:89,
      composition:[{name:'Пион',variety:'Sarah Bernhardt',qty:25,unit:'шт'}], size:'L · 40×45 см', sizeCode:'L',
      color:'Розовый', occasions:['Без повода','Юбилей'], flowers:['Пионы'], style:'Классический',
      desc:'25 свежих пионов сорта Sarah Bernhardt. Классический монобукет в крафтовой упаковке.' },
    { id:'p3', name:'Полуночные розы', cat:'Цветы в коробке', price:12400, badge:'Хит', featured:true, ribbon:'Хит продаж', ribbonSub:'Заказывают чаще всех',
      photos:[PG.dark,'linear-gradient(135deg,#26251e 0%,#3d3c2d 100%)','linear-gradient(135deg,#181712 0%,#26251c 100%)'], letter:'M',
      sku:'LP-103', stock:4, status:'active', sold:64, rating:5.0, reviews:64,
      composition:[{name:'Роза',variety:'чёрная',qty:51,unit:'шт'}], size:'L · 35 см', sizeCode:'L',
      color:'Чёрный', occasions:['Романтика','Извинения'], flowers:['Розы'], style:'Минимализм',
      desc:'51 чёрная роза премиум-сорта в матовой шляпной коробке. Эффектный подарок с серьёзным характером.' },
    { id:'p4', name:'Розовое облако', cat:'Готовый букет', price:3800,
      photos:[PG.blush,'linear-gradient(135deg,#ebe9e4 0%,#c8bfac 100%)','linear-gradient(180deg,#f6f5f3 0%,#dad5cd 100%)'], letter:'R',
      sku:'LP-104', stock:24, status:'active', sold:213, rating:4.7, reviews:213,
      composition:[{name:'Роза',qty:15,unit:'шт'},{name:'Гипсофила',qty:3,unit:'ветки'},{name:'Эвкалипт',qty:2,unit:'ветки'}], size:'S · 22×28 см', sizeCode:'S',
      color:'Розовый', occasions:['Без повода','День рождения'], flowers:['Розы','Гипсофила'], style:'Романтичный',
      desc:'Лёгкий пастельный букет для повседневности — розовая гамма, гипсофила и эвкалипт.' },
    { id:'p5', name:'Полевая нежность', cat:'Цветы в корзине', price:6400,
      photos:["url('img/romashki.jpg')",'linear-gradient(135deg,#e0dad5 0%,#a9917e 100%)','linear-gradient(135deg,#e9e6e2 0%,#b7a393 100%)'], letter:'F',
      sku:'LP-105', stock:9, status:'active', sold:56, rating:4.6, reviews:56,
      composition:[{name:'Ромашка',qty:12,unit:'шт'},{name:'Василёк',qty:8,unit:'шт'},{name:'Лаванда',qty:5,unit:'веток'}], size:'M · 30×35 см', sizeCode:'M',
      color:'Микс', occasions:['Без повода'], flowers:['Альстромерия'], style:'Полевой',
      desc:'Полевая композиция в плетёной корзине — летнее настроение круглый год.' },
    { id:'p6', name:'Сирень и пион', cat:'Авторский букет', price:9200, badge:'Новинка', badgeClass:'pink', isNew:true,
      photos:[PG.lilac,'linear-gradient(135deg,#d5cec0 0%,#a19172 100%)','linear-gradient(135deg,#eae7e3 0%,#bcb19b 100%)'], letter:'S',
      sku:'LP-106', stock:11, status:'active', sold:31, rating:4.9, reviews:31,
      composition:[{name:'Сирень',qty:5,unit:'веток'},{name:'Пион',qty:5,unit:'шт'},{name:'Эвкалипт',qty:2,unit:'ветки'}], size:'M · 32×38 см', sizeCode:'M',
      color:'Сиреневый', occasions:['8 марта','Романтика'], flowers:['Пионы'], style:'Романтичный',
      desc:'Весенняя композиция с сиренью, пионами и зеленью. Сезонная новинка от наших флористов.' },
    { id:'p7', name:'Аромасвеча «Сад»', cat:'Подарок', price:1800,
      photos:[PG.candle,'linear-gradient(135deg,#ece8e5 0%,#c6b6aa 100%)','linear-gradient(135deg,#f0edeb 0%,#c6b6aa 100%)'], letter:'C',
      sku:'LP-107', stock:42, status:'active', sold:78, rating:4.8, reviews:78,
      composition:[{name:'Соевый воск',qty:0,unit:''},{name:'Натуральные масла',qty:0,unit:''}], size:'200 мл', sizeCode:'S',
      color:'Бежевый', occasions:['Без повода'], flowers:[], style:'Минимализм',
      desc:'Соевая свеча с нотами розы, ландыша и зелёных листьев. Время горения 40 часов.' },
    { id:'p8', name:'Утренний шёлк', cat:'Авторский букет', price:8900,
      photos:[PG.silk,'linear-gradient(135deg,#f5f4f2 0%,#d2cabc 100%)','linear-gradient(135deg,#fafaf9 0%,#e8e6e0 100%)'], letter:'U',
      sku:'LP-108', stock:6, status:'active', sold:67, rating:4.8, reviews:67,
      composition:[{name:'Роза',qty:9,unit:'шт'},{name:'Фрезия',qty:7,unit:'шт'},{name:'Ранункулюс',qty:5,unit:'шт'}], size:'M · 28×34 см', sizeCode:'M',
      color:'Розовый', occasions:['Романтика','Свадьба'], flowers:['Розы','Ранункулюсы'], style:'Романтичный',
      desc:'Шёлковый букет в нежных персиково-розовых тонах. Идеален к утреннему свету.' },
    { id:'p9', name:'Тюльпаны · 51 шт', cat:'Монобукет', price:4400, oldPrice:5200, badge:'−15%', badgeClass:'pink',
      photos:['linear-gradient(135deg,#eeede9 0%,#d0c8b8 100%)','linear-gradient(135deg,#f2f0ed 0%,#d4cdbf 100%)','linear-gradient(135deg,#ebe9e4 0%,#cbc2b2 100%)'], letter:'T',
      sku:'LP-109', stock:5, status:'active', sold:104, rating:4.9, reviews:104,
      composition:[{name:'Тюльпан',variety:'розовый',qty:51,unit:'шт'}], size:'M · 35 см', sizeCode:'M',
      color:'Розовый', occasions:['8 марта','14 февраля'], flowers:['Тюльпаны'], style:'Классический',
      desc:'51 свежий розовый тюльпан в крафтовой упаковке. Гимн весне.' },
    { id:'p10', name:'Pink Box S', cat:'Цветы в коробке', price:5900,
      photos:[PG.box,'linear-gradient(135deg,#eeede9 0%,#ae9f85 100%)','linear-gradient(135deg,#f2f0ed 0%,#b3a68d 100%)'], letter:'B',
      sku:'LP-110', stock:9, status:'active', sold:92, rating:4.7, reviews:92,
      composition:[{name:'Роза',qty:25,unit:'шт'}], size:'S · 18×20 см', sizeCode:'S',
      color:'Розовый', occasions:['День рождения','Романтика'], flowers:['Розы'], style:'Классический',
      desc:'Компактная коробка с розами в пастельной гамме.' },
    { id:'p11', name:'Эустома и розы', cat:'Готовый букет', price:4200, badge:'Хит',
      photos:[PG.eust,'linear-gradient(135deg,#e3dfd9 0%,#ae9e85 100%)','linear-gradient(135deg,#efede9 0%,#c2b7a3 100%)'], letter:'E',
      sku:'LP-111', stock:16, status:'active', sold:145, rating:4.8, reviews:145,
      composition:[{name:'Эустома',qty:7,unit:'шт'},{name:'Роза',qty:9,unit:'шт'},{name:'Гипсофила',qty:3,unit:'ветки'}], size:'M · 26×32 см', sizeCode:'M',
      color:'Сиреневый', occasions:['Без повода','День рождения'], flowers:['Эустома','Розы','Гипсофила'], style:'Винтаж',
      desc:'Классическое сочетание эустомы и кустовой розы в винтажной упаковке.' },
    { id:'p12', name:'Шёпот сада', cat:'Авторский букет', price:14800, featured:true, ribbon:'Премиум', ribbonSub:'Авторский эксклюзив',
      photos:[PG.whisper,'linear-gradient(135deg,#dfdcd5 0%,#b0a288 100%)','linear-gradient(135deg,#edebe7 0%,#c0b6a1 100%)'], letter:'W',
      sku:'LP-112', stock:3, status:'active', sold:24, rating:5.0, reviews:28,
      composition:[{name:'Пион',qty:9,unit:'шт'},{name:'Роза',qty:11,unit:'шт'},{name:'Орхидея',qty:5,unit:'шт'},{name:'Эвкалипт',qty:3,unit:'ветки'}], size:'XL · 45×55 см', sizeCode:'XL',
      color:'Микс', occasions:['Свадьба','Юбилей'], flowers:['Пионы','Розы','Орхидеи'], style:'Классический',
      desc:'Премиальный авторский букет на 30+ стеблей. Эквадорские розы, сезонные акценты и фирменная упаковка.' },
  ];

  /* ─── СИД МАСТЕР-КЛАССОВ ─── */
  const SEED_MASTERCLASSES = [
    { id:'m1', date:'2026-09-11', title:'Свадебный <em>букет</em> от А до Я', tag:'Свадебная', tagClass:'pink', time:'11:00', duration:'6 часов', master:'Елена Смирнова', masterInit:'ЕС', location:'Москва', price:8900, spots:3, featured:true, level:'Средний', status:'active', desc:'Букет невесты, бутоньерки, техника каскада. Забираете готовую работу домой.' },
    { id:'m2', date:'2026-09-13', title:'Интерьерная флористика', tag:'Сезонная', tagClass:'', time:'15:00', duration:'3 часа', master:'Анна Белова', masterInit:'АБ', location:'Москва', price:5500, spots:5, featured:false, level:'Старт', status:'active', desc:'Композиция для дома в вазе. Сезонные цветы, баланс формы и цвета.' },
    { id:'m3', date:'2026-09-17', title:'Сухоцветы <em>и стиль</em>', tag:'Тренды', tagClass:'pink', time:'12:00', duration:'4 часа', master:'Ольга Иванова', masterInit:'ОИ', location:'Москва', price:4200, spots:2, featured:false, level:'Старт', status:'active', desc:'Долговечная композиция из сухоцветов и пампасной травы.' },
    { id:'m4', date:'2026-09-17', title:'Бизнес флориста: основы', tag:'Онлайн', tagClass:'dark', time:'19:00', duration:'2 часа', master:'А. Петров', masterInit:'АП', location:'Zoom', price:3500, spots:12, featured:false, level:'Про', status:'active', desc:'Юнит-экономика, закупки, ценообразование. Вебинар с разбором кейсов.' },
    { id:'m5', date:'2026-09-20', title:'Цветочная композиция', tag:'Старт', tagClass:'', time:'12:00', duration:'3 часа', master:'Мария Соколова', masterInit:'МС', location:'Москва', price:4800, spots:7, featured:false, level:'Старт', status:'active', desc:'Первый букет с нуля: спираль, упаковка, уход.' },
    { id:'m6', date:'2026-09-24', title:'Свадебный букет: интенсив', tag:'Свадебная', tagClass:'pink', time:'10:00', duration:'8 часов', master:'Елена Смирнова', masterInit:'ЕС', location:'Москва', price:12000, spots:5, featured:true, level:'Средний', status:'active', desc:'Полный день погружения: 3 разных букета и оформление президиума.' },
    { id:'m7', date:'2026-09-27', title:'Сухоцветы и эвкалипт', tag:'Тренды', tagClass:'', time:'15:00', duration:'3 часа', master:'Ольга Иванова', masterInit:'ОИ', location:'Москва', price:5200, spots:4, featured:false, level:'Старт', status:'active', desc:'Модная зелёно-бежевая палитра. Венок или настольная композиция на выбор.' },
    { id:'m8', date:'2026-10-02', title:'Флористика <em>с нуля</em>', tag:'Старт', tagClass:'', time:'11:00', duration:'4 часа', master:'Анна Белова', masterInit:'АБ', location:'Москва', price:6500, spots:6, featured:false, level:'Старт', status:'active', desc:'Базовый мастер-класс для новичков. Инструменты, техники, первый букет.' },
    { id:'m9', date:'2026-10-04', title:'Бизнес флориста: <em>модуль 2</em>', tag:'Онлайн', tagClass:'dark', time:'19:00', duration:'2 часа', master:'А. Петров', masterInit:'АП', location:'Zoom', price:3500, spots:18, featured:false, level:'Про', status:'active', desc:'Маркетинг и продвижение цветочного магазина. Соцсети, реклама, удержание.' },
  ];

  /* ─── СИД АКЦИЙ И СКИДОК ───
     theme: pink / dark / soft / outline — оформление карточки.
     badge — крупная плашка скидки; href — куда ведёт «Подробнее/Активировать».
     discount — процент скидки промокода: работает в корзине (единый источник). */
  const SEED_PROMOS = [
    { id:'pr1', badge:'−25%', kicker:'Новым клиентам', title:'Скидка на первый заказ', desc:'Дарим 25% на первый букет из каталога. Промокод применяется автоматически при оформлении.', code:'FIRST25', discount:25, until:'до 31 июля 2026', theme:'pink', href:'catalog.html', status:'active', banner:false },
    { id:'pr2', badge:'−20%', kicker:'Каждые выходные', title:'Букеты выходного дня', desc:'Пятница, суббота и воскресенье — минус 20% на любой готовый букет от 3 500 ₽.', code:'WEEKEND', discount:20, until:'постоянно', theme:'dark', href:'catalog.html', status:'active', banner:true },
    { id:'pr3', badge:'0 ₽', kicker:'Доставка', title:'Бесплатная доставка от 6 000 ₽', desc:'Привезём заказ по Москве в пределах МКАД бесплатно, если сумма корзины больше 6 000 ₽.', code:'', discount:0, until:'постоянно', theme:'soft', href:'delivery.html', status:'active', banner:false },
    { id:'pr4', badge:'−10%', kicker:'Подписка', title:'Цветы по подписке выгоднее', desc:'Оформите регулярную доставку букетов и платите на 10% меньше обычной цены — каждую неделю.', code:'', discount:0, until:'постоянно', theme:'soft', href:'subscription.html', status:'active', banner:false },
    { id:'pr5', badge:'2-й −50%', kicker:'Праздники', title:'Второй букет за полцены', desc:'Заказываете два букета — на второй скидка 50%. Идеально, чтобы поздравить сразу двоих.', code:'PLUSONE', discount:15, until:'до 8 марта 2027', theme:'pink', href:'catalog.html', status:'active', banner:false },
  ];

  /* ─── СИД НАСТРОЕК САЙТА ───
     Контакты, соцсети, магазины, условия доставки и оплаты, SEO.
     Читают: site-chrome.js (шапка/подвал/меню), contacts.html, delivery.html, корзина. */
  const SEED_SETTINGS = {
    brand: 'Ракурс',
    tagline: 'Цветы, мастер-классы и подписка в Москве. Авторские букеты от профессиональных флористов.',
    phone: '+7 495 123-45-67',
    email: 'hello@rakurs.ru',
    optEmail: 'opt@rakurs.ru',
    hours: 'Ежедневно 09:00 — 22:00',
    address: 'Москва, ул. Цветочная, 1',
    topbarNote: 'Москва · 3 магазина',
    topbarDelivery: 'Доставка от 60 мин',
    socials: { tg:'#', wa:'#', ig:'#', vk:'#' },
    freeDeliveryFrom: 6000,
    deliveryPrice: 490,
    deliveryNote: 'Доставка по Москве в пределах МКАД от 60 минут. Бесплатно при заказе от 6 000 ₽.',
    payMethods: ['Карта онлайн','Наличные курьеру','СБП','Счёт для юрлиц'],
    stores: [
      { id:'st1', name:'Ракурс · <em>Центр</em>', tag:'Флагман · школа', address:'ул. Большая Дмитровка, 7/5', metro:'м. Охотный Ряд', hours:'Ежедневно<br/>09:00 — 22:00', phone:'+7 495 123-45-67', pin:'Центр · Охотный Ряд', mapQuery:'Москва, Большая Дмитровка 7', mapEmbed:'https://www.openstreetmap.org/export/embed.html?bbox=37.6068%2C55.7555%2C37.6188%2C55.7615&layer=mapnik&marker=55.7585%2C37.6128' },
      { id:'st2', name:'Ракурс · <em>Пресня</em>', tag:'Москва-Сити', address:'Пресненская наб., 10, БЦ «Башня»', metro:'м. Выставочная', hours:'Ежедневно<br/>09:00 — 22:00', phone:'+7 495 123-45-68', pin:'Пресня · Выставочная', mapQuery:'Москва, Пресненская набережная 10', mapEmbed:'https://www.openstreetmap.org/export/embed.html?bbox=37.5335%2C55.7467%2C37.5455%2C55.7527&layer=mapnik&marker=55.7497%2C37.5395' },
      { id:'st3', name:'Ракурс · <em>Юг</em>', tag:'Дольше всех открыт', address:'Профсоюзная ул., 61', metro:'м. Новые Черёмушки', hours:'Ежедневно<br/>08:00 — 23:00', phone:'+7 495 123-45-69', pin:'Юг · Новые Черёмушки', mapQuery:'Москва, Профсоюзная 61', mapEmbed:'https://www.openstreetmap.org/export/embed.html?bbox=37.5570%2C55.6650%2C37.5690%2C55.6710&layer=mapnik&marker=55.6680%2C37.5630' },
    ],
    seo: {
      titleSuffix: ' — Ракурс',
      description: 'Цветочное ателье «Ракурс»: авторские букеты, доставка по Москве от 60 минут, мастер-классы и цветочная подписка.',
      keywords: 'цветы, букеты, доставка цветов Москва, мастер-классы флористики, цветы оптом',
    },

    /* ─── Реквизиты ИП ───
       Нужны для оферты, политики конфиденциальности и страницы для юрлиц.
       Без них ЮKassa не одобряет магазин — заполняются в админке. */
    legal: {
      name: 'ИП Иванов Иван Иванович',
      shortName: 'ИП Иванов И. И.',
      inn: '000000000000',
      ogrnip: '000000000000000',
      address: 'Москва, ул. Цветочная, 1',
      bank: '',
      bik: '',
      account: '',
      vat: 'Без НДС (УСН)',
      updated: '2 сентября 2026',
    },
  };

  /* ─── СИД ЗАКАЗОВ ───
     Заказы — общая сущность: корзина создаёт (LepStore.addOrder), админка читает и меняет статус. */
  const SEED_ORDERS = [
    { id:'100248', customer:'Мария Орлова', phone:'+7 903 118-42-09', date:new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}), ts:Date.now(), status:'new', channel:'Сайт', address:'Москва, ул. Малая Бронная, 7, кв. 12', pay:'Карта онлайн', items:[{name:'Розовый рассвет',grad:'pink',letter:'A',qty:1,price:7565,productId:'p1'},{name:'Аромасвеча «Сад»',grad:'candle',letter:'C',qty:1,price:1800,productId:'p7'}], comment:'Доставить до 14:00, открытка «С днём рождения!»' },
    { id:'100245', customer:'Анна Климова', phone:'+7 916 240-18-05', date:'9 июня 2026', ts:Date.now()-3600e3, status:'delivery', channel:'Сайт', address:'Москва, ул. Остоженка, 12, кв. 48', pay:'Карта онлайн', items:[{name:'Утренний шёлк',grad:'peony',letter:'U',qty:1,price:8900,productId:'p8'}], comment:'' },
    { id:'100240', customer:'Игорь Левин', phone:'+7 925 770-05-31', date:'6 июня 2026', ts:Date.now()-3*864e5, status:'assembling', channel:'Телефон', address:'Москва, Пресненская наб., 10', pay:'Наличные курьеру', items:[{name:'Эустома и розы',grad:'eust',letter:'E',qty:2,price:4200,productId:'p11'}], comment:'Перезвонить за час до доставки' },
    { id:'100238', customer:'Кофейня «Боб»', phone:'+7 495 902-11-44', date:'5 июня 2026', ts:Date.now()-4*864e5, status:'processing', channel:'Опт', address:'Москва, ул. Пятницкая, 25', pay:'Счёт (безнал)', items:[{name:'Розовое облако',grad:'blush',letter:'R',qty:12,price:3800,productId:'p4'}], comment:'Еженедельная поставка, договор №14' },
    { id:'100231', customer:'Дмитрий Соколов', phone:'+7 909 443-87-12', date:'28 мая 2026', ts:Date.now()-12*864e5, status:'done', channel:'Сайт', address:'Москва, Ленинский пр-т, 39', pay:'Карта онлайн', items:[{name:'Полуночные розы',grad:'dark',letter:'M',qty:1,price:12400,productId:'p3'}], comment:'' },
    { id:'100212', customer:'Елена Васнецова', phone:'+7 916 002-19-77', date:'14 мая 2026', ts:Date.now()-26*864e5, status:'done', channel:'Сайт', address:'Москва, ул. Тверская, 18', pay:'Карта онлайн', items:[{name:'Тюльпаны · 51 шт',grad:'silk',letter:'T',qty:1,price:4400,productId:'p9'}], comment:'' },
    { id:'100205', customer:'Ольга Зайцева', phone:'+7 962 330-71-08', date:'8 мая 2026', ts:Date.now()-32*864e5, status:'cancelled', channel:'Сайт', address:'Москва, ул. Арбат, 4', pay:'Карта онлайн', items:[{name:'Pink Box S',grad:'box',letter:'B',qty:1,price:5900,productId:'p10'}], comment:'Отмена по просьбе клиента' },
  ];

  function clone(x){ return JSON.parse(JSON.stringify(x)); }
  function defaults(){ return { products: clone(SEED_PRODUCTS), masterclasses: clone(SEED_MASTERCLASSES), promos: clone(SEED_PROMOS), settings: clone(SEED_SETTINGS), orders: clone(SEED_ORDERS), categories: clone(FILTERS.categories) }; }

  /* Перевод старого розового плейсхолдера в тёплую гамму Cloud Dancer.
     Светлоту стопа сохраняем, тон уводим в песочно-глиняный диапазон. */
  function warmPlaceholder(bg){
    if (typeof bg !== 'string' || bg.indexOf('gradient') === -1) return bg;
    return bg.replace(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g, function(m){
      let h6 = m.slice(1);
      if (h6.length === 3) h6 = h6.split('').map(function(c){ return c + c; }).join('');
      const r = parseInt(h6.slice(0,2),16)/255, g = parseInt(h6.slice(2,4),16)/255, b = parseInt(h6.slice(4,6),16)/255;
      const mx = Math.max(r,g,b), mn = Math.min(r,g,b), d = mx - mn, l = (mx+mn)/2;
      if (l < 0.3 || d < 0.04) return m;
      let hue = 0;
      if (mx === r) hue = ((g-b)/d + (g<b?6:0)); else if (mx === g) hue = (b-r)/d + 2; else hue = (r-g)/d + 4;
      hue *= 60;
      const nh = 22 + Math.max(0, Math.min(1, (hue < 180 ? hue : hue - 180) / 60)) * 20;
      const ns = l > 0.82 ? 0.14 : 0.20;
      const c = (1 - Math.abs(2*l - 1)) * ns, x = c * (1 - Math.abs((nh/60) % 2 - 1)), mm = l - c/2;
      const rgb = nh < 60 ? [c,x,0] : [x,c,0];
      return '#' + rgb.map(function(v){ return Math.round((v+mm)*255).toString(16).padStart(2,'0'); }).join('');
    });
  }

  function load(){
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if(!saved) return defaults();
      const base = defaults();
      let products = Array.isArray(saved.products) ? saved.products : base.products;
      // Миграция: старый состав в localStorage был плоской строкой. Если у сохранённого
      // товара состав до сих пор строка/отсутствует, а в сиде для этого id уже есть
      // структурированный состав (с количеством) — подтягиваем его из сида. Товары,
      // где состав уже отредактирован в админке (массив), не трогаем.
      products = products.map(p => {
        if (Array.isArray(p.composition)) return p;
        const seed = base.products.find(s => s.id === p.id);
        if (seed && Array.isArray(seed.composition)) return Object.assign({}, p, { composition: seed.composition });
        return p;
      });
      // Миграция расписания: если все сохранённые занятия уже прошли, берём актуальный сид —
      // иначе календарь на сайте оказывается пустым.
      let mcs = Array.isArray(saved.masterclasses) ? saved.masterclasses : base.masterclasses;
      const todayISO = new Date().toISOString().slice(0, 10);
      if (mcs.length && !mcs.some(m => (m.date || '') >= todayISO)) mcs = base.masterclasses;
      // Миграция акций: в ранних версиях не было полей discount/banner — берём их из сида по id,
      // иначе промокоды из старого localStorage не работали бы в корзине.
      let promos = Array.isArray(saved.promos) ? saved.promos : base.promos;
      promos = promos.map(p => {
        if (p && p.discount !== undefined) return p;
        const seed = base.promos.find(s => s.id === p.id);
        return Object.assign({ discount: seed ? seed.discount : 0, banner: seed ? seed.banner : false }, p, seed ? { discount: p.discount !== undefined ? p.discount : seed.discount } : {});
      });
      // Миграция палитры (сентябрь 2026): сайт переведён на Cloud Dancer. У товаров, сохранённых
      // в браузере раньше, плейсхолдеры остались розовыми — переводим их в тёплую гамму.
      // Загруженные фото (url(...)) не трогаем.
      if (saved.paletteV !== 2) {
        products = products.map(p => Array.isArray(p.photos)
          ? Object.assign({}, p, { photos: p.photos.map(warmPlaceholder) })
          : p);
      }
      // Берём сохранённые массивы, если они есть; иначе — сид.
      const settings = Object.assign({}, base.settings, saved.settings || {});
      settings.socials = Object.assign({}, base.settings.socials, (saved.settings && saved.settings.socials) || {});
      settings.seo = Object.assign({}, base.settings.seo, (saved.settings && saved.settings.seo) || {});
      settings.legal = Object.assign({}, base.settings.legal, (saved.settings && saved.settings.legal) || {});
      if(!Array.isArray(settings.stores) || !settings.stores.length) settings.stores = base.settings.stores;
      if(!Array.isArray(settings.payMethods) || !settings.payMethods.length) settings.payMethods = base.settings.payMethods;
      return {
        products,
        masterclasses: mcs,
        promos,
        orders: Array.isArray(saved.orders) ? saved.orders : base.orders,
        categories: (Array.isArray(saved.categories) && saved.categories.length) ? saved.categories : base.categories,
        settings,
      };
    } catch(e){ return defaults(); }
  }
  function persist(data){
    try { localStorage.setItem(KEY, JSON.stringify(Object.assign({ paletteV: 2 }, data))); return true; }
    catch(e){ console.warn('LepStore: не удалось сохранить', e); return false; }
  }

  const LepStore = {
    KEY, FILTERS, ADMIN_EMAILS,
    SEED_PRODUCTS, SEED_MASTERCLASSES, SEED_SETTINGS,

    getAll(){ return load(); },
    save(data){ return persist(data); },

    /* ─── КАТЕГОРИИ (единая таксономия, редактируется в админке) ─── */
    getCategories(){ return load().categories; },
    setCategories(arr){ const d = load(); d.categories = arr; return persist(d); },
    /* Фильтры с актуальными категориями — используйте вместо FILTERS */
    getFilters(){ return Object.assign({}, FILTERS, { categories: load().categories }); },

    /* ─── НАСТРОЙКИ САЙТА (контакты, магазины, доставка, SEO) ─── */
    getSettings(){ return load().settings; },
    setSettings(obj){ const d = load(); d.settings = Object.assign({}, d.settings, obj); return persist(d); },

    /* ─── ЗАКАЗЫ (корзина пишет → админка ведёт) ─── */
    getOrders(){ return load().orders; },
    setOrders(arr){ const d = load(); d.orders = arr; return persist(d); },
    addOrder(order){
      const d = load();
      const now = new Date();
      const maxNum = d.orders.reduce((m, o) => Math.max(m, parseInt(o.id, 10) || 0), 100248);
      const num = String(maxNum + 1);
      const full = Object.assign({
        id: num, customer:'Покупатель', phone:'', status:'new', channel:'Сайт',
        address:'', pay:'Карта онлайн', items:[], comment:'',
        date: now.toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' }), ts: now.getTime(),
      }, order);
      d.orders.unshift(full);
      persist(d);
      return full;
    },
    updateOrderStatus(id, status){
      const d = load(); const o = d.orders.find(x=>x.id===id);
      if(o){ o.status = status; persist(d); }
      return !!o;
    },

    getProducts(){ return load().products; },
    setProducts(arr){ const d = load(); d.products = arr; return persist(d); },

    getMasterclasses(){ return load().masterclasses; },
    setMasterclasses(arr){ const d = load(); d.masterclasses = arr; return persist(d); },

    getPromos(){ return load().promos; },
    getActivePromos(){ return load().promos.filter(p => p.status !== 'hidden'); },
    setPromos(arr){ const d = load(); d.promos = arr; return persist(d); },
    /* Промокод для корзины — тот же список акций, что на странице «Акции» */
    findPromoByCode(code){
      const c = String(code || '').trim().toUpperCase();
      if(!c) return null;
      return load().promos.find(p => p.status !== 'hidden' && String(p.code||'').trim().toUpperCase() === c && +p.discount > 0) || null;
    },
    getBannerPromo(){
      const list = load().promos.filter(p => p.status !== 'hidden');
      return list.find(p => p.banner) || list[0] || null;
    },

    reset(){ try { localStorage.removeItem(KEY); } catch(e){} return defaults(); },

    /* Группировка мастер-классов по дате ISO — для календаря courses.html */
    getEventsByDate(){
      const out = {};
      load().masterclasses
        .filter(m => m.status !== 'hidden')
        .forEach(m => { (out[m.date] = out[m.date] || []).push(m); });
      // сортировка внутри дня по времени
      Object.values(out).forEach(list => list.sort((a,b)=> (a.time||'').localeCompare(b.time||'')));
      return out;
    },

    /* Видимые на витрине товары (опубликованные) */
    getPublishedProducts(){ return load().products.filter(p => p.status !== 'hidden'); },

    /* ─── ЗАЯВКИ С ФОРМ → «входящие» для админки ───
       Формы (подписка/опт/1-клик) кладут заявку сюда (ключ lep_inbox_v1).
       Админка при загрузке забирает их в свой раздел «Заявки» и очищает очередь. */
    submitApplication(app){
      try {
        const KEY_IN = 'lep_inbox_v1';
        const arr = JSON.parse(localStorage.getItem(KEY_IN)) || [];
        const now = new Date();
        const date = now.toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' });
        arr.unshift(Object.assign({
          id: 'z' + now.getTime(),
          type: 'Заявка', name: '', contact: '', phone: '', email: '',
          message: '', status: 'new', date, ts: now.getTime(),
        }, app));
        localStorage.setItem(KEY_IN, JSON.stringify(arr));
        sendToBackend(arr[0]);   // → Telegram + Google Таблица
        return true;
      } catch(e){
        console.warn('LepStore: заявка не сохранена локально', e);
        sendToBackend(app);      // всё равно пробуем отправить на бэкенд
        return false;
      }
    },
    getInbox(){ try { return JSON.parse(localStorage.getItem('lep_inbox_v1')) || []; } catch(e){ return []; } },
    clearInbox(){ try { localStorage.removeItem('lep_inbox_v1'); } catch(e){} },

    /* ─── ОТЗЫВЫ (ключ lep_reviews_v1) ───
       Покупатель оставляет отзыв со страницы товара → статус 'pending'.
       Админка модерирует: 'approved' показывается на витрине, 'rejected' скрыт. */
    REVIEWS_KEY: 'lep_reviews_v1',
    getReviews(){ try { return JSON.parse(localStorage.getItem('lep_reviews_v1')) || []; } catch(e){ return []; } },
    setReviews(arr){ try { localStorage.setItem('lep_reviews_v1', JSON.stringify(arr)); return true; } catch(e){ return false; } },
    addReview(r){
      const arr = this.getReviews();
      const now = new Date();
      arr.unshift(Object.assign({
        id: 'rv' + now.getTime(),
        productId: '', productName: '', author: 'Покупатель',
        rating: 5, text: '', tags: [],
        date: now.toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' }),
        ts: now.getTime(), status: 'pending', verified: true,
      }, r));
      this.setReviews(arr);
      return true;
    },
    setReviewStatus(id, status){
      const arr = this.getReviews();
      const r = arr.find(x => x.id === id);
      if(r){ r.status = status; this.setReviews(arr); }
      return !!r;
    },
    deleteReview(id){ this.setReviews(this.getReviews().filter(r => r.id !== id)); },
    getApprovedReviews(productId){ return this.getReviews().filter(r => r.status === 'approved' && r.productId === productId); },
    getPendingReviews(){ return this.getReviews().filter(r => r.status === 'pending'); },

    /* ─── АККАУНТ / ПОКУПКИ (ключ lep_account_v1, общий с кабинетом) ───
       Отзыв можно оставить только на купленный товар: проверяем authed + список purchases. */
    ACCOUNT_KEY: 'lep_account_v1',
    getAccount(){ try { return JSON.parse(localStorage.getItem('lep_account_v1')) || null; } catch(e){ return null; } },
    isAuthed(){ const a = this.getAccount(); return !!(a && a.authed); },
    hasPurchased(productId){
      const a = this.getAccount();
      if(!a || !a.authed) return false;
      return Array.isArray(a.purchases) && a.purchases.includes(productId);
    },
    addPurchases(ids){
      try {
        const a = this.getAccount(); if(!a) return false;
        a.purchases = Array.from(new Set([...(a.purchases || []), ...ids]));
        localStorage.setItem('lep_account_v1', JSON.stringify(a));
        return true;
      } catch(e){ return false; }
    },

    /* ─── ИЗБРАННОЕ (ключ lep_favorites_v1) ─── общее для каталога и личного кабинета */
    FAV_KEY: 'lep_favorites_v1',
    getFavorites(){ try { return JSON.parse(localStorage.getItem('lep_favorites_v1')) || []; } catch(e){ return []; } },
    isFavorite(id){ return this.getFavorites().includes(id); },
    toggleFavorite(id){
      let arr = this.getFavorites();
      const has = arr.includes(id);
      arr = has ? arr.filter(x => x !== id) : [id, ...arr];
      try { localStorage.setItem('lep_favorites_v1', JSON.stringify(arr)); } catch(e){}
      try { window.dispatchEvent(new CustomEvent('lep-fav-change')); } catch(e){}
      return !has;
    },
  };

  global.LepStore = LepStore;
})(window);
