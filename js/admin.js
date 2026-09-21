/* ════════════════════════════════════════════════
   РАКУРС · Админ-панель — данные + логика
   Всё сохраняется в localStorage (lep_admin_v1)
════════════════════════════════════════════════ */
const LS = 'lep_admin_v1';
const fmt = n => Math.round(n).toLocaleString('ru-RU');
const todayLabel = () => new Date().toLocaleDateString('ru-RU', { day:'numeric', month:'long', year:'numeric' });

/* ─── Иконки (lucide-стиль) ─── */
const I = {
  grid:'<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  flower:'<path d="M12 7.5a4.5 4.5 0 1 0 4.5 4.5A4.5 4.5 0 0 0 12 7.5z"/><path d="M12 7.5V3M12 16.5V21M7.5 12H3M16.5 12H21M8.8 8.8 5.6 5.6M15.2 8.8l3.2-3.2M8.8 15.2l-3.2 3.2M15.2 15.2l3.2 3.2"/>',
  inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  ruble:'<path d="M7 21V4h6a4 4 0 0 1 0 8H7M5 14h7"/>',
  trend:'<path d="m23 6-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
  star:'<path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z"/>',
  arrowUp:'<path d="M12 19V5M5 12l7-7 7 7"/>',
  arrowDown:'<path d="M12 5v14M19 12l-7 7-7-7"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  edit:'<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z"/>',
  trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  check:'<path d="M20 6 9 17l-5-5"/>',
  upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
  phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  menu:'<path d="M3 12h18M3 6h18M3 18h18"/>',
  cart:'<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  truck:'<path d="M1 3h15v13H1z"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>',
  mapPin:'<path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
};
const svg = (path, w) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w||1.7}" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;

/* ─── Палитра градиентов-плейсхолдеров ─── */
const GRAD = {
  pink:'linear-gradient(135deg,#f4f3f0 0%,#d5cebf 100%)',
  blush:'linear-gradient(135deg,#f9f8f6 0%,#d8d2c4 100%)',
  peony:'linear-gradient(135deg,#edeae7 0%,#cbbeb1 100%)',
  dark:'linear-gradient(135deg,#1a1a1a 0%,#3a2a2e 100%)',
  field:'linear-gradient(135deg,#e8e5e0 0%,#bbae99 100%)',
  lilac:'linear-gradient(135deg,#e3e0da 0%,#b4a98e 100%)',
  candle:'linear-gradient(135deg,#f2f0ed 0%,#d0c9b9 100%)',
  silk:'linear-gradient(135deg,#f9f8f6 0%,#e3e0d9 100%)',
  box:'linear-gradient(135deg,#f4f3f0 0%,#bdb39b 100%)',
  eust:'linear-gradient(135deg,#ebe9e5 0%,#c0b6a0 100%)',
};

/* ─── СИД-ДАННЫЕ (значения по умолчанию) ───
   Товары и мастер-классы живут в общем хранилище (store.js / LepStore),
   чтобы витрина (каталог, мастер-классы) видела те же данные.
   Здесь — только то, что нужно лишь админке: заказы, заявки, клиенты. */
const DEFAULTS = {
  applications: [
    { id:'z1', type:'Опт', name:'Ресторан «Веранда»', contact:'Светлана Гур', phone:'+7 495 661-20-90', email:'zakaz@veranda.ru', date:'9 июня 2026', status:'new', message:'Нужны еженедельные поставки композиций на 8 столов. Бюджет 40–50 тыс. ₽ / мес. Просьба прислать КП.' },
    { id:'z2', type:'Мастер-класс', name:'Полина Ким', contact:'Полина Ким', phone:'+7 903 556-12-30', email:'polina.kim@mail.ru', date:'9 июня 2026', status:'new', message:'Хочу записаться на курс по созданию авторских букетов. Когда ближайшая группа?' },
    { id:'z3', type:'Опт', name:'Сеть отелей «Аврора»', contact:'Артур Безруков', phone:'+7 495 120-88-01', email:'a.bezrukov@avrora-hotels.ru', date:'8 июня 2026', status:'progress', message:'Оформление лобби в 3 отелях. Интересует абонемент на оформление + замена раз в неделю.' },
    { id:'z4', type:'Свадьба', name:'Кристина и Артём', contact:'Кристина Лаврова', phone:'+7 916 774-50-22', email:'kris.lavrova@gmail.com', date:'7 июня 2026', status:'progress', message:'Свадьба 15 августа, 80 гостей. Нужны: арка, букет невесты, бутоньерки, оформление столов. Палитра — пыльная роза.' },
    { id:'z5', type:'Подписка', name:'Виктор Панин', contact:'Виктор Панин', phone:'+7 925 401-66-19', email:'v.panin@yandex.ru', date:'5 июня 2026', status:'closed', message:'Оформил подписку Classic, спасибо за консультацию.' },
    { id:'z6', type:'Опт', name:'Салон красоты «Лотос»', contact:'Дина Маликова', phone:'+7 499 340-72-15', email:'lotos.salon@mail.ru', date:'3 июня 2026', status:'closed', message:'Договорились о поставке 2 раза в неделю. Договор подписан.' },
  ],
  clients: [
    { id:'c1', name:'Анна Климова', email:'anna@mail.ru', phone:'+7 916 240-18-05', orders:12, spent:84300, since:'март 2024', segment:'VIP', city:'Москва' },
    { id:'c2', name:'Кофейня «Боб»', email:'order@bobcoffee.ru', phone:'+7 495 902-11-44', orders:34, spent:212400, since:'январь 2023', segment:'B2B', city:'Москва' },
    { id:'c3', name:'Дмитрий Соколов', email:'d.sokolov@gmail.com', phone:'+7 909 443-87-12', orders:6, spent:41200, since:'сентябрь 2024', segment:'Постоянный', city:'Москва' },
    { id:'c4', name:'Мария Орлова', email:'m.orlova@mail.ru', phone:'+7 903 118-42-09', orders:2, spent:11900, since:'май 2026', segment:'Новый', city:'Москва' },
    { id:'c5', name:'Елена Васнецова', email:'e.vasnetsova@mail.ru', phone:'+7 916 002-19-77', orders:9, spent:57600, since:'ноябрь 2023', segment:'Постоянный', city:'Москва' },
    { id:'c6', name:'Игорь Левин', email:'i.levin@yandex.ru', phone:'+7 925 770-05-31', orders:4, spent:23800, since:'февраль 2025', segment:'Постоянный', city:'Москва' },
    { id:'c7', name:'Сеть отелей «Аврора»', email:'a.bezrukov@avrora-hotels.ru', phone:'+7 495 120-88-01', orders:21, spent:389000, since:'июнь 2022', segment:'B2B', city:'Москва' },
    { id:'c8', name:'Ольга Зайцева', email:'o.zaytseva@mail.ru', phone:'+7 962 330-71-08', orders:1, spent:0, since:'май 2026', segment:'Новый', city:'Москва' },
  ],
};

let state = load();
/* Заказы живут в общем хранилище (корзина их создаёт) — state.orders читает его напрямую */
Object.defineProperty(state, 'orders', { get: () => LepStore.getOrders(), set: (v) => LepStore.setOrders(v), configurable: true });
/* Забираем новые заявки с форм сайта (подписка/опт/1-клик) в раздел «Заявки» */
function drainInbox(){
  try {
    if(!window.LepStore || !LepStore.getInbox) return;
    const inbox = LepStore.getInbox();
    if(!inbox.length) return;
    const have = new Set(state.applications.map(a=>a.id));
    let added = 0;
    inbox.forEach(a=>{ if(!have.has(a.id)){ state.applications.unshift(a); added++; } });
    LepStore.clearInbox();
    if(added){ save(); }
  } catch(e){}
}
drainInbox();
function load(){
  try {
    const saved = JSON.parse(localStorage.getItem(LS));
    if(!saved) return JSON.parse(JSON.stringify(DEFAULTS));
    return Object.assign(JSON.parse(JSON.stringify(DEFAULTS)), saved);
  } catch(e){ return JSON.parse(JSON.stringify(DEFAULTS)); }
}
function save(){ try { localStorage.setItem(LS, JSON.stringify(state)); } catch(e){ toast('Не удалось сохранить (хранилище переполнено)'); } }

/* ─── Товары, мастер-классы, акции, заказы, категории и настройки — из общего хранилища (store.js) ─── */
function getProducts(){ return LepStore.getProducts(); }
function setProducts(arr){ LepStore.setProducts(arr); }
function getOrders(){ return LepStore.getOrders(); }
function setOrders(arr){ LepStore.setOrders(arr); }
function getPromos(){ return LepStore.getPromos(); }
function setPromos(arr){ LepStore.setPromos(arr); }
function getCats(){ return LepStore.getCategories(); }
function setCats(arr){ LepStore.setCategories(arr); }

/* ════════ ЭКСПОРТ / ИМПОРТ ТОВАРОВ (Excel .xlsx — открывается в Excel и Google Таблицах) ════════
   Фото файлом через таблицу не передаются (ячейка не тянет base64-картинку):
   колонка photos принимает ссылки на уже размещённые фото через «; », например
   с Google Drive («доступ по ссылке») или любого CDN. Уже загруженные в карточке
   файлы при экспорте помечаются как [загружено] — заменить их можно только в карточке товара. */
const XLS_COLS = ['id','name','cat','price','oldPrice','sku','stock','status','composition','size','sizeCode','color','style','desc','occasions','flowers','badge','photos'];
function photosToCell_(photos){
  if (!Array.isArray(photos) || !photos.length) return '';
  return photos.map(ph => {
    const m = /^url\((['"]?)(.*?)\1\)$/.exec(ph || '');
    if (!m) return '';
    return /^data:/.test(m[2]) ? '[загружено]' : m[2];
  }).filter(Boolean).join('; ');
}
function cellToPhotos_(cell){
  if (!cell) return [];
  return String(cell).split(';').map(s => s.trim()).filter(s => s && s !== '[загружено]' && /^https?:\/\//.test(s)).map(u => `url('${u}')`);
}
function exportProductsCSV(){
  const items = getProducts();
  const rows = items.map(p => {
    const row = {};
    XLS_COLS.forEach(k => {
      if (k === 'photos') row.photos = photosToCell_(p.photos);
      else row[k] = Array.isArray(p[k]) ? p[k].join('; ') : (p[k] === undefined ? '' : p[k]);
    });
    return row;
  });
  const ws = XLSX.utils.json_to_sheet(rows, { header: XLS_COLS });
  ws['!cols'] = XLS_COLS.map(k => ({ wch: k==='desc'?40:k==='photos'?34:k==='name'?26:14 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Товары');
  XLSX.writeFile(wb, 'rakurs-tovary-' + new Date().toISOString().slice(0,10) + '.xlsx');
  toast('Экспортировано товаров: ' + items.length, true);
}
function triggerImportCSV(){ document.getElementById('prodImportFile').click(); }
function handleImportCSV(input){
  const file = input.files && input.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const wb = XLSX.read(reader.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
      if (!rows.length) { toast('Файл пуст или без строк данных', false); input.value=''; return; }
      if (!('name' in rows[0]) || !('price' in rows[0])) { toast('В файле нет колонок name и price', false); input.value=''; return; }
      const existing = getProducts();
      const byId = {}; existing.forEach(p => byId[p.id] = p);
      let added = 0, updated = 0;
      rows.forEach((r, i) => {
        const name = String(r.name || '').trim(); if (!name) return;
        const data = {
          name, cat: String(r.cat || '').trim() || 'Готовый букет',
          price: parseFloat(r.price) || 0,
          status: String(r.status || '').trim() || 'active',
          sku: String(r.sku || '').trim(), composition: String(r.composition || '').trim(), size: String(r.size || '').trim(),
          sizeCode: String(r.sizeCode || '').trim() || 'M', color: String(r.color || '').trim(), style: String(r.style || '').trim(), desc: String(r.desc || '').trim(),
          occasions: String(r.occasions || '').split(';').map(s=>s.trim()).filter(Boolean),
          flowers: String(r.flowers || '').split(';').map(s=>s.trim()).filter(Boolean),
          stock: r.stock !== '' ? (parseInt(r.stock,10) || 0) : 0,
        };
        const oldPriceRaw = r.oldPrice; if (oldPriceRaw !== '' && oldPriceRaw !== undefined) data.oldPrice = parseFloat(oldPriceRaw) || undefined;
        const badgeRaw = String(r.badge || '').trim(); if (badgeRaw) data.badge = badgeRaw;
        const newPhotos = cellToPhotos_(r.photos);
        const id = String(r.id || '').trim();
        if (id && byId[id]) {
          if (newPhotos.length) data.photos = newPhotos;
          Object.assign(byId[id], data); updated++;
        } else {
          const newId = id || ('p' + Date.now() + '_' + i);
          const np = Object.assign({ id: newId, photos: newPhotos.length ? newPhotos : ['linear-gradient(135deg,#f4f3f0 0%,#d5cebf 100%)'], letter: (name[0]||'Т').toUpperCase(), sold: 0, rating: 5, reviews: 0 }, data);
          existing.push(np); byId[newId] = np; added++;
        }
      });
      setProducts(existing);
      renderProducts(); refreshBadges();
      toast(`Импорт готов — добавлено: ${added}, обновлено: ${updated}`, true);
    } catch(err) { console.warn('Excel import error', err); toast('Не удалось прочитать файл — проверьте формат .xlsx/.csv', false); }
    input.value = '';
  };
  reader.readAsArrayBuffer(file);
}
function getMCs(){ return LepStore.getMasterclasses(); }
function setMCs(arr){ LepStore.setMasterclasses(arr); }

/* ─── Лейблы статусов ─── */
const ORDER_STATUS = { new:'Новый', processing:'В обработке', assembling:'Собирается', delivery:'В пути', done:'Доставлен', cancelled:'Отменён' };
const APP_STATUS = { new:'Новая', progress:'В работе', closed:'Закрыта' };

/* ════════ ВСПОМОГАТЕЛЬНОЕ ════════ */
function initials(name){ return name.trim().replace(/[«»"]/g,'').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase(); }
function prodVisual(p, cls){
  const cover = p.photos && p.photos.length ? `style="background:${p.photos[0]}"` : `style="background:${GRAD[p.grad]||GRAD.pink}"`;
  const letter = p.photos && p.photos.length ? '' : (p.letter||'·');
  return `<div class="${cls}" ${cover}>${letter}</div>`;
}
function itemVisual(it, cls){
  const bg = it.photo ? it.photo : (GRAD[it.grad]||GRAD.pink);
  return `<div class="${cls}" style="background:${bg};background-size:cover;background-position:center">${it.photo?'':(it.letter||'·')}</div>`;
}
/* Итого заказа: если заказ пришёл с сайта, берём сохранённую сумму (со скидкой и доставкой) —
   иначе админка и кабинет показывали бы разные итоги. */
function itemsTotal(o){ return (o.items||[]).reduce((s,i)=>s+(+i.price||0)*(+i.qty||1),0); }
function orderTotal(o){ return (o.total != null) ? +o.total : itemsTotal(o); }
function stockTag(s){
  if(s<=0) return '<span class="tag stock-out">Нет в наличии</span>';
  if(s<=8) return `<span class="tag stock-low">Мало · ${s} шт</span>`;
  return `<span class="tag stock-ok">${s} шт</span>`;
}

/* ════════ НАВИГАЦИЯ ════════ */
function goPanel(p){
  document.querySelectorAll('.side-item[data-panel]').forEach(b=>b.classList.toggle('active', b.dataset.panel===p));
  document.querySelectorAll('.panel').forEach(s=>s.classList.toggle('active', s.id==='panel-'+p));
  const titles = { dashboard:'Дашборд', orders:'Заказы', products:'Товары и цветы', masterclasses:'Мастер-классы', applications:'Заявки', promos:'Акции и скидки', reviews:'Отзывы', clients:'Клиенты', categories:'Категории', settings:'Настройки сайта' };
  document.getElementById('crumb').textContent = titles[p] || '';
  if(p==='settings') renderSettings();
  if(p==='categories') renderCats();
  if(p==='promos') renderPromos();
  document.querySelector('.content').scrollTo?.(0,0);
  window.scrollTo(0,0);
  closeSidebar();
}

/* ════════ ДАШБОРД ════════ */
function renderDashboard(){
  const dd = document.getElementById('dashDate'); if(dd) dd.textContent = todayLabel();
  const revenue = state.orders.filter(o=>o.status!=='cancelled').reduce((s,o)=>s+orderTotal(o),0);
  const activeOrders = state.orders.filter(o=>['new','processing','assembling','delivery'].includes(o.status)).length;
  const newApps = state.applications.filter(a=>a.status==='new').length;
  const newClients = state.clients.filter(c=>c.segment==='Новый').length;

  document.getElementById('kpiRevenue').textContent = fmt(revenue)+' ₽';
  document.getElementById('kpiOrders').textContent = activeOrders;
  document.getElementById('kpiClients').textContent = state.clients.length;
  document.getElementById('kpiApps').textContent = newApps;
  document.getElementById('kpiClientsSub').textContent = newClients+' новых за месяц';

  // recent orders (mini table)
  const recent = [...state.orders].slice(0,5);
  document.getElementById('dashOrders').innerHTML = recent.map(o=>`
    <tr onclick="openOrder('${o.id}')" style="cursor:pointer">
      <td><span class="cell-id">№ ${o.id}</span></td>
      <td><span class="cell-strong">${o.customer}</span></td>
      <td class="cell-muted">${o.date}</td>
      <td class="cell-price">${fmt(orderTotal(o))} ₽</td>
      <td><span class="status ${o.status}">${ORDER_STATUS[o.status]}</span></td>
    </tr>`).join('');

  // top products by sold
  const top = [...getProducts()].sort((a,b)=>b.sold-a.sold).slice(0,5);
  document.getElementById('dashTop').innerHTML = top.map(p=>`
    <div class="toprow">
      ${prodVisual(p,'toprow-thumb')}
      <div><div class="toprow-name">${p.name}</div><div class="toprow-cat">${p.cat}</div></div>
      <div class="toprow-meta"><div class="toprow-sold">${p.sold}</div><div class="toprow-rev">продано</div></div>
    </div>`).join('');

  // weekly bar chart
  const week = [ {d:'Пн',v:64}, {d:'Вт',v:82}, {d:'Ср',v:71}, {d:'Чт',v:95}, {d:'Пт',v:128}, {d:'Сб',v:154}, {d:'Вс',v:112} ];
  const max = Math.max(...week.map(w=>w.v));
  document.getElementById('dashChart').innerHTML = week.map(w=>`
    <div class="chart-col">
      <div class="chart-bar ${w.v===max?'peak':''}" style="height:0" data-h="${(w.v/max*100).toFixed(0)}">
        <span class="bar-val">${w.v} тыс ₽</span>
      </div>
      <div class="chart-x">${w.d}</div>
    </div>`).join('');
  // animate bars
  requestAnimationFrame(()=>setTimeout(()=>{
    document.querySelectorAll('#dashChart .chart-bar').forEach(b=> b.style.height = b.dataset.h+'%');
  },60));
}

/* ════════ ЗАКАЗЫ ════════ */
let orderFilter = 'all', orderSearch = '';
function renderOrders(){
  let rows = [...state.orders];
  if(orderFilter==='active') rows = rows.filter(o=>['new','processing','assembling','delivery'].includes(o.status));
  else if(orderFilter!=='all') rows = rows.filter(o=>o.status===orderFilter);
  if(orderSearch) { const q=orderSearch.toLowerCase(); rows = rows.filter(o=> o.customer.toLowerCase().includes(q) || o.id.includes(q) || o.phone.includes(q)); }

  // filter counts
  document.querySelectorAll('#orderFilters .filter').forEach(f=>{
    const k=f.dataset.f; let n;
    if(k==='all') n=state.orders.length;
    else if(k==='active') n=state.orders.filter(o=>['new','processing','assembling','delivery'].includes(o.status)).length;
    else n=state.orders.filter(o=>o.status===k).length;
    f.querySelector('.fc').textContent = n;
  });

  const body = document.getElementById('ordersBody');
  if(!rows.length){ body.innerHTML = `<tr><td colspan="7"><div class="empty">${svg(I.bag,1.4)}<p>Заказов не найдено</p></div></td></tr>`; return; }
  body.innerHTML = rows.map(o=>`
    <tr>
      <td><span class="cell-id">№ ${o.id}</span></td>
      <td>
        <div class="t-cust"><div class="t-cust-av">${initials(o.customer)}</div>
        <div><div class="cell-strong">${o.customer}</div><div class="cell-muted">${o.phone}</div></div></div>
      </td>
      <td class="cell-muted">${o.date}</td>
      <td><span class="tag">${o.channel}</span></td>
      <td class="cell-price">${fmt(orderTotal(o))} ₽</td>
      <td>${statusSelect(o.id, o.status)}</td>
      <td><div class="row-acts">
        <button class="icon-btn" title="Открыть" onclick="openOrder('${o.id}')">${svg(I.eye)}</button>
        <button class="icon-btn danger" title="Удалить" onclick="delOrder('${o.id}')">${svg(I.trash)}</button>
      </div></td>
    </tr>`).join('');
}
function statusSelect(id, cur){
  const opts = Object.entries(ORDER_STATUS).map(([k,v])=>`<option value="${k}" ${k===cur?'selected':''}>${v}</option>`).join('');
  return `<span class="status ${cur}" style="padding-right:4px"><select class="status-select" onchange="setOrderStatus('${id}',this.value)" style="color:inherit;font-weight:600;font-size:12.5px">${opts}</select></span>`;
}
function setOrderStatus(id, st){ if(LepStore.updateOrderStatus(id, st)){ renderOrders(); renderDashboard(); refreshBadges(); toast('Статус заказа № '+id+' обновлён', true); } }
function delOrder(id){ if(confirm('Удалить заказ № '+id+'?')){ setOrders(getOrders().filter(o=>o.id!==id)); renderOrders(); renderDashboard(); refreshBadges(); toast('Заказ удалён'); } }

function openOrder(id){
  const o = state.orders.find(x=>x.id===id); if(!o) return;
  document.getElementById('drawerTitle').innerHTML = `Заказ № ${o.id}`;
  document.getElementById('drawerSub').textContent = `${o.date} · ${o.channel}`;
  const lines = o.items.map(it=>`
    <div class="detail-line-item">${itemVisual(it,'dli-thumb')}
      <div><div class="dli-name">${it.name}</div><div class="dli-qty">${it.qty} шт × ${fmt(it.price)} ₽</div></div>
      <div class="dli-price">${fmt(it.price*it.qty)} ₽</div>
    </div>`).join('');
  const goods = (o.goods != null) ? +o.goods : itemsTotal(o);
  const total = orderTotal(o);
  const promoCut = (o.discount != null) ? +o.discount : Math.max(0, goods - total);
  const delivery = (o.delivery != null) ? +o.delivery : Math.max(0, total - goods);
  document.getElementById('drawerBody').innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:18px">
      <div class="t-cust-av" style="width:46px;height:46px;font-size:15px">${initials(o.customer)}</div>
      <div><div style="font-weight:800;font-size:17px;letter-spacing:-0.02em">${o.customer}</div>
      <div class="cell-muted">${o.phone}</div></div>
      <span class="status ${o.status}" style="margin-left:auto">${ORDER_STATUS[o.status]}</span>
    </div>
    <div class="drawer-section-label">Состав заказа</div>
    ${lines}
    <div class="detail-rows" style="margin-top:20px">
      <div class="detail-row"><span class="k">Сумма товаров</span><span class="v">${fmt(goods)} ₽</span></div>
      ${promoCut ? `<div class="detail-row"><span class="k">Скидка${o.promo ? ' · ' + o.promo : ''}</span><span class="v" style="color:var(--pink)">−${fmt(promoCut)} ₽</span></div>` : ''}
      ${delivery ? `<div class="detail-row"><span class="k">Доставка</span><span class="v">${fmt(delivery)} ₽</span></div>` : ''}
      <div class="detail-row"><span class="k">Итого</span><span class="v" style="font-size:17px;font-weight:800">${fmt(total)} ₽</span></div>
      <div class="detail-row"><span class="k">Оплата</span><span class="v">${o.pay}</span></div>
      <div class="detail-row"><span class="k">Адрес доставки</span><span class="v">${o.address}</span></div>
      <div class="detail-row"><span class="k">Канал</span><span class="v">${o.channel}</span></div>
    </div>
    ${o.comment ? `<div class="drawer-section-label">Комментарий</div><div class="card card-pad" style="font-size:14px;color:var(--gray-700);line-height:1.6">${o.comment}</div>`:''}
    <div class="drawer-section-label">Сменить статус</div>
    <div class="field"><select id="drawerStatus" onchange="setOrderStatus('${o.id}',this.value);openOrder('${o.id}')">
      ${Object.entries(ORDER_STATUS).map(([k,v])=>`<option value="${k}" ${k===o.status?'selected':''}>${v}</option>`).join('')}
    </select></div>`;
  document.getElementById('drawerFoot').innerHTML = `
    <button class="btn btn-ghost" onclick="closeDrawer()">Закрыть</button>
    <button class="btn btn-pink" onclick="closeDrawer();toast('Заказ № ${o.id} сохранён',true)">${svg(I.check)} Готово</button>`;
  openDrawer();
}

/* ════════ ТОВАРЫ ════════ */
let prodFilter = 'all', prodView = 'grid', prodSearch = '';
function CATS_LIST(){ return getCats().map(c=>c.value); }
function renderProducts(){
  let items = [...getProducts()];
  if(prodFilter==='active') items=items.filter(p=>p.status==='active');
  else if(prodFilter==='hidden') items=items.filter(p=>p.status==='hidden');
  else if(prodFilter==='low') items=items.filter(p=>p.stock<=8);
  else if(prodFilter!=='all') items=items.filter(p=>p.cat===prodFilter);
  if(prodSearch){ const q=prodSearch.toLowerCase(); items=items.filter(p=>p.name.toLowerCase().includes(q)||(p.sku||'').toLowerCase().includes(q)); }

  document.getElementById('prodCount').textContent = getProducts().length;

  const grid = document.getElementById('prodGrid');
  const tableWrap = document.getElementById('prodTableWrap');
  grid.style.display = prodView==='grid' ? 'grid' : 'none';
  tableWrap.style.display = prodView==='table' ? 'block' : 'none';

  if(!items.length){
    const e = `<div class="empty" style="grid-column:1/-1">${svg(I.flower,1.4)}<p>Товаров не найдено</p></div>`;
    grid.innerHTML = e; document.getElementById('prodBody').innerHTML = `<tr><td colspan="6">${e}</td></tr>`; return;
  }

  grid.innerHTML = items.map(p=>`
    <div class="prod-card">
      ${prodVisual(p,'prod-img')}
      <div class="prod-badges">
        ${p.badge?`<span class="prod-badge ${/−|%/.test(p.badge)?'pink':''}">${p.badge}</span>`:''}
        ${p.status==='hidden'?'<span class="prod-badge">Скрыт</span>':''}
      </div>
      <div class="row-acts">
        <button class="icon-btn" title="Изменить" onclick="openProduct('${p.id}')">${svg(I.edit)}</button>
        <button class="icon-btn danger" title="Удалить" onclick="delProduct('${p.id}')">${svg(I.trash)}</button>
      </div>
      <div class="prod-body">
        <div class="prod-cat">${p.cat}</div>
        <div class="prod-name">${p.name}</div>
        <div class="prod-foot">
          <div class="prod-price">${fmt(p.price)} ₽${p.oldPrice?`<span class="old">${fmt(p.oldPrice)} ₽</span>`:''}</div>
        </div>
        <div class="prod-stock">${stockTag(p.stock)} <span style="color:var(--gray-400)">· ${p.sku}</span></div>
      </div>
    </div>`).join('');

  document.getElementById('prodBody').innerHTML = items.map(p=>`
    <tr>
      <td><div class="t-prod">${prodVisual(p,'t-thumb')}<div><div class="cell-strong">${p.name}</div><div class="cell-muted">${p.sku}</div></div></div></td>
      <td><span class="tag">${p.cat}</span></td>
      <td class="cell-price">${fmt(p.price)} ₽</td>
      <td>${stockTag(p.stock)}</td>
      <td><span class="num cell-muted">${p.sold} продано</span></td>
      <td><div class="row-acts">
        <button class="icon-btn" onclick="openProduct('${p.id}')">${svg(I.edit)}</button>
        <button class="icon-btn danger" onclick="delProduct('${p.id}')">${svg(I.trash)}</button>
      </div></td>
    </tr>`).join('');
}
function delProduct(id){ const list=getProducts(); const p=list.find(x=>x.id===id); if(confirm('Удалить товар «'+p.name+'»?')){ setProducts(list.filter(x=>x.id!==id)); renderProducts(); renderDashboard(); refreshBadges(); toast('Товар удалён'); } }

/* ─── Форма товара (загрузка фото) ─── */
let editingProductId = null;
let uploadPhotos = []; // dataURLs
let compRows = []; // состав букета: [{name,variety,qty,unit}]
function openProduct(id){
  editingProductId = id || null;
  const p = id ? getProducts().find(x=>x.id===id) : null;
  document.getElementById('drawerTitle').textContent = p ? 'Редактировать товар' : 'Новый товар';
  document.getElementById('drawerSub').textContent = p ? p.sku : 'Заполните карточку и загрузите фото';
  uploadPhotos = p && p.photos ? [...p.photos] : [];
  compRows = p && p.composition ? (Array.isArray(p.composition) ? p.composition.map(r=>({...r})) : String(p.composition).split(',').map(s=>s.trim()).filter(Boolean).map(name=>({name,variety:'',qty:'',unit:'шт'}))) : [];
  const F = LepStore.getFilters();
  const catOpts = CATS_LIST().map(c=>`<option value="${c}" ${p&&p.cat===c?'selected':''}>${c}</option>`).join('');
  const colorOpts = `<option value="">— не указан —</option>`+F.colors.map(c=>`<option value="${c.value}" ${p&&p.color===c.value?'selected':''}>${c.value}</option>`).join('');
  const sizeOpts = `<option value="">—</option>`+F.sizes.map(s=>`<option value="${s.value}" ${p&&p.sizeCode===s.value?'selected':''}>${s.label}</option>`).join('');
  const styleOpts = `<option value="">— не указан —</option>`+F.styles.map(s=>`<option value="${s}" ${p&&p.style===s?'selected':''}>${s}</option>`).join('');
  const occChips = F.occasions.map(o=>{ const on=p&&(p.occasions||[]).includes(o); return `<label class="pickchip ${on?'on':''}"><input type="checkbox" class="f-occ" value="${o}" ${on?'checked':''} onchange="this.closest('.pickchip').classList.toggle('on',this.checked)">${o}</label>`; }).join('');
  const flowerChips = F.flowers.map(fl=>{ const on=p&&(p.flowers||[]).includes(fl); return `<label class="pickchip ${on?'on':''}"><input type="checkbox" class="f-flower" value="${fl}" ${on?'checked':''} onchange="this.closest('.pickchip').classList.toggle('on',this.checked)">${fl}</label>`; }).join('');
  document.getElementById('drawerBody').innerHTML = `
    <form id="prodForm" onsubmit="return saveProduct(event)">
      <div class="field">
        <label>Фотографии <span class="hint">— перетащите или выберите, первая станет обложкой</span></label>
        <div class="dropzone" id="dropzone" onclick="document.getElementById('photoInput').click()">
          ${svg(I.upload,1.6)}
          <div class="dropzone-title">Перетащите фото сюда или <em>выберите файлы</em></div>
          <div class="dropzone-sub">JPG, PNG — сжимаются автоматически · можно несколько</div>
          <input type="file" id="photoInput" accept="image/*" multiple style="display:none" onchange="handleFiles(this.files)">
        </div>
        <div class="dz-preview" id="dzPreview"></div>
      </div>
      <div class="field"><label>Название</label><input type="text" id="f-name" value="${p?p.name.replace(/"/g,'&quot;'):''}" placeholder="Напр. Розовый рассвет" required></div>
      <div class="field-row">
        <div class="field"><label>Категория</label><select id="f-cat">${catOpts}</select></div>
        <div class="field"><label>Артикул (SKU)</label><input type="text" id="f-sku" value="${p?p.sku:('LP-'+(112+getProducts().length+1))}" required></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label>Цена, ₽</label><input type="number" id="f-price" value="${p?p.price:''}" min="0" required></div>
        <div class="field"><label>Старая цена</label><input type="number" id="f-old" value="${p&&p.oldPrice?p.oldPrice:''}" min="0" placeholder="—"></div>
        <div class="field"><label>Остаток, шт</label><input type="number" id="f-stock" value="${p?p.stock:0}" min="0" required></div>
      </div>

      <div class="form-divider">Атрибуты для каталога <span class="hint">— по ним работают фильтры на витрине</span></div>
      <div class="field-row-3">
        <div class="field"><label>Цвет</label><select id="f-color">${colorOpts}</select></div>
        <div class="field"><label>Размер</label><select id="f-sizecode">${sizeOpts}</select></div>
        <div class="field"><label>Стиль</label><select id="f-style">${styleOpts}</select></div>
      </div>
      <div class="field"><label>Повод</label><div class="pickchips">${occChips}</div></div>
      <div class="field"><label>Состав <span class="hint">(цветы для фильтра)</span></label><div class="pickchips">${flowerChips}</div></div>
      <div class="field">
        <label>Состав букета <span class="hint">— позиции с количеством, показываются на карточке товара</span></label>
        <div class="comp-rows" id="compRows"></div>
        <button type="button" class="btn btn-ghost btn-sm" onclick="addCompRow()">+ Добавить позицию</button>
      </div>
      <div class="field-row">
        <div class="field"><label>Размер — подпись</label><input type="text" id="f-size" value="${p?(p.size||''):''}" placeholder="M · 28×35 см"></div>
        <div class="field"><label>Бейдж <span class="hint">(необязательно)</span></label><input type="text" id="f-badge" value="${p&&p.badge?p.badge:''}" placeholder="Хит / −15% / Новинка"></div>
      </div>
      <div class="field"><label>Описание</label><textarea id="f-desc" placeholder="Короткое описание для карточки товара">${p?(p.desc||''):''}</textarea></div>

      <div class="form-divider">Оформление на витрине</div>
      <label class="check-row" style="margin-bottom:14px"><input type="checkbox" id="f-featured" ${p&&p.featured?'checked':''} onchange="document.getElementById('ribbonFields').style.display=this.checked?'':'none'"> Широкая карточка <span class="hint">— выделить как хит, занимает 2 колонки в каталоге</span></label>
      <div class="field-row" id="ribbonFields" style="${p&&p.featured?'':'display:none'}">
        <div class="field"><label>Лента — заголовок</label><input type="text" id="f-ribbon" value="${p&&p.ribbon?p.ribbon.replace(/"/g,'&quot;'):''}" placeholder="Хит продаж"></div>
        <div class="field"><label>Лента — подпись</label><input type="text" id="f-ribbonsub" value="${p&&p.ribbonSub?p.ribbonSub.replace(/"/g,'&quot;'):''}" placeholder="Заказывают чаще всех"></div>
      </div>

      <div class="field">
        <label>Видимость на сайте</label>
        <div class="seg" id="visSeg">
          <button type="button" class="${!p||p.status==='active'?'active':''}" data-vis="active" onclick="setVis('active')">Опубликован</button>
          <button type="button" class="${p&&p.status==='hidden'?'active':''}" data-vis="hidden" onclick="setVis('hidden')">Скрыт</button>
        </div>
      </div>
    </form>`;
  document.getElementById('drawerFoot').innerHTML = `
    <button class="btn btn-ghost" onclick="closeDrawer()">Отмена</button>
    <button class="btn btn-pink" onclick="document.getElementById('prodForm').requestSubmit()">${svg(I.check)} ${p?'Сохранить':'Добавить товар'}</button>`;
  renderDzPreview();
  renderCompRows();
  setupDropzone();
  openDrawer();
}
function renderCompRows(){
  const wrap = document.getElementById('compRows'); if(!wrap) return;
  wrap.innerHTML = compRows.map((r,i)=>`
    <div class="comp-row">
      <input type="text" placeholder="Название (Пион)" value="${(r.name||'').replace(/"/g,'&quot;')}" oninput="updateCompRow(${i},'name',this.value)">
      <input type="text" placeholder="Сорт" value="${(r.variety||'').replace(/"/g,'&quot;')}" oninput="updateCompRow(${i},'variety',this.value)">
      <input type="number" placeholder="Кол-во" min="0" value="${r.qty||''}" oninput="updateCompRow(${i},'qty',this.value)">
      <input type="text" placeholder="шт" value="${(r.unit||'шт').replace(/"/g,'&quot;')}" oninput="updateCompRow(${i},'unit',this.value)">
      <button type="button" class="comp-row-x" onclick="removeCompRow(${i})">${svg(I.x,2.2)}</button>
    </div>`).join('') || '<div class="hint" style="padding:4px 0">Состав пока не заполнен — добавьте позицию.</div>';
}
function addCompRow(){ compRows.push({name:'',variety:'',qty:'',unit:'шт'}); renderCompRows(); }
function removeCompRow(i){ compRows.splice(i,1); renderCompRows(); }
function updateCompRow(i,key,val){ if(compRows[i]) compRows[i][key] = key==='qty' ? (val===''?'':+val) : val; }
let visState = 'active';
function setVis(v){ visState=v; document.querySelectorAll('#visSeg button').forEach(b=>b.classList.toggle('active', b.dataset.vis===v)); }
function setupDropzone(){
  const dz = document.getElementById('dropzone'); if(!dz) return;
  ['dragenter','dragover'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('drag');}));
  ['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('drag');}));
  dz.addEventListener('drop',ev=>{ if(ev.dataTransfer.files.length) handleFiles(ev.dataTransfer.files); });
  visState = 'active';
  const cur = document.querySelector('#visSeg button.active'); if(cur) visState = cur.dataset.vis;
}
/* Фото: есть сервер — файл уезжает в img/upload и в базе лежит только ссылка
   (база не раздувается и каталог грузится быстро);
   нет сервера — сжимаем в base64, чтобы работал локальный предпросмотр. */
function handleFiles(files){
  [...files].forEach(file=>{
    if(!file.type.startsWith('image/')) return;
    const online = window.LepApi && LepApi.online && window.LepStore && LepStore.uploadPhoto;
    if(online){
      const ph = '__loading__' + Math.random().toString(36).slice(2);
      uploadPhotos.push(ph); renderDzPreview();
      LepStore.uploadPhoto(file)
        .then(url=>{ const i = uploadPhotos.indexOf(ph); if(i>=0) uploadPhotos[i] = url; renderDzPreview(); })
        .catch(err=>{
          const i = uploadPhotos.indexOf(ph); if(i>=0) uploadPhotos.splice(i,1);
          renderDzPreview(); toast('Фото не загрузилось: ' + (err.message||'ошибка сервера'));
        });
      return;
    }
    compressImage_(file, 1400, 0.82)
      .then(dataUrl=>{ uploadPhotos.push(`url('${dataUrl}')`); renderDzPreview(); })
      .catch(()=>{ const reader = new FileReader(); reader.onload = e=>{ uploadPhotos.push(`url('${e.target.result}')`); renderDzPreview(); }; reader.readAsDataURL(file); });
  });
}
// Пережимаем фото на клиенте перед сохранением в localStorage — иначе при
// большом каталоге хранилище (лимит ~5-10 МБ на весь сайт) быстро переполнится.
function compressImage_(file, maxSide, quality){
  return new Promise((resolve, reject)=>{
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxSide || height > maxSide) {
        const scale = maxSide / Math.max(width, height);
        width = Math.round(width*scale); height = Math.round(height*scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = url;
  });
}
function renderDzPreview(){
  const wrap = document.getElementById('dzPreview'); if(!wrap) return;
  wrap.innerHTML = uploadPhotos.map((src,i)=>{
    if(String(src).startsWith('__loading__'))
      return `<div class="dz-thumb" style="background:var(--gray-100,#f5f5f5);display:flex;align-items:center;justify-content:center;font-size:11px;color:var(--gray-500,#726c60)">Загрузка…</div>`;
    return `
    <div class="dz-thumb ${i===0?'cover':''}" style="background:${src}">
      <button type="button" class="dz-thumb-x" onclick="removePhoto(${i})">${svg(I.x,2.2)}</button>
    </div>`;
  }).join('');
}
function removePhoto(i){ uploadPhotos.splice(i,1); renderDzPreview(); }
function saveProduct(e){
  e.preventDefault();
  const name = document.getElementById('f-name').value.trim();
  const occasions = [...document.querySelectorAll('.f-occ:checked')].map(c=>c.value);
  const flowers = [...document.querySelectorAll('.f-flower:checked')].map(c=>c.value);
  const data = {
    name,
    cat: document.getElementById('f-cat').value,
    sku: document.getElementById('f-sku').value.trim(),
    price: +document.getElementById('f-price').value || 0,
    oldPrice: +document.getElementById('f-old').value || 0,
    stock: +document.getElementById('f-stock').value || 0,
    color: document.getElementById('f-color').value,
    sizeCode: document.getElementById('f-sizecode').value,
    style: document.getElementById('f-style').value,
    occasions, flowers,
    composition: compRows.filter(r=>r.name&&r.name.trim()).map(r=>({name:r.name.trim(),variety:(r.variety||'').trim(),qty:r.qty?+r.qty:0,unit:(r.unit||'шт').trim()})),
    size: document.getElementById('f-size').value.trim(),
    badge: document.getElementById('f-badge').value.trim(),
    desc: document.getElementById('f-desc').value.trim(),
    status: visState,
    photos: uploadPhotos.filter(ph => !String(ph).startsWith('__loading__')),
  };
  data.isNew = /новинк/i.test(data.badge);
  if(data.badge && /−|%|\bскид/i.test(data.badge)) data.badgeClass = 'pink';
  // Широкая карточка (хит) + лента
  data.featured = document.getElementById('f-featured').checked;
  if(data.featured){
    data.ribbon = (document.getElementById('f-ribbon').value.trim()) || 'Хит';
    data.ribbonSub = document.getElementById('f-ribbonsub').value.trim();
  } else {
    data.ribbon = '';
    data.ribbonSub = '';
  }
  if(!data.oldPrice) delete data.oldPrice;
  const list = getProducts();
  const label = editingProductId ? 'сохранён' : 'добавлен';
  if(editingProductId){
    const p = list.find(x=>x.id===editingProductId);
    Object.assign(p, data);
  } else {
    list.unshift(Object.assign({ id:'p'+Date.now(), letter:(name[0]||'·').toUpperCase(), grad:'pink', sold:0, rating:5.0, reviews:0 }, data));
  }
  const ok = setProducts(list);
  save(); renderProducts(); renderDashboard(); closeDrawer();
  if(ok) toast('Товар «'+name+'» '+label, true);
  else toast('Хранилище браузера переполнено — товар не сохранён. Удалите старые фото/товары и попробуйте снова', false);
  return false;
}

/* ════════ ЗАЯВКИ ════════ */
let appFilter = 'all';
function renderApps(){
  let rows = [...state.applications];
  if(appFilter!=='all') rows = rows.filter(a=>a.status===appFilter);
  document.querySelectorAll('#appFilters .filter').forEach(f=>{
    const k=f.dataset.f;
    f.querySelector('.fc').textContent = k==='all'?state.applications.length:state.applications.filter(a=>a.status===k).length;
  });
  const body = document.getElementById('appsBody');
  if(!rows.length){ body.innerHTML = `<tr><td colspan="6"><div class="empty">${svg(I.inbox,1.4)}<p>Заявок не найдено</p></div></td></tr>`; return; }
  body.innerHTML = rows.map(a=>`
    <tr onclick="openApp('${a.id}')" style="cursor:pointer">
      <td><span class="tag b2b">${a.type}</span></td>
      <td>
        <div class="cell-strong">${a.name}</div>
        <div class="cell-muted">${a.contact}</div>
      </td>
      <td class="cell-muted">${a.phone}</td>
      <td class="cell-muted" style="max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${a.message}</td>
      <td><span class="status ${a.status==='new'?'new':a.status==='progress'?'progress':'closed'}">${APP_STATUS[a.status]}</span></td>
      <td class="cell-muted">${a.date}</td>
    </tr>`).join('');
}
function openApp(id){
  const a = state.applications.find(x=>x.id===id); if(!a) return;
  document.getElementById('drawerTitle').innerHTML = `${a.name}`;
  document.getElementById('drawerSub').textContent = `Заявка · ${a.type} · ${a.date}`;
  document.getElementById('drawerBody').innerHTML = `
    <span class="status ${a.status==='new'?'new':a.status==='progress'?'progress':'closed'}" style="margin-bottom:18px">${APP_STATUS[a.status]}</span>
    <div class="detail-rows" style="margin-top:14px">
      <div class="detail-row"><span class="k">Тип заявки</span><span class="v">${a.type}</span></div>
      <div class="detail-row"><span class="k">Контактное лицо</span><span class="v">${a.contact}</span></div>
      <div class="detail-row"><span class="k">Телефон</span><span class="v">${a.phone}</span></div>
      <div class="detail-row"><span class="k">Email</span><span class="v">${a.email}</span></div>
      <div class="detail-row"><span class="k">Дата</span><span class="v">${a.date}</span></div>
    </div>
    <div class="drawer-section-label">Сообщение</div>
    <div class="card card-pad" style="font-size:14px;color:var(--gray-700);line-height:1.65">${a.message}</div>
    <div class="drawer-section-label">Статус обработки</div>
    <div class="field"><select id="appStatusSel" onchange="setAppStatus('${a.id}',this.value)">
      ${Object.entries(APP_STATUS).map(([k,v])=>`<option value="${k}" ${k===a.status?'selected':''}>${v}</option>`).join('')}
    </select></div>`;
  document.getElementById('drawerFoot').innerHTML = `
    <a class="btn btn-ghost" href="tel:${a.phone.replace(/\s/g,'')}">${svg(I.phone)} Позвонить</a>
    <a class="btn btn-pink" href="mailto:${a.email}">${svg(I.mail)} Ответить</a>`;
  openDrawer();
}
function setAppStatus(id, st){ const a=state.applications.find(x=>x.id===id); if(a){ a.status=st; save(); renderApps(); refreshBadges(); toast('Статус заявки обновлён', true); } }

/* ════════ ОТЗЫВЫ (модерация) ════════ */
let reviewFilter = 'pending';
const RV_STATUS = { pending:'На модерации', approved:'Опубликован', rejected:'Отклонён' };
const RV_STATUS_CLS = { pending:'new', approved:'done', rejected:'closed' };
function renderReviews(){
  const all = LepStore.getReviews();
  document.querySelectorAll('#reviewFilters .filter').forEach(f=>{
    const k=f.dataset.f;
    f.querySelector('.fc').textContent = k==='all' ? all.length : all.filter(r=>r.status===k).length;
  });
  let rows = reviewFilter==='all' ? all : all.filter(r=>r.status===reviewFilter);
  const body = document.getElementById('reviewsBody');
  if(!body) return;
  if(!rows.length){ body.innerHTML = `<div class="empty">${svg(I.check,1.4)}<p>Отзывов в этой категории нет</p></div>`; return; }
  body.innerHTML = rows.map(r=>{
    const stars = '★★★★★'.slice(0, r.rating) + '<span style="color:var(--line,#e5e5e5)">'+'★★★★★'.slice(0, 5-r.rating)+'</span>';
    const tags = (r.tags&&r.tags.length) ? `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${r.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</div>` : '';
    const acts = [];
    if(r.status!=='approved') acts.push(`<button class="btn btn-pink btn-sm" onclick="approveReview('${r.id}')">${svg(I.check)} Одобрить</button>`);
    if(r.status!=='rejected') acts.push(`<button class="btn btn-ghost btn-sm" onclick="rejectReview('${r.id}')">${svg(I.x)} Отклонить</button>`);
    acts.push(`<button class="icon-btn danger" title="Удалить" onclick="delReview('${r.id}')">${svg(I.trash)}</button>`);
    return `<div class="card card-pad" style="margin-bottom:14px">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap">
        <div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <span class="cell-strong">${r.author||'Покупатель'}</span>
            <span style="color:var(--pink,#6f5b49);letter-spacing:1px;font-size:14px">${stars}</span>
            <span class="status ${RV_STATUS_CLS[r.status]||'new'}">${RV_STATUS[r.status]||r.status}</span>
          </div>
          <div class="cell-muted" style="margin-top:4px">Товар: <b>${r.productName||r.productId}</b> · ${r.date||''}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">${acts.join('')}</div>
      </div>
      <p style="margin-top:14px;font-size:14.5px;line-height:1.6;color:var(--gray-700,#433f37)">${(r.text||'').replace(/</g,'&lt;')}</p>
      ${tags}
    </div>`;
  }).join('');
}
function approveReview(id){ LepStore.setReviewStatus(id,'approved'); renderReviews(); refreshBadges(); toast('Отзыв опубликован на сайте', true); }
function rejectReview(id){ LepStore.setReviewStatus(id,'rejected'); renderReviews(); refreshBadges(); toast('Отзыв отклонён', true); }
function delReview(id){ if(confirm('Удалить отзыв безвозвратно?')){ LepStore.deleteReview(id); renderReviews(); refreshBadges(); toast('Отзыв удалён'); } }

/* ════════ АКЦИИ И СКИДКИ ════════ */
let promoFilter = 'all';
const PROMO_THEMES = [ {v:'pink',l:'Розовая'}, {v:'dark',l:'Тёмная'}, {v:'soft',l:'Мягкая'} ];
const PROMO_LINKS = [
  {v:'catalog.html', l:'Каталог'}, {v:'delivery.html', l:'Доставка и оплата'},
  {v:'subscription.html', l:'Подписка'}, {v:'courses.html', l:'Мастер-классы'},
  {v:'opt.html', l:'Опт'}, {v:'corporate.html', l:'Корпоративным клиентам'},
];
function renderPromos(){
  const all = getPromos();
  document.querySelectorAll('#promoFilters .filter').forEach(f=>{
    const k=f.dataset.f; let n;
    if(k==='all') n=all.length;
    else if(k==='active') n=all.filter(p=>p.status!=='hidden').length;
    else if(k==='hidden') n=all.filter(p=>p.status==='hidden').length;
    else n=all.filter(p=>p.code && +p.discount>0).length;
    const fc=f.querySelector('.fc'); if(fc) fc.textContent = n;
  });
  let rows = all;
  if(promoFilter==='active') rows = all.filter(p=>p.status!=='hidden');
  else if(promoFilter==='hidden') rows = all.filter(p=>p.status==='hidden');
  else if(promoFilter==='code') rows = all.filter(p=>p.code && +p.discount>0);
  const body = document.getElementById('promosBody'); if(!body) return;
  if(!rows.length){ body.innerHTML = `<tr><td colspan="7"><div class="empty">${svg(I.ruble,1.4)}<p>Акций нет</p></div></td></tr>`; return; }
  body.innerHTML = rows.map(p=>`
    <tr>
      <td><span class="prod-badge pink" style="font-weight:800">${p.badge||'—'}</span></td>
      <td><div class="cell-strong">${p.title||''}</div><div class="cell-muted">${p.kicker||''}</div></td>
      <td>${p.code ? `<span class="tag b2b">${p.code}</span> <span class="cell-muted">−${+p.discount||0}%</span>` : '<span class="cell-muted">без кода</span>'}</td>
      <td class="cell-muted">${p.until||''}</td>
      <td class="cell-muted">${(PROMO_LINKS.find(l=>l.v===p.href)||{}).l || p.href || '—'}</td>
      <td>${p.status==='hidden' ? '<span class="status closed">Скрыта</span>' : '<span class="status done">На сайте</span>'}${p.banner?' <span class="tag">Баннер</span>':''}</td>
      <td><div class="row-acts">
        <button class="icon-btn" title="Изменить" onclick="openPromo('${p.id}')">${svg(I.edit)}</button>
        <button class="icon-btn danger" title="Удалить" onclick="delPromo('${p.id}')">${svg(I.trash)}</button>
      </div></td>
    </tr>`).join('');
}
function delPromo(id){
  const list = getPromos(); const p = list.find(x=>x.id===id);
  if(p && confirm('Удалить акцию «'+(p.title||'')+'»?')){ setPromos(list.filter(x=>x.id!==id)); renderPromos(); refreshBadges(); toast('Акция удалена'); }
}
let editingPromoId = null, promoVis = 'active';
function setPromoVis(v){ promoVis=v; document.querySelectorAll('#promoVisSeg button').forEach(b=>b.classList.toggle('active', b.dataset.vis===v)); }
function openPromo(id){
  editingPromoId = id || null;
  const p = id ? getPromos().find(x=>x.id===id) : null;
  promoVis = p && p.status==='hidden' ? 'hidden' : 'active';
  document.getElementById('drawerTitle').textContent = p ? 'Редактировать акцию' : 'Новая акция';
  document.getElementById('drawerSub').textContent = 'Покажется на странице «Акции»; промокод заработает в корзине';
  const themeOpts = PROMO_THEMES.map(t=>`<option value="${t.v}" ${p&&p.theme===t.v?'selected':''}>${t.l}</option>`).join('');
  const linkOpts = PROMO_LINKS.map(l=>`<option value="${l.v}" ${p&&p.href===l.v?'selected':''}>${l.l}</option>`).join('');
  document.getElementById('drawerBody').innerHTML = `
    <form id="promoForm" onsubmit="return savePromo(event)">
      <div class="field-row">
        <div class="field"><label>Плашка скидки</label><input type="text" id="pm-badge" value="${p?(p.badge||'').replace(/"/g,'&quot;'):''}" placeholder="−25%" required></div>
        <div class="field"><label>Надзаголовок</label><input type="text" id="pm-kicker" value="${p?(p.kicker||'').replace(/"/g,'&quot;'):''}" placeholder="Новым клиентам"></div>
      </div>
      <div class="field"><label>Заголовок</label><input type="text" id="pm-title" value="${p?(p.title||'').replace(/"/g,'&quot;'):''}" placeholder="Скидка на первый заказ" required></div>
      <div class="field"><label>Описание</label><textarea id="pm-desc" placeholder="Условия акции">${p?(p.desc||''):''}</textarea></div>
      <div class="form-divider">Промокод <span class="hint">— если задан, покупатель вводит его в корзине</span></div>
      <div class="field-row">
        <div class="field"><label>Код</label><input type="text" id="pm-code" value="${p?(p.code||''):''}" placeholder="FIRST25" style="text-transform:uppercase"></div>
        <div class="field"><label>Скидка, %</label><input type="number" id="pm-discount" value="${p&&p.discount?p.discount:''}" min="0" max="90" placeholder="0"></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label>Срок</label><input type="text" id="pm-until" value="${p?(p.until||'').replace(/"/g,'&quot;'):''}" placeholder="до 31 декабря"></div>
        <div class="field"><label>Оформление</label><select id="pm-theme">${themeOpts}</select></div>
        <div class="field"><label>Куда ведёт</label><select id="pm-href">${linkOpts}</select></div>
      </div>
      <label class="check-row" style="margin-bottom:16px"><input type="checkbox" id="pm-banner" ${p&&p.banner?'checked':''}> Показывать баннером в каталоге</label>
      <div class="field">
        <label>Видимость на сайте</label>
        <div class="seg" id="promoVisSeg">
          <button type="button" class="${promoVis==='active'?'active':''}" data-vis="active" onclick="setPromoVis('active')">Опубликована</button>
          <button type="button" class="${promoVis==='hidden'?'active':''}" data-vis="hidden" onclick="setPromoVis('hidden')">Скрыта</button>
        </div>
      </div>
    </form>`;
  document.getElementById('drawerFoot').innerHTML = `
    <button class="btn btn-ghost" onclick="closeDrawer()">Отмена</button>
    <button class="btn btn-pink" onclick="document.getElementById('promoForm').requestSubmit()">${svg(I.check)} ${p?'Сохранить':'Добавить'}</button>`;
  openDrawer();
}
function savePromo(e){
  e.preventDefault();
  const g = id => document.getElementById(id);
  const data = {
    badge: g('pm-badge').value.trim(), kicker: g('pm-kicker').value.trim(),
    title: g('pm-title').value.trim(), desc: g('pm-desc').value.trim(),
    code: g('pm-code').value.trim().toUpperCase(), discount: +g('pm-discount').value || 0,
    until: g('pm-until').value.trim(), theme: g('pm-theme').value, href: g('pm-href').value,
    banner: g('pm-banner').checked, status: promoVis,
  };
  const list = getPromos();
  if(data.banner) list.forEach(p=>{ if(p.id!==editingPromoId) p.banner = false; });
  if(editingPromoId) Object.assign(list.find(x=>x.id===editingPromoId), data);
  else list.push(Object.assign({ id:'pr'+Date.now() }, data));
  setPromos(list);
  renderPromos(); refreshBadges(); closeDrawer();
  toast('Акция сохранена — изменения уже на сайте', true);
  return false;
}

/* ════════ КАТЕГОРИИ ════════ */
function catUsage(value){ return getProducts().filter(p=>p.cat===value).length; }
function renderCats(){
  const body = document.getElementById('catsBody'); if(!body) return;
  const cats = getCats();
  body.innerHTML = cats.map((c,i)=>`
    <tr>
      <td><input type="text" value="${(c.value||'').replace(/"/g,'&quot;')}" onchange="renameCategory(${i}, this.value)" style="width:100%;padding:8px 10px;border:1px solid var(--gray-200);border-radius:8px;font:inherit"></td>
      <td><input type="text" value="${(c.pill||'').replace(/"/g,'&quot;')}" onchange="updateCategoryPill(${i}, this.value)" style="width:100%;padding:8px 10px;border:1px solid var(--gray-200);border-radius:8px;font:inherit"></td>
      <td class="num cell-muted">${catUsage(c.value)}</td>
      <td><div class="row-acts"><button class="icon-btn danger" title="Удалить" onclick="delCategory(${i})">${svg(I.trash)}</button></div></td>
    </tr>`).join('');
  const nc = document.getElementById('navCatCount'); if(nc) nc.textContent = cats.length;
}
function addCategory(){
  const name = (prompt('Название новой категории (как в карточке товара)') || '').trim();
  if(!name) return;
  const cats = getCats();
  if(cats.some(c=>c.value===name)){ toast('Такая категория уже есть'); return; }
  cats.push({ value:name, pill:name });
  setCats(cats); renderCats(); renderProducts(); toast('Категория добавлена', true);
}
function renameCategory(i, val){
  val = String(val||'').trim(); if(!val) { renderCats(); return; }
  const cats = getCats(); const old = cats[i].value;
  if(old === val) return;
  cats[i].value = val; setCats(cats);
  // Переносим товары на новое имя — каталог и карточка останутся связанными
  const prods = getProducts(); let moved = 0;
  prods.forEach(p=>{ if(p.cat===old){ p.cat = val; moved++; } });
  if(moved) setProducts(prods);
  renderCats(); renderProducts();
  toast('Категория переименована' + (moved?' · товаров перенесено: '+moved : ''), true);
}
function updateCategoryPill(i, val){
  const cats = getCats(); cats[i].pill = String(val||'').trim() || cats[i].value;
  setCats(cats); renderCats(); toast('Подпись обновлена', true);
}
function delCategory(i){
  const cats = getCats(); const c = cats[i];
  const used = catUsage(c.value);
  if(used){ toast('В категории есть товары ('+used+') — сначала перенесите их'); return; }
  if(!confirm('Удалить категорию «'+c.value+'»?')) return;
  cats.splice(i,1); setCats(cats); renderCats(); toast('Категория удалена');
}

/* ════════ НАСТРОЙКИ САЙТА ════════ */
function renderSettings(){
  const wrap = document.getElementById('settingsBody'); if(!wrap) return;
  const s = LepStore.getSettings();
  const L = s.legal || {};
  const esc = v => String(v==null?'':v).replace(/"/g,'&quot;');
  wrap.innerHTML = `
    <div class="card card-pad" style="margin-bottom:18px">
      <div class="form-divider" style="margin-top:0">Бренд и контакты <span class="hint">— шапка, подвал, меню и страница контактов</span></div>
      <div class="field-row">
        <div class="field"><label>Название бренда</label><input type="text" id="s-brand" value="${esc(s.brand)}"></div>
        <div class="field"><label>Телефон</label><input type="text" id="s-phone" value="${esc(s.phone)}"></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label>Email</label><input type="text" id="s-email" value="${esc(s.email)}"></div>
        <div class="field"><label>Email для опта</label><input type="text" id="s-optEmail" value="${esc(s.optEmail)}"></div>
        <div class="field"><label>Время работы</label><input type="text" id="s-hours" value="${esc(s.hours)}"></div>
      </div>
      <div class="field"><label>Адрес главного офиса</label><input type="text" id="s-address" value="${esc(s.address)}"></div>
      <div class="field"><label>Описание в подвале</label><textarea id="s-tagline">${String(s.tagline||'')}</textarea></div>
      <div class="field-row">
        <div class="field"><label>Верхняя плашка — город/сеть</label><input type="text" id="s-topbarNote" value="${esc(s.topbarNote)}"></div>
        <div class="field"><label>Верхняя плашка — доставка</label><input type="text" id="s-topbarDelivery" value="${esc(s.topbarDelivery)}"></div>
      </div>
      <div class="form-divider">Соцсети <span class="hint">— ссылки в шапке, подвале и меню</span></div>
      <div class="field-row">
        <div class="field"><label>Telegram</label><input type="text" id="s-tg" value="${esc(s.socials.tg)}"></div>
        <div class="field"><label>WhatsApp</label><input type="text" id="s-wa" value="${esc(s.socials.wa)}"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Instagram</label><input type="text" id="s-ig" value="${esc(s.socials.ig)}"></div>
        <div class="field"><label>VK</label><input type="text" id="s-vk" value="${esc(s.socials.vk)}"></div>
      </div>
    </div>

    <div class="card card-pad" style="margin-bottom:18px">
      <div class="form-divider" style="margin-top:0">Доставка и оплата <span class="hint">— используется в корзине и на странице доставки</span></div>
      <div class="field-row">
        <div class="field"><label>Стоимость доставки, ₽</label><input type="number" id="s-deliveryPrice" value="${+s.deliveryPrice||0}" min="0"></div>
        <div class="field"><label>Бесплатно от суммы, ₽</label><input type="number" id="s-freeFrom" value="${+s.freeDeliveryFrom||0}" min="0"></div>
      </div>
      <div class="field"><label>Условия доставки — текст</label><textarea id="s-deliveryNote">${String(s.deliveryNote||'')}</textarea></div>
      <div class="field"><label>Способы оплаты <span class="hint">— через запятую</span></label><input type="text" id="s-payMethods" value="${esc((s.payMethods||[]).join(', '))}"></div>
    </div>

    <div class="card card-pad" style="margin-bottom:18px">
      <div class="form-divider" style="margin-top:0">Магазины <span class="hint">— блоки на странице «Контакты» и точки самовывоза</span></div>
      <div id="storeRows"></div>
      <button type="button" class="btn btn-ghost btn-sm" onclick="addStoreRow()">+ Добавить магазин</button>
    </div>

    <div class="card card-pad" style="margin-bottom:18px">
      <div class="form-divider" style="margin-top:0">Реквизиты ИП <span class="hint">— подставляются в оферту, политику конфиденциальности и страницу для юрлиц. Без них ЮKassa не одобрит магазин</span></div>
      <div class="field-row">
        <div class="field"><label>Полное наименование</label><input type="text" id="s-lgName" value="${esc(L.name)}" placeholder="ИП Иванов Иван Иванович"></div>
        <div class="field"><label>Краткое наименование</label><input type="text" id="s-lgShort" value="${esc(L.shortName)}" placeholder="ИП Иванов И. И."></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label>ИНН</label><input type="text" id="s-lgInn" value="${esc(L.inn)}" placeholder="12 цифр"></div>
        <div class="field"><label>ОГРНИП</label><input type="text" id="s-lgOgrn" value="${esc(L.ogrnip)}" placeholder="15 цифр"></div>
        <div class="field"><label>Налогообложение</label><input type="text" id="s-lgVat" value="${esc(L.vat)}" placeholder="Без НДС (УСН)"></div>
      </div>
      <div class="field"><label>Адрес регистрации</label><input type="text" id="s-lgAddr" value="${esc(L.address)}"></div>
      <div class="field-row-3">
        <div class="field"><label>Банк</label><input type="text" id="s-lgBank" value="${esc(L.bank)}" placeholder="необязательно"></div>
        <div class="field"><label>БИК</label><input type="text" id="s-lgBik" value="${esc(L.bik)}" placeholder="необязательно"></div>
        <div class="field"><label>Р/счёт</label><input type="text" id="s-lgAcc" value="${esc(L.account)}" placeholder="необязательно"></div>
      </div>
      <div class="field"><label>Дата редакции документов</label><input type="text" id="s-lgUpd" value="${esc(L.updated)}" placeholder="2 сентября 2026"></div>
    </div>

    <div class="card card-pad">
      <div class="form-divider" style="margin-top:0">SEO <span class="hint">— description и keywords на всех страницах</span></div>
      <div class="field"><label>Description</label><textarea id="s-seoDesc">${String((s.seo||{}).description||'')}</textarea></div>
      <div class="field"><label>Keywords</label><input type="text" id="s-seoKeys" value="${esc((s.seo||{}).keywords)}"></div>
    </div>`;
  storeRows = (s.stores||[]).map(x=>Object.assign({}, x));
  renderStoreRows();
}
let storeRows = [];
function renderStoreRows(){
  const wrap = document.getElementById('storeRows'); if(!wrap) return;
  const esc = v => String(v==null?'':v).replace(/"/g,'&quot;');
  wrap.innerHTML = storeRows.map((st,i)=>`
    <div class="card card-pad" style="background:var(--gray-50,#f6f5f1);margin-bottom:12px">
      <div class="field-row">
        <div class="field"><label>Название <span class="hint">— можно &lt;em&gt;курсив&lt;/em&gt;</span></label><input type="text" value="${esc(st.name)}" oninput="updStore(${i},'name',this.value)"></div>
        <div class="field"><label>Метка</label><input type="text" value="${esc(st.tag)}" oninput="updStore(${i},'tag',this.value)"></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label>Адрес</label><input type="text" value="${esc(st.address)}" oninput="updStore(${i},'address',this.value)"></div>
        <div class="field"><label>Метро</label><input type="text" value="${esc(st.metro)}" oninput="updStore(${i},'metro',this.value)"></div>
        <div class="field"><label>Телефон</label><input type="text" value="${esc(st.phone)}" oninput="updStore(${i},'phone',this.value)"></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label>Часы</label><input type="text" value="${esc(st.hours)}" oninput="updStore(${i},'hours',this.value)"></div>
        <div class="field"><label>Подпись на карте</label><input type="text" value="${esc(st.pin)}" oninput="updStore(${i},'pin',this.value)"></div>
        <div class="field"><label>Запрос для маршрута</label><input type="text" value="${esc(st.mapQuery)}" oninput="updStore(${i},'mapQuery',this.value)"></div>
      </div>
      <div class="field"><label>Ссылка на карту (embed)</label><input type="text" value="${esc(st.mapEmbed)}" oninput="updStore(${i},'mapEmbed',this.value)"></div>
      <button type="button" class="btn btn-ghost btn-sm" onclick="delStoreRow(${i})">Удалить магазин</button>
    </div>`).join('') || '<div class="hint" style="padding:4px 0 12px">Магазины не добавлены.</div>';
}
function updStore(i,k,v){ if(storeRows[i]) storeRows[i][k]=v; }
function addStoreRow(){ storeRows.push({ id:'st'+Date.now(), name:'Новый магазин', tag:'', address:'', metro:'', hours:'Ежедневно<br/>09:00 — 22:00', phone:'', pin:'', mapQuery:'', mapEmbed:'' }); renderStoreRows(); }
function delStoreRow(i){ storeRows.splice(i,1); renderStoreRows(); }
function saveSettingsForm(){
  const g = id => (document.getElementById(id)||{}).value || '';
  LepStore.setSettings({
    brand: g('s-brand').trim() || 'Ракурс',
    phone: g('s-phone').trim(), email: g('s-email').trim(), optEmail: g('s-optEmail').trim(),
    hours: g('s-hours').trim(), address: g('s-address').trim(), tagline: g('s-tagline').trim(),
    topbarNote: g('s-topbarNote').trim(), topbarDelivery: g('s-topbarDelivery').trim(),
    socials: { tg:g('s-tg').trim()||'#', wa:g('s-wa').trim()||'#', ig:g('s-ig').trim()||'#', vk:g('s-vk').trim()||'#' },
    deliveryPrice: +g('s-deliveryPrice') || 0,
    freeDeliveryFrom: +g('s-freeFrom') || 0,
    deliveryNote: g('s-deliveryNote').trim(),
    payMethods: g('s-payMethods').split(',').map(x=>x.trim()).filter(Boolean),
    stores: storeRows,
    legal: {
      name: g('s-lgName').trim(), shortName: g('s-lgShort').trim(),
      inn: g('s-lgInn').trim(), ogrnip: g('s-lgOgrn').trim(), vat: g('s-lgVat').trim(),
      address: g('s-lgAddr').trim(), bank: g('s-lgBank').trim(),
      bik: g('s-lgBik').trim(), account: g('s-lgAcc').trim(),
      updated: g('s-lgUpd').trim(),
    },
    seo: { description: g('s-seoDesc').trim(), keywords: g('s-seoKeys').trim() },
  });
  toast('Настройки сохранены — обновились на всех страницах', true);
}

/* ════════ КЛИЕНТЫ ════════ */
let clientSearch = '', clientSeg = 'all';
function renderClients(){
  let rows = [...state.clients];
  if(clientSeg!=='all') rows = rows.filter(c=>c.segment===clientSeg);
  if(clientSearch){ const q=clientSearch.toLowerCase(); rows=rows.filter(c=>c.name.toLowerCase().includes(q)||c.email.toLowerCase().includes(q)||c.phone.includes(q)); }
  document.querySelectorAll('#clientFilters .filter').forEach(f=>{
    const k=f.dataset.f;
    f.querySelector('.fc').textContent = k==='all'?state.clients.length:state.clients.filter(c=>c.segment===k).length;
  });
  const body = document.getElementById('clientsBody');
  if(!rows.length){ body.innerHTML = `<tr><td colspan="6"><div class="empty">${svg(I.users,1.4)}<p>Клиентов не найдено</p></div></td></tr>`; return; }
  body.innerHTML = rows.map(c=>`
    <tr onclick="openClient('${c.id}')" style="cursor:pointer">
      <td><div class="t-cust"><div class="t-cust-av">${initials(c.name)}</div>
        <div><div class="cell-strong">${c.name}</div><div class="cell-muted">${c.email}</div></div></div></td>
      <td class="cell-muted">${c.phone}</td>
      <td class="num">${c.orders}</td>
      <td class="cell-price">${fmt(c.spent)} ₽</td>
      <td><span class="tag ${c.segment==='VIP'?'vip':c.segment==='B2B'?'b2b':''}">${c.segment}</span></td>
      <td class="cell-muted">с ${c.since}</td>
    </tr>`).join('');
}
function openClient(id){
  const c = state.clients.find(x=>x.id===id); if(!c) return;
  const orders = state.orders.filter(o=>o.customer===c.name);
  document.getElementById('drawerTitle').textContent = c.name;
  document.getElementById('drawerSub').textContent = `Клиент с ${c.since} · ${c.city}`;
  const avg = c.orders ? c.spent/c.orders : 0;
  document.getElementById('drawerBody').innerHTML = `
    <div style="display:flex;align-items:center;gap:13px;margin-bottom:18px">
      <div class="t-cust-av" style="width:52px;height:52px;font-size:17px">${initials(c.name)}</div>
      <div><div style="font-weight:800;font-size:18px;letter-spacing:-0.02em">${c.name}</div>
      <div class="cell-muted">${c.phone} · ${c.email}</div></div>
      <span class="tag ${c.segment==='VIP'?'vip':c.segment==='B2B'?'b2b':''}" style="margin-left:auto">${c.segment}</span>
    </div>
    <div class="client-detail-stats">
      <div class="cds"><div class="cds-v">${c.orders}</div><div class="cds-k">заказов</div></div>
      <div class="cds"><div class="cds-v"><em>${fmt(c.spent)}</em> ₽</div><div class="cds-k">потрачено</div></div>
      <div class="cds"><div class="cds-v">${fmt(avg)} ₽</div><div class="cds-k">средний чек</div></div>
    </div>
    <div class="drawer-section-label">История заказов</div>
    ${orders.length ? orders.map(o=>`
      <div class="detail-line-item" style="cursor:pointer" onclick="openOrder('${o.id}')">
        ${itemVisual(o.items[0],'dli-thumb')}
        <div><div class="dli-name">№ ${o.id} · ${o.items[0].name}${o.items.length>1?` +${o.items.length-1}`:''}</div>
        <div class="dli-qty">${o.date}</div></div>
        <div style="margin-left:auto;text-align:right"><div class="dli-price">${fmt(orderTotal(o))} ₽</div>
        <span class="status ${o.status}" style="margin-top:5px;font-size:11px;padding:3px 9px">${ORDER_STATUS[o.status]}</span></div>
      </div>`).join('') : '<div class="cell-muted" style="padding:8px 0">Пока нет заказов в системе.</div>'}`;
  document.getElementById('drawerFoot').innerHTML = `
    <a class="btn btn-ghost" href="tel:${c.phone.replace(/\s/g,'')}">${svg(I.phone)} Позвонить</a>
    <a class="btn btn-pink" href="mailto:${c.email}">${svg(I.mail)} Написать</a>`;
  openDrawer();
}

/* ════════ МАСТЕР-КЛАССЫ ════════ */
const MC_MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MC_LEVELS = ['Старт','Средний','Про'];
const MC_ACCENTS = [ {v:'',l:'Серый'}, {v:'pink',l:'Розовый'}, {v:'dark',l:'Тёмный'} ];
function mcDateLabel(iso){ const [y,m,d]=iso.split('-').map(Number); return `${d} ${MC_MONTHS[m-1]} ${y}`; }
function mcIsPast(iso){ const t=new Date(); const todayISO=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`; return iso < todayISO; }
function stripEm(s){ return (s||'').replace(/<\/?em>/g,''); }

let mcFilter = 'upcoming';
function renderMCs(){
  let rows = [...getMCs()].sort((a,b)=> a.date.localeCompare(b.date) || (a.time||'').localeCompare(b.time||''));
  if(mcFilter==='upcoming') rows = rows.filter(m=>!mcIsPast(m.date));
  else if(mcFilter==='past') rows = rows.filter(m=>mcIsPast(m.date));
  else if(mcFilter==='hidden') rows = rows.filter(m=>m.status==='hidden');
  document.querySelectorAll('#mcFilters .filter').forEach(f=>{
    const k=f.dataset.f; const all=getMCs(); let n;
    if(k==='all') n=all.length;
    else if(k==='upcoming') n=all.filter(m=>!mcIsPast(m.date)).length;
    else if(k==='past') n=all.filter(m=>mcIsPast(m.date)).length;
    else n=all.filter(m=>m.status==='hidden').length;
    f.querySelector('.fc').textContent = n;
  });
  const body = document.getElementById('mcBody');
  if(!rows.length){ body.innerHTML = `<tr><td colspan="7"><div class="empty">${svg(I.calendar,1.4)}<p>Мастер-классов нет</p></div></td></tr>`; return; }
  body.innerHTML = rows.map(m=>`
    <tr>
      <td><div class="mc-date"><span class="mc-date-d">${m.date.split('-')[2]}</span><span class="mc-date-m">${MC_MONTHS[+m.date.split('-')[1]-1].slice(0,3)}</span></div></td>
      <td>
        <div class="cell-strong">${m.title} ${m.featured?'<span class="tag b2b" style="margin-left:4px">Хедлайнер</span>':''}</div>
        <div class="cell-muted">${m.master} · ${m.duration} · ${m.location}</div>
      </td>
      <td class="cell-muted num">${m.time}</td>
      <td><span class="tag">${m.level||'—'}</span></td>
      <td class="cell-price">${fmt(m.price)} ₽</td>
      <td><span class="num ${m.spots<=2?'':''}" style="font-weight:700;${m.spots<=2?'color:var(--pink)':''}">${m.spots}</span> <span class="cell-muted">мест</span></td>
      <td><div class="row-acts">
        ${m.status==='hidden'?'<span class="tag" style="margin-right:4px">Скрыт</span>':''}
        <button class="icon-btn" title="Изменить" onclick="openMC('${m.id}')">${svg(I.edit)}</button>
        <button class="icon-btn danger" title="Удалить" onclick="delMC('${m.id}')">${svg(I.trash)}</button>
      </div></td>
    </tr>`).join('');
}
function delMC(id){ const list=getMCs(); const m=list.find(x=>x.id===id); if(confirm('Удалить мастер-класс «'+stripEm(m.title)+'»?')){ setMCs(list.filter(x=>x.id!==id)); renderMCs(); refreshBadges(); toast('Мастер-класс удалён'); } }

let editingMCId = null;
let mcVisState = 'active';
function openMC(id){
  editingMCId = id || null;
  const m = id ? getMCs().find(x=>x.id===id) : null;
  mcVisState = m && m.status==='hidden' ? 'hidden' : 'active';
  document.getElementById('drawerTitle').textContent = m ? 'Редактировать мастер-класс' : 'Новый мастер-класс';
  document.getElementById('drawerSub').textContent = m ? mcDateLabel(m.date) : 'Появится в календаре на странице «Мастер-классы»';
  const lvlOpts = MC_LEVELS.map(l=>`<option value="${l}" ${m&&m.level===l?'selected':''}>${l}</option>`).join('');
  const accOpts = MC_ACCENTS.map(a=>`<option value="${a.v}" ${m&&(m.tagClass||'')===a.v?'selected':''}>${a.l}</option>`).join('');
  document.getElementById('drawerBody').innerHTML = `
    <form id="mcForm" onsubmit="return saveMC(event)">
      <div class="field"><label>Название <span class="hint">— можно выделить слово курсивом через &lt;em&gt;…&lt;/em&gt;</span></label>
        <input type="text" id="mc-title" value="${m?m.title.replace(/"/g,'&quot;'):''}" placeholder="Свадебный &lt;em&gt;букет&lt;/em&gt;" required></div>
      <div class="field-row-3">
        <div class="field"><label>Дата</label><input type="date" id="mc-date" value="${m?m.date:''}" required></div>
        <div class="field"><label>Время</label><input type="text" id="mc-time" value="${m?m.time:'11:00'}" placeholder="11:00" required></div>
        <div class="field"><label>Длительность</label><input type="text" id="mc-duration" value="${m?m.duration:''}" placeholder="3 часа" required></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Преподаватель</label><input type="text" id="mc-master" value="${m?m.master.replace(/"/g,'&quot;'):''}" placeholder="Елена Смирнова" required></div>
        <div class="field"><label>Локация</label><input type="text" id="mc-location" value="${m?m.location:'Москва'}" placeholder="Москва / Zoom" required></div>
      </div>
      <div class="field-row-3">
        <div class="field"><label>Уровень</label><select id="mc-level">${lvlOpts}</select></div>
        <div class="field"><label>Цена, ₽</label><input type="number" id="mc-price" value="${m?m.price:''}" min="0" required></div>
        <div class="field"><label>Мест</label><input type="number" id="mc-spots" value="${m?m.spots:8}" min="0" required></div>
      </div>
      <div class="field-row">
        <div class="field"><label>Метка (тег)</label><input type="text" id="mc-tag" value="${m?(m.tag||'').replace(/"/g,'&quot;'):''}" placeholder="Свадебная / Тренды / Онлайн"></div>
        <div class="field"><label>Цвет метки</label><select id="mc-accent">${accOpts}</select></div>
      </div>
      <div class="field"><label>Описание</label><textarea id="mc-desc" placeholder="Что будет на занятии, что заберёт участник">${m?(m.desc||''):''}</textarea></div>
      <label class="check-row" style="margin-bottom:18px"><input type="checkbox" id="mc-featured" ${m&&m.featured?'checked':''}> Хедлайнер (выделить карточку чёрным)</label>
      <div class="field">
        <label>Видимость на сайте</label>
        <div class="seg" id="mcVisSeg">
          <button type="button" class="${mcVisState==='active'?'active':''}" data-vis="active" onclick="setMCVis('active')">Опубликован</button>
          <button type="button" class="${mcVisState==='hidden'?'active':''}" data-vis="hidden" onclick="setMCVis('hidden')">Скрыт</button>
        </div>
      </div>
    </form>`;
  document.getElementById('drawerFoot').innerHTML = `
    <button class="btn btn-ghost" onclick="closeDrawer()">Отмена</button>
    <button class="btn btn-pink" onclick="document.getElementById('mcForm').requestSubmit()">${svg(I.check)} ${m?'Сохранить':'Добавить'}</button>`;
  openDrawer();
}
function setMCVis(v){ mcVisState=v; document.querySelectorAll('#mcVisSeg button').forEach(b=>b.classList.toggle('active', b.dataset.vis===v)); }
function saveMC(e){
  e.preventDefault();
  const master = document.getElementById('mc-master').value.trim();
  const title = document.getElementById('mc-title').value.trim();
  const data = {
    title, date: document.getElementById('mc-date').value,
    time: document.getElementById('mc-time').value.trim(),
    duration: document.getElementById('mc-duration').value.trim(),
    master, masterInit: initials(master),
    location: document.getElementById('mc-location').value.trim(),
    level: document.getElementById('mc-level').value,
    price: +document.getElementById('mc-price').value || 0,
    spots: +document.getElementById('mc-spots').value || 0,
    tag: document.getElementById('mc-tag').value.trim(),
    tagClass: document.getElementById('mc-accent').value,
    desc: document.getElementById('mc-desc').value.trim(),
    featured: document.getElementById('mc-featured').checked,
    status: mcVisState,
  };
  if(!data.tag) data.tag = data.level || 'Занятие';
  const list = getMCs();
  if(editingMCId){ Object.assign(list.find(x=>x.id===editingMCId), data); toast('Мастер-класс сохранён', true); }
  else { list.push(Object.assign({ id:'m'+Date.now() }, data)); toast('Мастер-класс добавлен', true); }
  setMCs(list);
  renderMCs(); refreshBadges(); closeDrawer();
  return false;
}

/* ════════ DRAWER ════════ */
function openDrawer(){ document.getElementById('drawer').classList.add('show'); document.getElementById('drawerBg').classList.add('show'); document.body.style.overflow='hidden'; }
function closeDrawer(){ document.getElementById('drawer').classList.remove('show'); document.getElementById('drawerBg').classList.remove('show'); document.body.style.overflow=''; }

/* ════════ TOAST ════════ */
let toastTimer;
function toast(msg, ok){
  const wrap = document.getElementById('toastWrap');
  const t = document.createElement('div');
  t.className = 'toast'+(ok?' ok':'');
  t.innerHTML = svg(ok?I.check:I.bell,2)+'<span>'+msg+'</span>';
  wrap.appendChild(t);
  setTimeout(()=>{ t.style.transition='opacity 0.3s, transform 0.3s'; t.style.opacity='0'; t.style.transform='translateY(10px)'; setTimeout(()=>t.remove(),300); }, 2600);
}

/* ════════ БЕЙДЖИ / СЧЁТЧИКИ ════════ */
function refreshBadges(){
  const activeOrders = state.orders.filter(o=>['new','processing','assembling','delivery'].includes(o.status)).length;
  const newApps = state.applications.filter(a=>a.status==='new').length;
  document.getElementById('navOrdersCount').textContent = activeOrders;
  document.getElementById('navProdCount').textContent = getProducts().length;
  document.getElementById('navMCCount').textContent = getMCs().filter(m=>!mcIsPast(m.date) && m.status!=='hidden').length;
  document.getElementById('navClientsCount').textContent = state.clients.length;
  const appEl = document.getElementById('navAppsCount');
  appEl.textContent = newApps; appEl.style.display = newApps?'':'none';
  const pc = document.getElementById('navPromoCount');
  if(pc) pc.textContent = getPromos().filter(p=>p.status!=='hidden').length;
  const cc = document.getElementById('navCatCount');
  if(cc) cc.textContent = getCats().length;
  const pendingRv = LepStore.getPendingReviews().length;
  const rvEl = document.getElementById('navReviewsCount');
  if(rvEl){ rvEl.textContent = pendingRv; rvEl.style.display = pendingRv?'':'none'; }
  document.getElementById('topbarPing').style.display = (newApps||pendingRv||state.orders.some(o=>o.status==='new'))?'':'none';
}

/* ════════ СБРОС ════════ */
function resetData(){
  if(confirm('Сбросить все данные к демо-состоянию? Загруженные фото, товары и мастер-классы вернутся к исходным.')){
    localStorage.removeItem(LS); LepStore.reset(); state = JSON.parse(JSON.stringify(DEFAULTS)); renderAll(); toast('Данные сброшены к демо', true);
  }
}

/* ════════ УВЕДОМЛЕНИЯ ════════ */
function renderNotifs(){
  const pop = document.getElementById('notifPop');
  const newOrders = state.orders.filter(o=>o.status==='new').length;
  const newApps = state.applications.filter(a=>a.status==='new').length;
  const pendingRv = LepStore.getPendingReviews().length;
  const items = [];
  if(newOrders) items.push({ic:I.bag, label:'Новые заказы', sub:'Ждут подтверждения', count:newOrders, panel:'orders'});
  if(newApps) items.push({ic:I.inbox, label:'Новые заявки', sub:'Опт, мастер-классы, обращения', count:newApps, panel:'applications'});
  if(pendingRv) items.push({ic:I.star, label:'Отзывы на модерации', sub:'Ждут публикации', count:pendingRv, panel:'reviews'});
  pop.innerHTML = '<div class="notif-head">Уведомления</div>' + (items.length
    ? '<div class="notif-list">' + items.map(it => `<div class="notif-row" onclick="closeNotifs();goPanel('${it.panel}')"><div class="notif-ic">${svg(it.ic,1.7)}</div><div class="notif-info"><div class="notif-label">${it.label}</div><div class="notif-sub">${it.sub}</div></div><div class="notif-count">${it.count}</div></div>`).join('') + '</div>'
    : '<div class="notif-empty">Новых уведомлений нет</div>');
}
function toggleNotifs(e){
  e.stopPropagation();
  const pop = document.getElementById('notifPop');
  if(pop.classList.contains('show')){ closeNotifs(); return; }
  renderNotifs();
  pop.classList.add('show');
  setTimeout(()=>document.addEventListener('click', onDocClickNotifs), 0);
}
function closeNotifs(){
  document.getElementById('notifPop').classList.remove('show');
  document.removeEventListener('click', onDocClickNotifs);
}
function onDocClickNotifs(e){
  const pop = document.getElementById('notifPop'), btn = document.getElementById('notifBtn');
  if(!pop.contains(e.target) && e.target!==btn && !btn.contains(e.target)) closeNotifs();
}

/* ════════ МОБИЛЬНОЕ МЕНЮ ════════ */
function toggleSidebar(){ document.querySelector('.side').classList.toggle('open'); document.getElementById('scrim').classList.toggle('show'); }
function closeSidebar(){ document.querySelector('.side').classList.remove('open'); document.getElementById('scrim').classList.remove('show'); }

/* ════════ INIT ════════ */
function renderAll(){ renderDashboard(); renderOrders(); renderProducts(); renderMCs(); renderApps(); renderPromos(); renderReviews(); renderClients(); renderCats(); renderSettings(); refreshBadges(); }
function init(){
  // nav
  document.querySelectorAll('.side-item[data-panel]').forEach(b=> b.addEventListener('click', ()=>goPanel(b.dataset.panel)));
  // order filters
  document.querySelectorAll('#orderFilters .filter').forEach(f=> f.addEventListener('click', ()=>{ document.querySelectorAll('#orderFilters .filter').forEach(x=>x.classList.remove('active')); f.classList.add('active'); orderFilter=f.dataset.f; renderOrders(); }));
  document.getElementById('orderSearchInput').addEventListener('input', e=>{ orderSearch=e.target.value; renderOrders(); });
  // product filters / view / search
  document.querySelectorAll('#prodFilters .filter').forEach(f=> f.addEventListener('click', ()=>{ document.querySelectorAll('#prodFilters .filter').forEach(x=>x.classList.remove('active')); f.classList.add('active'); prodFilter=f.dataset.f; renderProducts(); }));
  document.querySelectorAll('#prodViewSeg button').forEach(b=> b.addEventListener('click', ()=>{ document.querySelectorAll('#prodViewSeg button').forEach(x=>x.classList.remove('active')); b.classList.add('active'); prodView=b.dataset.view; renderProducts(); }));
  document.getElementById('prodSearchInput').addEventListener('input', e=>{ prodSearch=e.target.value; renderProducts(); });
  // app filters
  document.querySelectorAll('#appFilters .filter').forEach(f=> f.addEventListener('click', ()=>{ document.querySelectorAll('#appFilters .filter').forEach(x=>x.classList.remove('active')); f.classList.add('active'); appFilter=f.dataset.f; renderApps(); }));
  // promo filters
  document.querySelectorAll('#promoFilters .filter').forEach(f=> f.addEventListener('click', ()=>{ document.querySelectorAll('#promoFilters .filter').forEach(x=>x.classList.remove('active')); f.classList.add('active'); promoFilter=f.dataset.f; renderPromos(); }));
  // review filters
  document.querySelectorAll('#reviewFilters .filter').forEach(f=> f.addEventListener('click', ()=>{ document.querySelectorAll('#reviewFilters .filter').forEach(x=>x.classList.remove('active')); f.classList.add('active'); reviewFilter=f.dataset.f; renderReviews(); }));
  // masterclass filters
  document.querySelectorAll('#mcFilters .filter').forEach(f=> f.addEventListener('click', ()=>{ document.querySelectorAll('#mcFilters .filter').forEach(x=>x.classList.remove('active')); f.classList.add('active'); mcFilter=f.dataset.f; renderMCs(); }));
  // client filters / search
  document.querySelectorAll('#clientFilters .filter').forEach(f=> f.addEventListener('click', ()=>{ document.querySelectorAll('#clientFilters .filter').forEach(x=>x.classList.remove('active')); f.classList.add('active'); clientSeg=f.dataset.f; renderClients(); }));
  document.getElementById('clientSearchInput').addEventListener('input', e=>{ clientSearch=e.target.value; renderClients(); });
  // esc closes drawer
  document.addEventListener('keydown', e=>{ if(e.key==='Escape') closeDrawer(); });
  renderAll();
}
document.addEventListener('DOMContentLoaded', init);
