/* ═══════════════════════════════════════════════════════════════════
   РАКУРС · Мост между сайтом и сервером (api/index.php)

   Подключается ПОСЛЕ store.js на каждой странице.

   Как это работает:
   · Есть сервер  → он источник правды. При загрузке страницы данные
     подтягиваются из базы, изменения из админки уходят на сервер.
   · Нет сервера  → сайт живёт на localStorage, как раньше. Ничего не
     ломается: можно смотреть вёрстку локально, с файла, без PHP.

   Так что один и тот же комплект файлов работает и на хостинге,
   и при локальном просмотре.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const BASE = 'api/index.php';
  const state = { online: false, admin: false, checked: false };

  /* ─── Транспорт ────────────────────────────────────────────────── */
  async function call(action, payload, opts) {
    const o = opts || {};
    const url = BASE + '?a=' + encodeURIComponent(action);
    const init = { method: o.method || 'POST', credentials: 'same-origin' };
    if (o.form) {
      init.body = o.form;                       // загрузка файла
    } else if (init.method === 'POST') {
      init.headers = { 'Content-Type': 'application/json' };
      init.body = JSON.stringify(payload || {});
    }
    const res = await fetch(url, init);
    let data = null;
    try { data = await res.json(); } catch (e) { throw new Error('Сервер вернул не JSON (код ' + res.status + ')'); }
    if (!res.ok || !data || data.ok === false) throw new Error((data && data.error) || 'Ошибка сервера ' + res.status);
    return data;
  }

  /* ─── Приведение серверных данных к формату store.js ──────────── */
  function applyBootstrap(d) {
    if (!window.LepStore || !d) return;
    const cur = LepStore.getAll();
    const next = Object.assign({}, cur);
    if (Array.isArray(d.products) && d.products.length) next.products = d.products;
    if (Array.isArray(d.categories) && d.categories.length) next.categories = d.categories;
    if (Array.isArray(d.promos)) next.promos = d.promos;
    if (Array.isArray(d.masterclasses) && d.masterclasses.length) next.masterclasses = d.masterclasses;
    if (Array.isArray(d.orders)) next.orders = d.orders;
    if (d.settings && Object.keys(d.settings).length) {
      next.settings = Object.assign({}, cur.settings, d.settings);
      if (d.settings.socials) next.settings.socials = Object.assign({}, cur.settings.socials, d.settings.socials);
      if (d.settings.seo) next.settings.seo = Object.assign({}, cur.settings.seo, d.settings.seo);
    }
    LepStore.save(next);

    // Отзывы лежат отдельным ключом (lep_reviews_v1) — заменяем целиком
    const revs = d.allReviews || d.reviews;
    if (Array.isArray(revs)) {
      try { LepStore.setReviews(revs); } catch (e) {}
    }
  }

  function refreshPage() {
    // Страницы уже слушают эти события, чтобы перерисоваться
    try { window.dispatchEvent(new CustomEvent('lep-store-sync')); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('lep-chrome-ready')); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('lep-cart-change')); } catch (e) {}
  }

  /* ─── Первичная загрузка ──────────────────────────────────────── */
  async function sync() {
    try {
      const r = await call('bootstrap', null, { method: 'GET' });
      state.online = true;
      state.admin = !!r.admin;

      /* База на сервере пустая, а локально каталог есть — переносим его на сервер.
         Это и первичное наполнение после установки, и перенос работы,
         сделанной в админке до появления хостинга. */
      const empty = !r.data || !Array.isArray(r.data.products) || !r.data.products.length;
      if (empty && window.LepStore) {
        const local = LepStore.getAll();
        if (local.products && local.products.length) {
          try {
            await call('install', { seed: {
              products: local.products,
              categories: local.categories,
              promos: local.promos,
              masterclasses: local.masterclasses,
              settings: local.settings,
            } });
            const again = await call('bootstrap', null, { method: 'GET' });
            applyBootstrap(again.data);
            refreshPage();
            state.checked = true;
            try { window.dispatchEvent(new CustomEvent('lep-api-ready', { detail: { online: true, admin: state.admin, seeded: true } })); } catch (e) {}
            return true;
          } catch (e) { /* нет прав или таблиц — работаем с тем, что есть */ }
        }
      }

      applyBootstrap(r.data);
      refreshPage();
    } catch (e) {
      state.online = false;      // тихо: локальный режим — это нормальный сценарий
    }
    state.checked = true;
    try { window.dispatchEvent(new CustomEvent('lep-api-ready', { detail: { online: state.online, admin: state.admin } })); } catch (e) {}
    return state.online;
  }

  /* ─── Запись: локально сразу, на сервер — вслед ────────────────── */
  function wrapStore() {
    if (!window.LepStore) return;
    const S = LepStore;

    // Товары
    const _setProducts = S.setProducts.bind(S);
    S.setProducts = function (arr) {
      const res = _setProducts(arr);
      if (state.online) {
        // сохраняем поштучно — сервер знает, как смерджить
        (arr || []).forEach(p => call('product.save', { product: p }).catch(() => {}));
      }
      return res;
    };
    S.saveProduct = async function (p) {
      if (!state.online) {
        const list = S.getProducts();
        const i = list.findIndex(x => x.id === p.id);
        if (i >= 0) list[i] = Object.assign(list[i], p); else list.push(p);
        _setProducts(list);
        return p;
      }
      const r = await call('product.save', { product: p });
      const list = S.getProducts();
      const i = list.findIndex(x => x.id === r.id);
      if (i >= 0) list[i] = r.product; else list.push(r.product);
      _setProducts(list);
      return r.product;
    };
    S.deleteProduct = async function (id) {
      _setProducts(S.getProducts().filter(p => p.id !== id));
      if (state.online) await call('product.delete', { id }).catch(() => {});
    };

    // Категории
    const _setCategories = S.setCategories.bind(S);
    S.setCategories = function (arr) {
      const res = _setCategories(arr);
      if (state.online) call('categories.save', { categories: arr }).catch(() => {});
      return res;
    };
    S.renameCategoryOnServer = function (from, to) {
      if (state.online) return call('category.rename', { from, to }).catch(() => {});
      return Promise.resolve();
    };

    // Акции
    const _setPromos = S.setPromos.bind(S);
    S.setPromos = function (arr) {
      const res = _setPromos(arr);
      if (state.online) (arr || []).forEach(p => call('promo.save', { promo: p }).catch(() => {}));
      return res;
    };
    S.deletePromo = async function (id) {
      _setPromos(S.getPromos().filter(p => p.id !== id));
      if (state.online) await call('promo.delete', { id }).catch(() => {});
    };

    // Мастер-классы
    const _setMcs = S.setMasterclasses ? S.setMasterclasses.bind(S) : null;
    if (_setMcs) {
      S.setMasterclasses = function (arr) {
        const res = _setMcs(arr);
        if (state.online) (arr || []).forEach(m => call('mc.save', { mc: m }).catch(() => {}));
        return res;
      };
    }

    // Настройки
    const _setSettings = S.setSettings.bind(S);
    S.setSettings = function (obj) {
      const res = _setSettings(obj);
      if (state.online) call('settings.save', { settings: S.getSettings() }).catch(() => {});
      return res;
    };

    // Статусы заказов
    const _updStatus = S.updateOrderStatus.bind(S);
    S.updateOrderStatus = function (id, status) {
      const res = _updStatus(id, status);
      if (state.online) call('order.status', { id, status }).catch(() => {});
      return res;
    };
    const _setOrders = S.setOrders.bind(S);
    S.setOrders = function (arr) {
      const before = S.getOrders();
      const res = _setOrders(arr);
      if (state.online) {
        const gone = before.filter(o => !(arr || []).some(x => x.id === o.id));
        gone.forEach(o => call('order.delete', { id: o.id }).catch(() => {}));
      }
      return res;
    };

    /* ─── Проверка наличия перед оформлением ────────────────
       Резерв ставится в order.create, а эта проверка нужна, чтобы сказать
       покупателю про разобранный товар ДО ввода данных и оплаты. */
    S.checkStock = async function (items) {
      if (!state.online) return { all: true, items: [] };
      try {
        return await call('stock.check', {
          items: (items || []).map(it => ({ id: it.productId || it.id, qty: it.qty || 1 })),
        });
      } catch (e) { return { all: true, items: [], error: e.message }; }
    };

    /* ─── Оформление заказа ───────────────────────────────────────
       На сервере суммы считаются заново по базе — так цену нельзя
       подменить через консоль браузера. Локально считает store.js. */
    S.submitOrder = async function (payload) {
      if (!state.online) return S.addOrder(payload);
      const r = await call('order.create', {
        items: (payload.items || []).map(it => ({ id: it.productId || it.id, qty: it.qty || 1 })),
        customer: payload.customer, phone: payload.phone, email: payload.email || '',
        address: payload.address, comment: payload.comment,
        pay: payload.pay, promo: payload.promo || '', pickup: !!payload.pickup,
        channel: payload.channel || 'Сайт',
      });
      const list = S.getOrders();
      list.unshift(r.order);
      _setOrders(list);
      return r.order;
    };

    /* ─── Оплата ─────────────────────────────────────────────────── */
    S.startPayment = async function (orderId) {
      if (!state.online) return { ok: false, reason: 'offline' };
      try {
        const r = await call('pay.create', { orderId });
        return { ok: true, url: r.url };
      } catch (e) {
        return { ok: false, reason: e.message };
      }
    };

    // Отзывы
    const _addReview = S.addReview.bind(S);
    S.addReview = function (rv) {
      const res = _addReview(rv);
      if (state.online) call('review.create', { review: rv }).catch(() => {});
      return res;
    };
    const _revStatus = S.setReviewStatus.bind(S);
    S.setReviewStatus = function (id, status) {
      const res = _revStatus(id, status);
      if (state.online) call('review.moderate', { id, status }).catch(() => {});
      return res;
    };
    const _revDel = S.deleteReview.bind(S);
    S.deleteReview = function (id) {
      const res = _revDel(id);
      if (state.online) call('review.delete', { id }).catch(() => {});
      return res;
    };

    // Заявки с форм
    const _submitApp = S.submitApplication ? S.submitApplication.bind(S) : null;
    if (_submitApp) {
      S.submitApplication = function (app) {
        const res = _submitApp(app);
        if (state.online) call('app.create', app).catch(() => {});
        return res;
      };
    }

    // Загрузка фото товара
    S.uploadPhoto = async function (file) {
      if (!state.online) {
        // локально — в base64, чтобы работал предпросмотр без сервера
        return await new Promise((res, rej) => {
          const fr = new FileReader();
          fr.onload = () => res('url("' + fr.result + '")');
          fr.onerror = () => rej(new Error('Не удалось прочитать файл'));
          fr.readAsDataURL(file);
        });
      }
      const fd = new FormData();
      fd.append('file', file);
      const r = await call('upload', null, { form: fd });
      return 'url("' + r.url + '")';
    };
  }

  /* ─── Публичный интерфейс ─────────────────────────────────────── */
  window.LepApi = {
    call,
    sync,
    get online() { return state.online; },
    get admin() { return state.admin; },
    get ready() { return state.checked; },
    login: (email, password) => call('login', { email, password }).then(r => { state.admin = true; state.online = true; return r; }),
    logout: () => call('logout').then(r => { state.admin = false; return r; }),
    install: (seed) => call('install', { seed }),
    ping: () => call('ping', null, { method: 'GET' }),
    myOrders: (phone) => call('order.mine', { phone }),
    payStatus: (orderId) => call('pay.status', { orderId }),
  };

  wrapStore();
  sync();
})();
