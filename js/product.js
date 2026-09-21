/* ════════════════════════════════════════════════════════════════
   РАКУРС · Карточка товара — гидратация из LepStore.
   Глобальная P задаётся в product.html (товар по ?id из store.js).
   Скрипт подменяет данные в статичной разметке карточки.
═══════════════════════════════════════════════════════════════════ */
(function () {
  if (typeof P === 'undefined' || !P) return;
  const d = P;
  const fmtP = n => n.toLocaleString('ru-RU');
  const decl = (n, f) => {
    n = Math.abs(n) % 100;
    const n1 = n % 10;
    if (n > 10 && n < 20) return f[2];
    if (n1 > 1 && n1 < 5) return f[1];
    if (n1 === 1) return f[0];
    return f[2];
  };

  document.title = d.name + ' — Ракурс · Цветы и букеты в Москве';

  /* Хлебные крошки — ведут в конкретный раздел каталога */
  const bcLinks = document.querySelectorAll('.breadcrumbs a');
  if (bcLinks[2]) {
    const F = (window.LepStore && LepStore.getFilters) ? LepStore.getFilters() : null;
    const c = F && F.categories.find(x => x.value === d.cat);
    bcLinks[2].textContent = c ? c.pill : d.cat;
    bcLinks[2].href = 'catalog.html?cat=' + encodeURIComponent(d.cat);
  }
  const bcCur = document.querySelector('.breadcrumbs .current');
  if (bcCur) bcCur.textContent = d.name;

  /* Шапка карточки */
  const cat = document.querySelector('.info-cat');
  if (cat) cat.textContent = d.cat + ' · Артикул ' + (d.sku || '—');
  const title = document.querySelector('.info-title');
  if (title) {
    const words = d.name.split(' ');
    title.innerHTML = words.length > 1
      ? words.slice(0, -1).join(' ') + ' <em>' + words[words.length - 1] + '</em>'
      : d.name;
  }

  /* Рейтинг, отзывы, наличие */
  const num = document.querySelector('.info-rating .num');
  if (num) num.textContent = d.rating || '—';
  const revLink = document.querySelector('.info-rating a[href="#reviews"]');
  if (revLink) revLink.textContent = (d.reviews || 0) + ' ' + decl(d.reviews || 0, ['отзыв', 'отзыва', 'отзывов']);
  const stock = document.querySelector('.info-stock');
  const soldOut = !(d.stock > 0);
  if (stock) {
    stock.textContent = soldOut ? 'Нет в наличии' : (d.stock <= 5 ? 'Осталось ' + d.stock + ' шт' : 'В наличии');
    if (soldOut) stock.style.color = 'var(--gray-400)';
  }
  /* Остаток 0 — товар виден, но купить нельзя (кнопки выключены). */
  if (soldOut) {
    document.querySelectorAll('.cta-cart, .cta-1click')
      .forEach(b => { b.disabled = true; b.setAttribute('aria-disabled', 'true'); b.title = 'Товар закончился'; });
  }

  /* Цены и бейджи */
  const price = document.querySelector('.info-price');
  if (price) price.textContent = fmtP(d.price) + ' ₽';
  const discPct = d.oldPrice ? '−' + Math.round((1 - d.price / d.oldPrice) * 100) + '%' : '';
  const oldP = document.querySelector('.info-old-price');
  if (oldP) { oldP.textContent = d.oldPrice ? fmtP(d.oldPrice) + ' ₽' : ''; oldP.style.display = d.oldPrice ? '' : 'none'; }
  const disc = document.querySelector('.info-discount');
  if (disc) { disc.textContent = discPct; disc.style.display = d.oldPrice ? '' : 'none'; }
  const imgBadge = document.querySelector('.main-image-badge');
  if (imgBadge) {
    const b = d.oldPrice ? discPct : (d.badge || '');
    imgBadge.textContent = b;
    imgBadge.style.display = b ? '' : 'none';
  }
  const note = document.querySelector('.info-price-note');
  if (note) note.textContent = 'или 4 платежа по ' + fmtP(Math.ceil(d.price / 4)) + ' ₽ — рассрочка от Долями';

  /* Размер — цена пересчитывается при выборе размера */
  const SIZE_MULT = { S: 0.77, M: 1, L: 1.22, XL: 1.69 };
  const anchor = SIZE_MULT[d.sizeCode] ? d.sizeCode : 'M';
  const unit = d.price / SIZE_MULT[anchor];
  const oldUnit = d.oldPrice ? d.oldPrice / SIZE_MULT[anchor] : 0;
  const round10 = n => Math.round(n / 10) * 10;
  const priceForSize = c => round10(unit * (SIZE_MULT[c] || 1));
  const oldForSize = c => oldUnit ? round10(oldUnit * (SIZE_MULT[c] || 1)) : 0;

  let selSize = anchor, selPrice = d.price, selOld = d.oldPrice || 0;

  function applySizePrice() {
    const priceEl = document.querySelector('.info-price');
    if (priceEl) priceEl.textContent = fmtP(selPrice) + ' ₽';
    const oldEl = document.querySelector('.info-old-price');
    if (oldEl) { oldEl.textContent = selOld ? fmtP(selOld) + ' ₽' : ''; oldEl.style.display = selOld ? '' : 'none'; }
    const noteEl = document.querySelector('.info-price-note');
    if (noteEl) noteEl.textContent = 'или 4 платежа по ' + fmtP(Math.ceil(selPrice / 4)) + ' ₽ — рассрочка от Долями';
    window.__lepSel = { size: selSize, price: selPrice, oldPrice: selOld };
    if (window.lepUpdateCta) window.lepUpdateCta();
  }

  document.querySelectorAll('.size-grid .size').forEach(s => {
    const nameEl = s.querySelector('.size-name');
    const code = nameEl ? nameEl.textContent.trim() : '';
    const pr = priceForSize(code);
    const sp = s.querySelector('.size-price');
    if (sp) sp.textContent = fmtP(pr) + ' ₽';
    s.classList.remove('unavailable'); // все размеры доступны для выбора
    if (code === anchor) {
      const sd = s.querySelector('.size-dim');
      if (sd && d.size && d.size.includes('·')) sd.textContent = d.size.split('·')[1].trim();
    }
    s.classList.toggle('active', code === anchor);
    s.addEventListener('click', () => {
      document.querySelectorAll('.size-grid .size').forEach(x => x.classList.remove('active'));
      s.classList.add('active');
      selSize = code; selPrice = pr; selOld = oldForSize(code);
      applySizePrice();
    });
  });
  applySizePrice();

  /* Состав — короткие теги под селектором */
  const compWrap = document.querySelector('.compos');
  const compSelector = compWrap ? compWrap.closest('.selector') : null;
  const compItems = Array.isArray(d.composition) ? d.composition
    : (d.composition || '').split(',').map(s => s.trim()).filter(Boolean).map(name => ({ name }));
  if (compSelector) {
    if (compItems.length) {
      compWrap.innerHTML = compItems.map(it => '<span class="compos-tag">' + it.name + '</span>').join('');
      const hint = compSelector.querySelector('.selector-hint');
      if (hint) hint.textContent = compItems.length + ' ' + decl(compItems.length, ['позиция', 'позиции', 'позиций']);
    } else {
      compSelector.style.display = 'none';
    }
  }

  /* Кнопка «В корзину» с ценой */
  if (window.lepUpdateCta) window.lepUpdateCta();

  /* Характеристики во вкладке «Описание» */
  document.querySelectorAll('.attr-row').forEach(row => {
    const labelEl = row.querySelector('.label');
    const val = row.querySelector('.value');
    if (!labelEl || !val) return;
    const label = labelEl.textContent.trim();
    if (label === 'Размер') val.textContent = d.size || '—';
    if (label === 'Стиль') val.textContent = d.style || '—';
    if (label === 'Цветовая гамма') val.textContent = d.color || '—';
    if (label === 'Артикул') val.textContent = d.sku || '—';
  });

  /* Для всех товаров, кроме эталонного p1, подменяем развёрнутое описание и состав */
  if (d.id !== 'p1') {
    const descText = document.querySelector('.desc-text');
    if (descText) descText.innerHTML = '<p>' + (d.desc || 'Описание появится совсем скоро.') + '</p>';
  }
  /* Состав — карточки-позиции (единый источник с админки, для всех товаров без исключений) */
  const compList = document.querySelector('.composition-list');
  if (compList) {
    compList.innerHTML = compItems.length ? compItems.map(it => {
      const nameHTML = it.name + (it.variety ? ' <em>' + it.variety + '</em>' : '');
      const countHTML = it.qty ? it.qty + '<small> ' + (it.unit || 'шт') + '</small>' : '—';
      const infoHTML = it.desc ? '<div class="comp-card-info">' + it.desc + '</div>' : '';
      return '<div class="comp-card"><div class="comp-card-head"><div class="comp-card-name">' + nameHTML + '</div><div class="comp-card-count">' + countHTML + '</div></div>' + infoHTML + '</div>';
    }).join('') : '<div class="comp-card"><div class="comp-card-info">Состав уточняется у флориста.</div></div>';
  }

  /* Счётчики вкладок */
  const compCount = document.querySelector('.tab-btn[data-tab="compos"] .count');
  if (compCount) compCount.textContent = compItems.length || '—';
  const revCount = document.querySelector('#reviewsTab .count');
  if (revCount) revCount.textContent = d.reviews || 0;
})();
