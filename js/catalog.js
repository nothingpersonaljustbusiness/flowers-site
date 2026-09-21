/* ════════════════════════════════════════════════════════════════
   РАКУРС · Каталог — витрина на общем хранилище (store.js)
   Товары и таксономия фильтров приходят из LepStore:
   админка добавляет/правит товар → каталог сразу видит изменения.
═══════════════════════════════════════════════════════════════════ */

/* ─── Данные ─── */
const F = LepStore.getFilters();
const ALL = LepStore.getPublishedProducts();
const PRICE_CAP = Math.max(10000, Math.ceil(Math.max(0, ...ALL.map(p => p.price)) / 1000) * 1000);

/* ─── Состояние фильтров ─── */
const fState = {
  cat: null,
  colors: new Set(),
  occasions: new Set(),
  sizes: new Set(),
  flowers: new Set(),
  styles: new Set(),
  priceMin: 0,
  priceMax: PRICE_CAP,
  inStock: false, discount: false, isNew: false,
  sort: 'pop',
};
const groupOpen = { price: true, color: true, occasion: true, size: true, flowers: false, style: false, extra: true };
let VIEW = [];

const fmtN = n => n.toLocaleString('ru-RU');
function declOf(n, forms) {
  n = Math.abs(n) % 100;
  const n1 = n % 10;
  if (n > 10 && n < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

/* ─── Фильтрация ─── */
function matches(p, skip) {
  if (skip !== 'cat' && fState.cat && p.cat !== fState.cat) return false;
  if (skip !== 'price' && (p.price < fState.priceMin || p.price > fState.priceMax)) return false;
  if (skip !== 'colors' && fState.colors.size && !fState.colors.has(p.color)) return false;
  if (skip !== 'occasions' && fState.occasions.size && !(p.occasions || []).some(o => fState.occasions.has(o))) return false;
  if (skip !== 'sizes' && fState.sizes.size && !fState.sizes.has(p.sizeCode)) return false;
  if (skip !== 'flowers' && fState.flowers.size && !(p.flowers || []).some(fl => fState.flowers.has(fl))) return false;
  if (skip !== 'styles' && fState.styles.size && !fState.styles.has(p.style)) return false;
  if (fState.inStock && !(p.stock > 0)) return false;
  if (fState.discount && !p.oldPrice) return false;
  if (fState.isNew && !p.isNew) return false;
  return true;
}
function countFor(kind, test) { return ALL.filter(p => matches(p, kind) && test(p)).length; }

function getFiltered() {
  const items = ALL.filter(p => matches(p));
  const disc = p => p.oldPrice ? (p.oldPrice - p.price) / p.oldPrice : 0;
  switch (fState.sort) {
    case 'new':  items.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || (b.sold || 0) - (a.sold || 0)); break;
    case 'asc':  items.sort((a, b) => a.price - b.price); break;
    case 'desc': items.sort((a, b) => b.price - a.price); break;
    case 'disc': items.sort((a, b) => disc(b) - disc(a)); break;
    default:     items.sort((a, b) => (b.sold || 0) - (a.sold || 0));
  }
  return items;
}

function activeCount() { return activePills().length; }

/* ─── Категории-пилюли ─── */
function renderCatPills() {
  const total = countFor('cat', () => true);
  let html = `<button class="cat-pill${!fState.cat ? ' active' : ''}" data-filter="cat" data-value="">Всё <span class="badge">${total}</span></button>`;
  html += F.categories.map(c => {
    const n = countFor('cat', p => p.cat === c.value);
    return `<button class="cat-pill${fState.cat === c.value ? ' active' : ''}" data-filter="cat" data-value="${c.value}">${c.pill} <span class="badge">${n}</span></button>`;
  }).join('');
  document.getElementById('catPills').innerHTML = html;
}

/* ─── Сайдбар фильтров (рендер из таксономии) ─── */
function groupHTML(key, title, body) {
  return `<div class="filter-group${groupOpen[key] ? ' open' : ''}" data-group="${key}">
    <button class="filter-head" onclick="toggleGroup(this)">${title}<span class="filter-toggle"></span></button>
    <div class="filter-body">${body}</div>
  </div>`;
}

function filtersHTML(withSlider) {
  const slider = withSlider ? `
    <div class="range-track" id="rangeTrack">
      <div class="range-fill" id="rangeFill"></div>
      <div class="range-thumb" id="thumbMin" data-edge="min"></div>
      <div class="range-thumb" id="thumbMax" data-edge="max"></div>
    </div>` : '';
  const price = `<div class="price-range">${slider}
    <div class="range-inputs">
      <input type="text" class="range-input" data-edge="min" value="${fmtN(fState.priceMin)}">
      <span class="range-sep">—</span>
      <input type="text" class="range-input" data-edge="max" value="${fmtN(fState.priceMax)}">
    </div></div>`;

  const colors = `<div class="color-grid">` + F.colors.map(c => {
    const style = `--clr: ${c.clr}${c.border ? '; border: 2px solid var(--gray-200)' : ''}`;
    return `<button class="color${fState.colors.has(c.value) ? ' active' : ''}" style="${style}" title="${c.value}" data-filter="colors" data-value="${c.value}"></button>`;
  }).join('') + `</div>`;

  const occ = `<div class="chips">` + F.occasions.map(o =>
    `<button class="chip${fState.occasions.has(o) ? ' active' : ''}" data-filter="occasions" data-value="${o}">${o}</button>`
  ).join('') + `</div>`;

  const sizes = `<div class="chips">` + F.sizes.map(s =>
    `<button class="chip${fState.sizes.has(s.value) ? ' active' : ''}" data-filter="sizes" data-value="${s.value}">${s.label}</button>`
  ).join('') + `</div>`;

  const checkRow = (kind, value, n) => `
    <div class="check" data-filter="${kind}" data-value="${value}">
      <input type="checkbox" tabindex="-1"${fState[kind].has(value) ? ' checked' : ''}>
      <span class="check-box"></span>
      <span class="check-label">${value} <span class="check-count">${n}</span></span>
    </div>`;

  const flowers = `<div class="filter-search">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
      <input type="text" placeholder="Найти цветок..." oninput="filterComposition(this)">
    </div>
    <div class="check-list">` + F.flowers.map(fl =>
      checkRow('flowers', fl, countFor('flowers', p => (p.flowers || []).includes(fl)))
    ).join('') + `</div>`;

  const styles = `<div class="check-list">` + F.styles.map(st =>
    checkRow('styles', st, countFor('styles', p => p.style === st))
  ).join('') + `</div>`;

  const extra = [
    ['inStock', 'В наличии'],
    ['discount', 'Со скидкой'],
    ['isNew', 'Новинки'],
  ].map(([k, label]) =>
    `<div class="toggle-row" data-toggle="${k}"><span class="toggle-label">${label}</span><div class="toggle${fState[k] ? ' on' : ''}"></div></div>`
  ).join('');

  return groupHTML('price', 'Цена, ₽', price)
       + groupHTML('color', 'Цвет', colors)
       + groupHTML('occasion', 'Повод', occ)
       + groupHTML('size', 'Размер', sizes)
       + groupHTML('flowers', 'Состав', flowers)
       + groupHTML('style', 'Стиль', styles)
       + groupHTML('extra', 'Дополнительно', extra);
}

function renderSidebar() {
  document.getElementById('sidebarFilters').innerHTML = filtersHTML(true);
  updateSliderUI();
  if (document.getElementById('drawer').classList.contains('open')) {
    document.getElementById('drawerBody').innerHTML = filtersHTML(false);
  }
}

function toggleGroup(btn) {
  const g = btn.parentElement;
  g.classList.toggle('open');
  if (g.dataset.group) groupOpen[g.dataset.group] = g.classList.contains('open');
}

function filterComposition(input) {
  const v = input.value.trim().toLowerCase();
  input.closest('.filter-body').querySelectorAll('.check').forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(v) ? '' : 'none';
  });
}

/* ─── Ползунок цены (делегированные слушатели, переживают перерисовку) ─── */
let dragEdge = null;
function updateSliderUI() {
  const track = document.getElementById('rangeTrack');
  if (!track) return;
  const pMin = (fState.priceMin / PRICE_CAP) * 100;
  const pMax = (fState.priceMax / PRICE_CAP) * 100;
  document.getElementById('thumbMin').style.left = pMin + '%';
  document.getElementById('thumbMax').style.left = pMax + '%';
  const fill = document.getElementById('rangeFill');
  fill.style.left = pMin + '%';
  fill.style.right = (100 - pMax) + '%';
  document.querySelectorAll('#sidebarFilters .range-input').forEach(i => {
    i.value = fmtN(i.dataset.edge === 'min' ? fState.priceMin : fState.priceMax);
  });
}
function thumbMove(clientX) {
  const track = document.getElementById('rangeTrack');
  if (!track) return;
  const rect = track.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const val = Math.round((pct * PRICE_CAP) / 100) * 100;
  if (dragEdge === 'min') fState.priceMin = Math.max(0, Math.min(val, fState.priceMax - 500));
  else fState.priceMax = Math.max(Math.min(val, PRICE_CAP), fState.priceMin + 500);
  updateSliderUI();
}
document.addEventListener('mousedown', e => {
  const t = e.target.closest('.range-thumb');
  if (t) { dragEdge = t.dataset.edge; document.body.style.userSelect = 'none'; e.preventDefault(); }
});
document.addEventListener('mousemove', e => { if (dragEdge) thumbMove(e.clientX); });
document.addEventListener('mouseup', () => { if (dragEdge) { dragEdge = null; document.body.style.userSelect = ''; apply(); } });
document.addEventListener('touchstart', e => {
  const t = e.target.closest('.range-thumb');
  if (t) dragEdge = t.dataset.edge;
}, { passive: true });
document.addEventListener('touchmove', e => { if (dragEdge) thumbMove(e.touches[0].clientX); }, { passive: true });
document.addEventListener('touchend', () => { if (dragEdge) { dragEdge = null; apply(); } });

document.addEventListener('change', e => {
  const inp = e.target.closest('.range-input');
  if (!inp) return;
  const v = parseInt(inp.value.replace(/\D/g, ''), 10) || 0;
  if (inp.dataset.edge === 'min') fState.priceMin = Math.max(0, Math.min(v, fState.priceMax - 500));
  else fState.priceMax = Math.max(fState.priceMin + 500, Math.min(v, PRICE_CAP));
  apply();
});

/* ─── Делегированные клики по фильтрам (работают и в моб. шторке) ─── */
document.addEventListener('click', e => {
  const f = e.target.closest('[data-filter]');
  if (f) {
    const k = f.dataset.filter, v = f.dataset.value;
    if (k === 'cat') fState.cat = (v && fState.cat !== v) ? v : null;
    else { const s = fState[k]; if (s.has(v)) s.delete(v); else s.add(v); }
    apply();
    return;
  }
  const t = e.target.closest('[data-toggle]');
  if (t) { fState[t.dataset.toggle] = !fState[t.dataset.toggle]; apply(); return; }
  const rm = e.target.closest('[data-remove]');
  if (rm) { removeFilter(rm.dataset.remove, rm.dataset.value); return; }
  if (!e.target.closest('#sortWrap')) {
    const sw = document.getElementById('sortWrap');
    if (sw) sw.classList.remove('open');
  }
});

/* ─── Активные фильтры (пилюли над выдачей) ─── */
function activePills() {
  const pills = [];
  if (fState.cat) {
    const c = F.categories.find(x => x.value === fState.cat);
    pills.push({ k: 'cat', v: fState.cat, label: c ? c.pill : fState.cat });
  }
  fState.colors.forEach(v => pills.push({ k: 'colors', v, label: v }));
  fState.occasions.forEach(v => pills.push({ k: 'occasions', v, label: v }));
  fState.sizes.forEach(v => {
    const s = F.sizes.find(x => x.value === v);
    pills.push({ k: 'sizes', v, label: s ? s.label : v });
  });
  fState.flowers.forEach(v => pills.push({ k: 'flowers', v, label: v }));
  fState.styles.forEach(v => pills.push({ k: 'styles', v, label: v }));
  if (fState.priceMin > 0 || fState.priceMax < PRICE_CAP) pills.push({ k: 'price', v: '', label: `${fmtN(fState.priceMin)} — ${fmtN(fState.priceMax)} ₽` });
  if (fState.inStock) pills.push({ k: 'inStock', v: '', label: 'В наличии' });
  if (fState.discount) pills.push({ k: 'discount', v: '', label: 'Со скидкой' });
  if (fState.isNew) pills.push({ k: 'isNew', v: '', label: 'Новинки' });
  return pills;
}
function renderActiveFilters() {
  const pills = activePills();
  document.getElementById('activeFilters').innerHTML = pills.map(p =>
    `<div class="active-filter">${p.label} <button data-remove="${p.k}" data-value="${p.v}">×</button></div>`
  ).join('');
  document.getElementById('activeClear').style.display = pills.length ? '' : 'none';
  const badge = document.getElementById('mobFilterCount');
  if (badge) {
    badge.textContent = pills.length;
    badge.style.display = pills.length ? '' : 'none';
  }
}
function removeFilter(k, v) {
  if (k === 'cat') fState.cat = null;
  else if (k === 'price') { fState.priceMin = 0; fState.priceMax = PRICE_CAP; }
  else if (k === 'inStock' || k === 'discount' || k === 'isNew') fState[k] = false;
  else fState[k].delete(v);
  apply();
}
function resetFilters() {
  fState.cat = null;
  ['colors', 'occasions', 'sizes', 'flowers', 'styles'].forEach(k => fState[k].clear());
  fState.priceMin = 0;
  fState.priceMax = PRICE_CAP;
  fState.inStock = fState.discount = fState.isNew = false;
  apply();
}

/* ─── Сортировка ─── */
const SORT_LABELS = { pop: 'По популярности', new: 'Сначала новые', asc: 'Цена: по возрастанию', desc: 'Цена: по убыванию', disc: 'По скидке' };
function setSort(key, el) {
  fState.sort = key;
  document.getElementById('sortCurrent').textContent = SORT_LABELS[key];
  document.querySelectorAll('.sort-item').forEach(i => i.classList.remove('active'));
  if (el) el.classList.add('active');
  document.getElementById('sortWrap').classList.remove('open');
  apply();
}

/* ─── Применение: всё пересчитать и перерисовать ─── */
function apply() {
  VIEW = getFiltered();
  renderCatPills();
  renderSidebar();
  renderActiveFilters();
  document.getElementById('resultsCount').textContent = VIEW.length;
  const word = document.getElementById('resultsWord');
  if (word) word.textContent = declOf(VIEW.length, ['товар', 'товара', 'товаров']);
  renderProducts();
  const btn = document.getElementById('drawerApplyBtn');
  if (btn) btn.textContent = `Показать ${VIEW.length} ${declOf(VIEW.length, ['товар', 'товара', 'товаров'])}`;
}

/* ─── Карточки товаров ─── */
/* Баннер в сетке — из акций админки (тот, у кого включён «Показывать баннером») */
function currentBanner() {
  const pr = (window.LepStore && LepStore.getBannerPromo) ? LepStore.getBannerPromo() : null;
  if (!pr) return null;
  return {
    after: 6,
    type: pr.theme === 'dark' ? 'dark' : 'gradient',
    tag: pr.kicker || 'Акция',
    title: (pr.title || '') + (pr.badge ? ' <em>' + pr.badge + '</em>' : ''),
    desc: [pr.desc, pr.code ? 'Промокод ' + pr.code + ' — введите в корзине.' : ''].filter(Boolean).join(' '),
    cta: pr.code ? 'Код ' + pr.code + ' →' : 'Подробнее →',
    href: 'akcii.html',
    art: (pr.badge || '%').replace(/[^0-9%]/g, '').slice(0, 3) || '%',
  };
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  const BANNER = currentBanner();
  const showBanner = !!BANNER && activeCount() === 0 && VIEW.length > BANNER.after + 1;
  let html = '';
  VIEW.forEach((p, i) => {
    html += cardHTML(p, i);
    if (showBanner && i === BANNER.after) html += bannerHTML(BANNER);
  });
  grid.innerHTML = html;
  document.getElementById('emptyState').style.display = VIEW.length ? 'none' : 'block';
  attachCardEvents();
}

function cardHTML(p, idx) {
  const photos = (p.photos && p.photos.length) ? p.photos : ['linear-gradient(135deg,#f4f3f0 0%,#d5cebf 100%)'];
  const photosHTML = photos.map((bg, i) => `<div class="card-photo${i === 0 ? ' active' : ''}" style="background: ${bg};"></div>`).join('');
  const dotsHTML = photos.length > 1 ? photos.map((_, i) => `<div class="card-dot${i === 0 ? ' active' : ''}"></div>`).join('') : '';
  const segmentsHTML = photos.map((_, i) => `<div data-idx="${i}"></div>`).join('');

  const isFeatured = p.featured;
  /* Остаток приходит с сервера уже с вычетом резервов. 0 — товар остаётся в каталоге,
     но купить его нельзя. */
  const soldOut = p.stock !== undefined ? !(p.stock > 0) : (p.inStock === false);
  const oldPriceHTML = p.oldPrice ? `<span class="old">${fmtN(p.oldPrice)} ₽</span>` : '';
  const badgeHTML = p.badge && !isFeatured ? `<div class="card-badge ${p.badgeClass || ''}">${p.badge}</div>` : '';
  const ribbonHTML = isFeatured && p.ribbon ? `
    <div class="card-ribbon">${p.ribbon}</div>
    <div class="card-ribbon-sub">${p.ribbonSub || ''}</div>` : '';

  const listExtras = `
    <div class="list-extras">
      <div class="list-meta">
        <div>Размер<strong>${p.size || '—'}</strong></div>
        <div>Свежесть<strong>5-7 дней</strong></div>
      </div>
      <div class="list-rating">
        <span class="stars">★★★★★</span>
        <span>${p.rating || 4.8} · ${p.reviews || 0} отзывов</span>
      </div>
      <div class="list-desc">${p.desc || ''}</div>
    </div>`;

  return `
    <article class="card${isFeatured ? ' featured' : ''}" data-idx="${idx}" data-id="${p.id}">
      <div class="card-img-wrap" style="--photos: ${photos.length};">
        <div class="card-photos">${photosHTML}</div>
        ${ribbonHTML}
        <div class="card-dots">${dotsHTML}</div>
        ${badgeHTML}
        ${soldOut ? '<div class="card-soldout">Нет в наличии</div>' : ''}
        <button class="card-fav${LepStore.isFavorite(p.id) ? ' on' : ''}" aria-label="В избранное" onclick="event.stopPropagation(); toggleCardFav(this,'${p.id}');">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
        </button>
        <div class="card-actions">
          <button class="card-eye-btn" onclick="event.stopPropagation(); openModal(${idx})" aria-label="Быстрый просмотр" title="Быстрый просмотр">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="card-1click-btn" onclick="event.stopPropagation(); open1ClickFor(${idx})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>
            <span>В 1 клик</span>
          </button>
        </div>
        <div class="card-segments">${segmentsHTML}</div>
      </div>
      <div class="card-info">
        <div class="card-cat">${p.cat}</div>
        <div class="card-name">${p.name}</div>
        ${listExtras}
        <div class="card-row">
          <div class="card-price">
            ${oldPriceHTML}
            ${fmtN(p.price)} ₽
          </div>
          <div class="card-qty" data-id="${p.id}">
            <button class="qty-minus" onclick="event.stopPropagation(); cardQtyStep('${p.id}',-1)" aria-label="Меньше">−</button>
            <span class="qty-val">0</span>
            <button class="qty-plus" onclick="event.stopPropagation(); cardQtyStep('${p.id}',1)" aria-label="Больше">+</button>
          </div>
          <button class="list-add-btn"${soldOut ? ' disabled aria-disabled="true" title="Товар закончился"' : ''} onclick="event.stopPropagation(); addToCart(${idx})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>
            ${soldOut ? 'Нет в наличии' : 'В корзину'}
          </button>
          <button class="list-1click-btn"${soldOut ? ' disabled aria-disabled="true"' : ''} onclick="event.stopPropagation(); open1ClickFor(${idx})">Купить в 1 клик</button>
        </div>
      </div>
    </article>`;
}

function bannerHTML(b) {
  return `
    <div class="banner-card ${b.type}">
      <span class="banner-bg-art">${b.art || 'P'}</span>
      <div>
        <div class="banner-tag">${b.tag}</div>
        <h3 class="banner-title">${b.title}</h3>
        <p class="banner-desc">${b.desc}</p>
      </div>
      <a href="${b.href || 'akcii.html'}" class="banner-cta">${b.cta}
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:14px;height:14px;"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
      </a>
    </div>`;
}

function cardQtyStep(id, delta) {
  if (!window.LepCart) return;
  const ex = LepCart.find(id);
  if (!ex) {
    if (delta > 0) {
      const p = ALL.find(x => x.id === id) || VIEW.find(x => x.id === id);
      if (p) { LepCart.add(cartItemFrom(p), 1); LepCart.toast('Добавлено в корзину'); }
    }
    return;
  }
  const next = (ex.qty || 1) + delta;
  if (next <= 0) LepCart.remove(id); else LepCart.setQty(id, next);
}
function syncCardQty() {
  document.querySelectorAll('.card-qty').forEach(el => {
    const id = el.dataset.id;
    const it = window.LepCart ? LepCart.find(id) : null;
    const q = it ? (it.qty || 0) : 0;
    const val = el.querySelector('.qty-val');
    if (val) val.textContent = q;
    el.classList.toggle('has-qty', q > 0);
  });
}
window.addEventListener('lep-cart-change', syncCardQty);

function attachCardEvents() {
  syncCardQty();
  document.querySelectorAll('.card').forEach(card => {
    const wrap = card.querySelector('.card-img-wrap');
    const photos = card.querySelectorAll('.card-photo');
    const dots = card.querySelectorAll('.card-dot');

    if (photos.length > 1) {
      wrap.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const idx = Math.min(photos.length - 1, Math.floor((x / rect.width) * photos.length));
        photos.forEach((p, i) => p.classList.toggle('active', i === idx));
        dots.forEach((d, i) => d.classList.toggle('active', i === idx));
      });
      wrap.addEventListener('mouseleave', () => {
        photos.forEach((p, i) => p.classList.toggle('active', i === 0));
        dots.forEach((d, i) => d.classList.toggle('active', i === 0));
      });
      let touchStartX = 0, currentPhoto = 0;
      wrap.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; }, { passive: true });
      wrap.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 30) {
          currentPhoto = (currentPhoto + (dx < 0 ? 1 : -1) + photos.length) % photos.length;
          photos.forEach((p, i) => p.classList.toggle('active', i === currentPhoto));
          dots.forEach((d, i) => d.classList.toggle('active', i === currentPhoto));
        }
      });
    }

    card.addEventListener('click', (e) => {
      if (e.target.closest('.card-actions, .card-fav, .card-add, .list-add-btn, .list-1click-btn, .card-quick-btn')) return;
      window.location.href = 'product.html?id=' + encodeURIComponent(card.dataset.id);
    });
  });
}

/* ─── Быстрый просмотр ─── */
let currentProduct = null;

function openModal(idx) {
  const p = VIEW[idx];
  if (!p) return;
  currentProduct = { ...p, idx };
  const photos = (p.photos && p.photos.length) ? p.photos : ['linear-gradient(135deg,#f4f3f0 0%,#d5cebf 100%)'];

  document.getElementById('modalCat').textContent = p.cat;
  document.getElementById('modalTitle').textContent = p.name;
  document.getElementById('modalReviews').textContent = `${p.rating || 4.8} · ${p.reviews || 0} отзывов`;
  document.getElementById('modalPrice').textContent = fmtN(p.price) + ' ₽';
  const oldP = document.getElementById('modalOldPrice');
  const disc = document.getElementById('modalDiscount');
  if (p.oldPrice) {
    oldP.style.display = '';
    disc.style.display = '';
    oldP.textContent = fmtN(p.oldPrice) + ' ₽';
    disc.textContent = '−' + Math.round((1 - p.price / p.oldPrice) * 100) + '%';
  } else {
    oldP.style.display = 'none';
    disc.style.display = 'none';
  }
  document.getElementById('modalDesc').textContent = p.desc || '';

  const attrs = document.querySelectorAll('.modal-attr-value');
  if (attrs[0]) attrs[0].textContent = p.size || '—';
  if (attrs[1]) attrs[1].textContent = p.composition || '—';

  const mainImg = document.getElementById('modalMainImg');
  mainImg.style.background = photos[0];
  const thumbs = document.getElementById('modalThumbs');
  thumbs.innerHTML = photos.map((bg, i) =>
    `<div class="modal-thumb${i === 0 ? ' active' : ''}" style="background: ${bg};" data-idx="${i}"></div>`
  ).join('');
  thumbs.querySelectorAll('.modal-thumb').forEach(t => {
    t.addEventListener('click', () => {
      const i = parseInt(t.dataset.idx, 10);
      mainImg.style.opacity = '0';
      setTimeout(() => {
        mainImg.style.background = photos[i];
        mainImg.style.opacity = '1';
      }, 150);
      thumbs.querySelectorAll('.modal-thumb').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
    });
  });

  document.getElementById('modalQty').value = 1;
  // Размеры с ценами относительно базовой (M = базовая цена товара)
  renderModalSizes(p);
  document.getElementById('modal').classList.add('open');
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal() {
  document.getElementById('modal').classList.remove('open');
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeModal(); closePopup(); closeDrawer(); }
});

function modalQtyChange(d) {
  const input = document.getElementById('modalQty');
  let v = parseInt(input.value, 10) || 1;
  v = Math.max(1, Math.min(99, v + d));
  input.value = v;
  updateModalTotals();
}

/* ─── Размеры и живой пересчёт цены в быстром просмотре ─── */
const SIZE_DEFS = [
  { code: 'S', label: 'S', mult: 0.78 },
  { code: 'M', label: 'M', mult: 1.0 },
  { code: 'L', label: 'L', mult: 1.24 },
  { code: 'XL', label: 'XL', mult: 1.58 },
];
let modalSel = null; // { code, price, oldPrice }
function roundPrice(n) { return Math.round(n / 10) * 10; }
function renderModalSizes(p) {
  const wrap = document.getElementById('modalSizes');
  if (!wrap) return;
  const base = p.price || 0;
  const baseOld = p.oldPrice || 0;
  // Размер товара по умолчанию (sizeCode) — выбран; если нет, M
  const def = SIZE_DEFS.find(s => s.code === p.sizeCode) ? p.sizeCode : 'M';
  // Нормируем множители так, чтобы цена при «родном» размере = цене товара из каталога
  const anchor = (SIZE_DEFS.find(s => s.code === def) || { mult: 1 }).mult;
  wrap.innerHTML = SIZE_DEFS.map(s => {
    const k = s.mult / anchor;
    const pr = roundPrice(base * k);
    return `<button class="modal-size${s.code === def ? ' active' : ''}" data-size="${s.code}" data-price="${pr}" data-old="${baseOld ? roundPrice(baseOld * k) : 0}">`
      + `<span class="modal-size-label">${s.label}</span><span class="modal-size-price">${fmtN(pr)} ₽</span></button>`;
  }).join('');
  wrap.querySelectorAll('.modal-size').forEach(btn => {
    btn.addEventListener('click', () => {
      wrap.querySelectorAll('.modal-size').forEach(x => x.classList.remove('active'));
      btn.classList.add('active');
      selectModalSize(btn);
    });
  });
  const active = wrap.querySelector('.modal-size.active') || wrap.querySelector('.modal-size');
  if (active) selectModalSize(active);
}
function selectModalSize(btn) {
  const price = +btn.dataset.price || 0;
  const oldPrice = +btn.dataset.old || 0;
  modalSel = { code: btn.dataset.size, price, oldPrice };
  // Заглавная цена
  document.getElementById('modalPrice').textContent = fmtN(price) + ' ₽';
  const oldP = document.getElementById('modalOldPrice');
  const disc = document.getElementById('modalDiscount');
  if (oldPrice && oldPrice > price) {
    oldP.style.display = ''; disc.style.display = '';
    oldP.textContent = fmtN(oldPrice) + ' ₽';
    disc.textContent = '−' + Math.round((1 - price / oldPrice) * 100) + '%';
  } else { oldP.style.display = 'none'; disc.style.display = 'none'; }
  updateModalTotals();
}
function updateModalTotals() {
  const label = document.getElementById('modalCartLabel');
  if (!label || !modalSel) return;
  const q = Math.max(1, parseInt((document.getElementById('modalQty') || {}).value, 10) || 1);
  const total = modalSel.price * q;
  label.textContent = 'В корзину · ' + fmtN(total) + ' ₽';
}
function openFullProduct() {
  if (currentProduct) window.location.href = 'product.html?id=' + encodeURIComponent(currentProduct.id);
}

function cartItemFrom(p) {
  return { id: p.id, name: p.name, cat: p.cat, price: p.price, oldPrice: p.oldPrice,
    photo: (p.photos && p.photos[0]) || '', size: p.size, composition: p.composition };
}
function addToCart(idx) {
  const p = VIEW[idx]; if (!p) return;
  if (p.stock !== undefined && !(p.stock > 0)) { flashFeedback('Товар закончился'); return; }
  if (window.LepCart) { LepCart.add(cartItemFrom(p), 1); LepCart.toast('Добавлено в корзину'); }
  else flashFeedback('В корзине');
}
function addToCartFromModal() {
  const p = currentProduct; if (!p) { closeModal(); return; }
  const qty = Math.max(1, parseInt((document.getElementById('modalQty') || {}).value, 10) || 1);
  const sel = modalSel || {};
  const item = cartItemFrom(p);
  if (sel.code) {
    item.id = p.id + '-' + sel.code;
    item.price = sel.price || item.price;
    item.oldPrice = sel.oldPrice || 0;
    item.size = sel.code + (p.size ? ' · ' + (p.size.split('·')[1] || p.size).trim() : '');
  }
  if (window.LepCart) { LepCart.add(item, qty); LepCart.toast('Добавлено в корзину'); }
  else flashFeedback('В корзине');
  closeModal();
}

function toggleCardFav(btn, id) {
  const isOn = window.LepStore && LepStore.toggleFavorite(id);
  btn.classList.toggle('on', isOn);
}
window.toggleCardFav = toggleCardFav;

/* ─── Покупка в 1 клик ─── */
function open1Click() { open1ClickFor(currentProduct ? currentProduct.idx : undefined); }
function open1ClickFor(idx) {
  const p = VIEW[idx];
  if (!p) return;
  currentProduct = { ...p, idx };
  const photos = (p.photos && p.photos.length) ? p.photos : ['linear-gradient(135deg,#f4f3f0 0%,#d5cebf 100%)'];

  document.getElementById('popupProductImg').style.background = photos[0];
  document.getElementById('popupProductName').textContent = p.name;
  document.getElementById('popupProductPrice').textContent = fmtN(p.price) + ' ₽ · ' + (p.size || '—');
  document.getElementById('popupForm').style.display = '';
  document.getElementById('popupSuccess').classList.remove('show');
  document.getElementById('popupPhone').value = '';
  document.getElementById('popupName').value = '';

  closeModal();
  document.getElementById('popup').classList.add('open');
  document.getElementById('popupOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closePopup() {
  document.getElementById('popup').classList.remove('open');
  document.getElementById('popupOverlay').classList.remove('open');
  document.body.style.overflow = '';
}
function submitPopup() {
  const phone = document.getElementById('popupPhone').value.trim();
  if (!phone) {
    document.getElementById('popupPhone').style.borderColor = 'var(--pink)';
    return;
  }
  const name = document.getElementById('popupName').value.trim();
  const p = currentProduct || {};
  if (window.LepStore && LepStore.submitApplication) {
    LepStore.submitApplication({
      type: 'Заказ в 1 клик',
      name: name || 'Без имени',
      contact: phone,
      phone: phone,
      message: [p.name, p.size, p.price ? (fmtN(p.price) + ' ₽') : ''].filter(Boolean).join(' · '),
    });
  }
  document.getElementById('popupForm').style.display = 'none';
  document.getElementById('popupSuccess').classList.add('show');
  setTimeout(closePopup, 2400);
}

function flashFeedback(msg) {
  let el = document.getElementById('flashFeedback');
  if (!el) {
    el = document.createElement('div');
    el.id = 'flashFeedback';
    el.style.cssText = 'position:fixed;bottom:32px;left:50%;transform:translateX(-50%) translateY(100px);background:var(--black);color:#fbfaf8;padding:14px 24px;border-radius:999px;font-weight:600;font-size:14px;z-index:400;opacity:0;transition:all 0.3s ease;pointer-events:none;display:flex;align-items:center;gap:10px;';
    document.body.appendChild(el);
  }
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;color:var(--pink)"><path d="M20 6 9 17l-5-5"/></svg>${msg}`;
  requestAnimationFrame(() => {
    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
  });
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(-50%) translateY(100px)';
  }, 1800);
}

/* ─── Вид сетки ─── */
function setView(cls) {
  const grid = document.getElementById('productGrid');
  grid.classList.remove('cols-1', 'cols-2', 'cols-4', 'list-view');
  if (cls) grid.classList.add(cls);
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  event.target.closest('.view-btn').classList.add('active');
}

/* ─── Мобильная шторка фильтров ─── */
function openDrawer() {
  document.getElementById('drawerBody').innerHTML = filtersHTML(false);
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawerOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeDrawer() {
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawerOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ─── Инициализация ─── */
document.getElementById('sbReset').addEventListener('click', resetFilters);
// Предустановка категории из URL (?cat=...) — переход с витрины на главной
(function presetFromURL() {
  const cat = new URLSearchParams(location.search).get('cat');
  if (cat && F.categories.some(c => c.value === cat)) fState.cat = cat;
})();
apply();

/* ─── FAQ (как на «Подписке») ─── */
function toggleCatFaq(btn) {
  const item = btn.closest('.cat-faq-item');
  const ans = item.querySelector('.cat-faq-a');
  const open = item.classList.contains('open');
  item.closest('.cat-faq-list').querySelectorAll('.cat-faq-item.open').forEach(other => {
    if (other !== item) { other.classList.remove('open'); const a = other.querySelector('.cat-faq-a'); if (a) a.style.maxHeight = null; }
  });
  if (open) { item.classList.remove('open'); ans.style.maxHeight = null; }
  else { item.classList.add('open'); ans.style.maxHeight = ans.scrollHeight + 'px'; }
}
window.toggleCatFaq = toggleCatFaq;
window.addEventListener('load', () => {
  const first = document.querySelector('.cat-faq-item.open .cat-faq-a');
  if (first) first.style.maxHeight = first.scrollHeight + 'px';
});
