/* ════════════════════════════════════════════════════════════════
   РАКУРС · Единая шапка и подвал (site-chrome.js)
   Один источник правды для topbar + header + footer на ВСЕХ страницах.
   Меняешь здесь — меняется везеде.

   Подключение на странице:
     <div id="lep-header"></div>   ← сюда встанут topbar + header
     ...контент...
     <div id="lep-footer"></div>   ← сюда встанет footer
     <script src="js/site-chrome.js" defer></script>   (в <head>, до cart.js)

   Активный пункт меню определяется по имени файла (или body[data-page]).
═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── ПРЕЛОАДЕР (быстрый) — вставляется сразу, до отрисовки контента ─── */
  function injectPreloader() {
    if (prefersReduced) return;
    if (document.getElementById('lep-preloader')) return;
    const css = document.createElement('style');
    css.id = 'lep-preloader-css';
    css.textContent = `
      #lep-preloader{position:fixed;inset:0;z-index:99999;background:#fbfaf8;display:flex;align-items:center;justify-content:center;
        transition:opacity .45s ease;}
      #lep-preloader.hide{opacity:0;pointer-events:none;}
      #lep-preloader .lp-mark{width:46px;height:46px;animation:lpSpin 1.1s cubic-bezier(.5,0,.5,1) infinite;}
      #lep-preloader .lp-word{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:22px;color:#26241d;margin-top:14px;opacity:.0;animation:lpFade .6s ease .15s forwards;letter-spacing:.01em;}
      #lep-preloader .lp-inner{display:flex;flex-direction:column;align-items:center;}
      @keyframes lpSpin{0%{transform:rotate(0) scale(.92);opacity:.5}50%{transform:rotate(180deg) scale(1);opacity:1}100%{transform:rotate(360deg) scale(.92);opacity:.5}}
      @keyframes lpFade{to{opacity:.85}}
    `;
    (document.head || document.documentElement).appendChild(css);
    const pl = document.createElement('div');
    pl.id = 'lep-preloader';
    pl.innerHTML = `<div class="lp-inner">
      <svg class="lp-mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 6C11 8 8 12 8 16C8 20 11 24 16 26C21 24 24 20 24 16C24 12 21 8 16 6Z" stroke="#6f5b49" stroke-width="1.4"/>
        <path d="M16 6V26M8 16H24M10 10L22 22M22 10L10 22" stroke="#26241d" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2" fill="#6f5b49"/>
      </svg>
      <div class="lp-word">Ракурс</div>
    </div>`;
    (document.body || document.documentElement).appendChild(pl);
  }
  function hidePreloader() {
    const pl = document.getElementById('lep-preloader');
    if (!pl) return;
    pl.classList.add('hide');
    setTimeout(() => pl.remove(), 500);
  }
  injectPreloader();

  /* ─── Контакты / соцсети — из единого хранилища (админка → «Настройки сайта») ─── */
  const CFG_FALLBACK = {
    phone: '+7 495 123-45-67',
    email: 'hello@rakurs.ru',
    hours: 'Ежедневно 09:00 — 22:00',
    address: 'Москва, ул. Цветочная, 1',
    brand: 'Ракурс',
    tagline: 'Цветы, мастер-классы и подписка в Москве. Авторские букеты от профессиональных флористов.',
    topbarNote: 'Москва · 3 магазина',
    topbarDelivery: 'Доставка от 60 мин',
    socials: { tg:'#', wa:'#', ig:'#', vk:'#' },
  };
  let CFG = Object.assign({}, CFG_FALLBACK);
  function syncCFG() {
    let s = null;
    try { s = window.LepStore && LepStore.getSettings ? LepStore.getSettings() : null; } catch (e) {}
    CFG = Object.assign({}, CFG_FALLBACK, s || {});
    CFG.socials = Object.assign({}, CFG_FALLBACK.socials, (s && s.socials) || {});
    CFG.phoneHref = 'tel:' + String(CFG.phone || '').replace(/[^\d+]/g, '');
    return CFG;
  }
  syncCFG();

  const NAV = [
    { href: 'index.html', label: 'Главная', page: 'index' },
    { href: 'catalog.html', label: 'Каталог', page: 'catalog' },
    { href: 'akcii.html', label: 'Акции', page: 'akcii' },
    { href: 'courses.html', label: 'Мастер-классы', page: 'courses' },
    { href: 'subscription.html', label: 'Подписка', page: 'subscription' },
    { href: 'opt.html', label: 'Опт', page: 'opt' },
  ];

  /* product.html подсвечивает «Каталог» */
  const PAGE_ALIASES = { product: 'catalog' };

  const LOGO_SVG = (darkStroke) => `
    <svg class="logo-mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 6C11 8 8 12 8 16C8 20 11 24 16 26C21 24 24 20 24 16C24 12 21 8 16 6Z" stroke="#6f5b49" stroke-width="1.4"/>
      <path d="M16 6V26M8 16H24M10 10L22 22M22 10L10 22" stroke="${darkStroke}" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="16" cy="16" r="2" fill="#6f5b49"/>
    </svg>`;

  const ICON = {
    tg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.6 0 12 0zm5.6 8.2-1.9 8.9c-.1.6-.5.8-1.1.5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.2 5.8-5.2c.3-.2-.1-.4-.4-.2l-7.1 4.5-3.1-1c-.7-.2-.7-.7.1-1l12-4.6c.5-.2 1 .1.5 1.8z"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.5 2 2 6.5 2 12c0 1.7.4 3.4 1.3 4.8L2 22l5.4-1.4C8.8 21.5 10.4 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2zm5.2 14.3c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-1.6-.1-.4-.1-.8-.3-1.4-.5-2.4-1-4-3.4-4.1-3.6-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4-.1.6.4.2.6.7 1.9.8 2 .1.1.1.3 0 .5-.1.2-.1.3-.3.4-.1.2-.3.3-.4.5-.1.1-.3.3-.1.5.1.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.8-.9c.2-.2.3-.2.5-.1.2.1 1.4.7 1.7.8.3.1.4.2.5.4.1.1.1.7-.1 1z"/></svg>',
    ig: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.9.9 1.4.2.4.4 1 .4 2.2.1 1.2.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.9.7-1.4.9-.4.2-1 .4-2.2.4-1.2.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.9-.9-1.4-.2-.4-.4-1-.4-2.2-.1-1.2-.1-1.6-.1-4.8s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.9-.7 1.4-.9.4-.2 1-.4 2.2-.4 1.2-.1 1.6-.1 4.8-.1zm0 2.2c-3.1 0-3.5 0-4.7.1-1.1.1-1.7.2-2.1.4-.5.2-.9.4-1.3.8-.4.4-.6.8-.8 1.3-.2.4-.3 1-.4 2.1-.1 1.2-.1 1.6-.1 4.7s0 3.5.1 4.7c.1 1.1.2 1.7.4 2.1.2.5.4.9.8 1.3.4.4.8.6 1.3.8.4.2 1 .3 2.1.4 1.2.1 1.6.1 4.7.1s3.5 0 4.7-.1c1.1-.1 1.7-.2 2.1-.4.5-.2.9-.4 1.3-.8.4-.4.6-.8.8-1.3.2-.4.3-1 .4-2.1.1-1.2.1-1.6.1-4.7s0-3.5-.1-4.7c-.1-1.1-.2-1.7-.4-2.1-.2-.5-.4-.9-.8-1.3-.4-.4-.8-.6-1.3-.8-.4-.2-1-.3-2.1-.4-1.2-.1-1.6-.1-4.7-.1zm0 3.7c2.7 0 4.9 2.2 4.9 4.9s-2.2 4.9-4.9 4.9-4.9-2.2-4.9-4.9 2.2-4.9 4.9-4.9zm0 8c1.7 0 3.1-1.4 3.1-3.1s-1.4-3.1-3.1-3.1-3.1 1.4-3.1 3.1 1.4 3.1 3.1 3.1zm6.3-8.2c0 .6-.5 1.1-1.1 1.1s-1.1-.5-1.1-1.1.5-1.1 1.1-1.1 1.1.5 1.1 1.1z"/></svg>',
    vk: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 18.5h-1c-.5 0-.7-.4-.7-.9 0-1.7-1.4-1.6-2-1.6V18c0 .3-.2.5-.5.5h-.5c-2.4-.2-4.5-1.6-5.6-3.8C1 12.7.6 11 .5 9.5c0-.3.2-.5.5-.5h2.4c.2 0 .4.2.5.4.6 2 1.3 3.7 2.3 4.2.1 0 .2-.1.2-.3v-3c0-.5-.2-.6-.5-.9-.2-.2-.5-.4-.5-.7 0-.2.1-.4.5-.4h3.7c.4 0 .5.2.5.7v3.7c0 .2.1.4.2.4.3 0 1.4-1.5 2.3-3.7.1-.3.3-.4.5-.4H15c.4 0 .6.2.5.6-.3 1.4-1.6 3.4-2.2 4.3-.2.3-.2.5.1.8.3.3 1.5 1.3 1.9 1.9.5.7.8 1.3.8 1.5 0 .2-.1.3-.4.3l-2.2.2c-.4 0-.7-.1-.9-.3-.5-.6-.8-1.2-1.6-1.9-.2-.2-.4-.3-.5-.3-.3 0-.3.6-.3 1v.5c0 .3 0 .5-.5.5z"/></svg>',
    search: '<svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>',
    heart: '<svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    bag: '<svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
    user: '<svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.4-1.1a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 10c0 7-9 12-9 12s-9-5-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  };

  /* ─── Текущая страница ─── */
  function currentPage() {
    if (document.body && document.body.dataset.page) return document.body.dataset.page;
    let f = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    f = f.replace(/\.html?$/, '') || 'index';
    return PAGE_ALIASES[f] || f;
  }

  /* ─── HTML ─── */
  function headerHTML() {
    const page = currentPage();
    const navHTML = NAV.map(n =>
      `<a href="${n.href}"${n.page === page ? ' class="active"' : ''}>${n.label}</a>`
    ).join('');
    return `
    <div class="topbar">
      <div class="container">
        <div class="topbar-inner">
          <div class="topbar-left">
            <div class="topbar-item">${CFG.hours.replace(/^(\S+)\s/, '$1 <span>') + '</span>'}</div>
            <div class="topbar-item">${CFG.topbarNote}</div>
            <div class="topbar-item">${CFG.topbarDelivery}</div>
          </div>
          <div class="topbar-socials">
            <a href="${CFG.socials.tg}" aria-label="Telegram">${ICON.tg}</a>
            <a href="${CFG.socials.wa}" aria-label="WhatsApp">${ICON.wa}</a>
            <a href="${CFG.socials.ig}" aria-label="Instagram">${ICON.ig}</a>
          </div>
        </div>
      </div>
    </div>
    <header>
      <div class="container">
        <div class="header-inner">
          <a href="index.html" class="logo">${LOGO_SVG('#26241d')}${CFG.brand}</a>
          <nav class="nav">${navHTML}</nav>
          <div class="header-actions">
            <button class="lep-burger" type="button" aria-label="Меню" onclick="window.LepMenu&&LepMenu.open()" style="display:flex">${ICON.menu}</button>
            <button type="button" class="lep-search-btn" aria-label="Поиск" onclick="window.LepSearch&&LepSearch.open()" style="display:flex">${ICON.search}</button>
            <a href="favorites.html" class="fav-icon-link" aria-label="Избранное" style="display:flex">${ICON.heart}</a>
            <a href="cart.html" aria-label="Корзина" style="display:flex">${ICON.bag}</a>
            <a href="account.html" class="header-icon-link" aria-label="Личный кабинет" title="Личный кабинет" style="display:flex">${ICON.user}</a>
            <a href="${CFG.phoneHref}" class="header-cta">${CFG.phone}</a>
          </div>
        </div>
      </div>
    </header>`;
  }

  function footerHTML() {
    return `
    <footer>
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand">
            <a href="index.html" class="logo">${LOGO_SVG('#fbfaf8')}${CFG.brand}</a>
            <p>${CFG.tagline}</p>
            <div class="footer-socials">
              <a href="${CFG.socials.tg}" class="footer-social" aria-label="Telegram">${ICON.tg}</a>
              <a href="${CFG.socials.wa}" class="footer-social" aria-label="WhatsApp">${ICON.wa}</a>
              <a href="${CFG.socials.ig}" class="footer-social" aria-label="Instagram">${ICON.ig}</a>
              <a href="${CFG.socials.vk}" class="footer-social" aria-label="VK">${ICON.vk}</a>
            </div>
          </div>
          <div class="footer-col">
            <h4>Магазин</h4>
            <ul>
              <li><a href="index.html">Главная</a></li>
              <li><a href="catalog.html">Каталог</a></li>
              <li><a href="akcii.html">Акции и скидки</a></li>
              <li><a href="courses.html">Мастер-классы</a></li>
              <li><a href="subscription.html">Цветочная подписка</a></li>
              <li><a href="opt.html">Оптовая продажа</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Информация</h4>
            <ul>
              <li><a href="about.html">О нас</a></li>
              <li><a href="delivery.html">Доставка и оплата</a></li>
              <li><a href="freshness.html">Инструкция свежести</a></li>
              <li><a href="returns.html">Возврат</a></li>
              <li><a href="corporate.html">Корпоративным клиентам</a></li>
              <li><a href="legal.html">Юридическим клиентам</a></li>
              <li><a href="terms.html">Публичная оферта</a></li>
              <li><a href="contacts.html">Контакты</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Контакты</h4>
            <div class="footer-contacts" style="margin-top:0;padding-top:0;border-top:none;">
              <div class="footer-contact-item"><span class="label">Телефон</span><a href="${CFG.phoneHref}">${CFG.phone}</a></div>
              <div class="footer-contact-item"><span class="label">Почта</span><a href="mailto:${CFG.email}">${CFG.email}</a></div>
              <div class="footer-contact-item"><span class="label">Время работы</span><span>${CFG.hours}</span></div>
              <div class="footer-contact-item"><span class="label">Главный офис</span><span>${CFG.address}</span></div>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <div>© 2026 ${CFG.brand}. Все права защищены.</div>
          <div class="footer-legal-links">
            <a href="privacy.html">Политика конфиденциальности</a>
            <a href="terms.html">Публичная оферта</a>
          </div>
          <div class="footer-pay"><span>VISA</span><span>MIR</span><span>MC</span><span>СБП</span></div>
        </div>
      </div>
    </footer>`;
  }

  /* ─── Бургер-меню: все страницы сайта ─── */
  const MENU_INFO = [
    { href: 'about.html', label: 'О нас', page: 'about' },
    { href: 'delivery.html', label: 'Доставка и оплата', page: 'delivery' },
    { href: 'freshness.html', label: 'Свежесть', page: 'freshness' },
    { href: 'returns.html', label: 'Возврат', page: 'returns' },
    { href: 'corporate.html', label: 'Корпоративным', page: 'corporate' },
    { href: 'legal.html', label: 'Юрлицам', page: 'legal' },
    { href: 'contacts.html', label: 'Контакты', page: 'contacts' },
  ];
  const MENU_ACCOUNT = [
    { href: 'account.html', label: 'Личный кабинет', page: 'account' },
    { href: 'cart.html', label: 'Корзина', page: 'cart' },
  ];

  function menuHTML() {
    const page = currentPage();
    const big = NAV.map(n => `<a class="lep-menu-link${n.page === page ? ' active' : ''}" href="${n.href}">${n.label}<span class="ar">→</span></a>`).join('');
    const info = MENU_INFO.map(n => `<a${n.page === page ? ' class="active" style="color:var(--pink,#6f5b49)"' : ''} href="${n.href}">${n.label}</a>`).join('');
    const acc = MENU_ACCOUNT.map(n => `<a class="lep-menu-link${n.page === page ? ' active' : ''}" href="${n.href}">${n.label}<span class="ar">→</span></a>`).join('');
    return `
    <div class="lep-menu-scrim" id="lepMenuScrim"></div>
    <aside class="lep-menu" id="lepMenu" aria-label="Меню сайта">
      <div class="lep-menu-head">
        <a href="index.html" class="logo">${LOGO_SVG('#fbfaf8')}${CFG.brand}</a>
        <button class="lep-menu-close" id="lepMenuClose" aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
      <div class="lep-menu-body">
        <div class="lep-menu-group">
          <h5>Магазин</h5>
          <div class="lep-menu-links">${big}</div>
        </div>
        <div class="lep-menu-group">
          <h5>Информация</h5>
          <div class="lep-menu-sec">${info}</div>
        </div>
        <div class="lep-menu-group">
          <h5>Аккаунт</h5>
          <div class="lep-menu-links">${acc}</div>
        </div>
      </div>
      <div class="lep-menu-foot">
        <a class="lep-menu-contact" href="${CFG.phoneHref}">${ICON.phone}${CFG.phone}</a>
        <div class="lep-menu-contact">${ICON.clock}${CFG.hours}</div>
        <div class="lep-menu-socials">
          <a href="${CFG.socials.tg}" aria-label="Telegram">${ICON.tg}</a>
          <a href="${CFG.socials.wa}" aria-label="WhatsApp">${ICON.wa}</a>
          <a href="${CFG.socials.ig}" aria-label="Instagram">${ICON.ig}</a>
          <a href="${CFG.socials.vk}" aria-label="VK">${ICON.vk}</a>
        </div>
      </div>
    </aside>`;
  }

  /* ─── Стили шапки/подвала (встроены — единый вид на всех страницах) ─── */
  const CHROME_CSS = `
  /* Обёртка не должна создавать box — иначе sticky-шапка прилипает только внутри неё */
  #lep-header { display: contents; }
  /* TOPBAR */
  .topbar { background: var(--black,#26241d); color: var(--white,#fbfaf8); font-size:12px; letter-spacing:.08em; text-transform:uppercase; font-weight:500; }
  .topbar-inner { display:flex; justify-content:space-between; align-items:center; height:36px; }
  .topbar-left { display:flex; gap:28px; align-items:center; }
  .topbar-item { display:flex; align-items:center; gap:8px; opacity:.78; }
  .topbar-item span { color: var(--accent-light,#e7e3d9); }
  .topbar-socials { display:flex; gap:16px; }
  .topbar-socials a { opacity:.65; transition:opacity .2s; color: var(--white,#fbfaf8); }
  .topbar-socials a:hover { opacity:1; color: var(--pink,#6f5b49); }
  .topbar-socials svg { width:16px; height:16px; }
  /* HEADER */
  header { position:sticky; top:0; z-index:50; background:rgba(255,255,255,.96); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px); border-bottom:1px solid var(--gray-200,#e2dfd6); transition:padding .3s; }
  .header-inner { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; height:84px; gap:32px; }
  .logo { display:flex; align-items:center; gap:10px; font-family:'Cormorant Garamond',serif; font-style:italic; font-weight:500; font-size:28px; letter-spacing:-.01em; color: var(--black,#26241d); }
  .logo-mark { width:32px; height:32px; flex-shrink:0; }
  .nav { display:flex; justify-content:center; gap:36px; font-size:14px; font-weight:500; letter-spacing:.02em; }
  .nav a { position:relative; padding:6px 0; color: var(--black,#26241d); transition:color .2s; }
  .nav a::after { content:''; position:absolute; left:0; right:100%; bottom:0; height:1px; background: var(--pink,#6f5b49); transition:right .3s ease; }
  .nav a:hover { color: var(--pink,#6f5b49); }
  .nav a:hover::after { right:0; }
  .nav a.active { color: var(--pink,#6f5b49); }
  .nav a.active::after { right:0; }
  .header-actions { display:flex; justify-content:flex-end; align-items:center; gap:20px; }
  .header-actions > a { color: var(--black,#26241d); }
  .header-icon { width:22px; height:22px; cursor:pointer; color: var(--black,#26241d); transition:color .2s; }
  .header-icon:hover { color: var(--pink,#6f5b49); }
  .header-actions > a.header-cta { background: var(--pink,#6f5b49); color: var(--white,#fbfaf8); font-weight:600; font-size:13px; letter-spacing:.04em; padding:12px 22px; border-radius:999px; transition:background .2s; white-space:nowrap; }
  .header-cta:hover { background: var(--pink-hover,#26241d); }
  .fav-icon-link { position: relative; }
  .fav-icon-link .lep-fav-badge {
    position: absolute; top: -7px; right: -8px;
    min-width: 17px; height: 17px; padding: 0 4px;
    border-radius: 999px; background: var(--pink,#6f5b49); color: #fbfaf8;
    font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center;
    transform: scale(0); transition: transform .28s cubic-bezier(.34,1.56,.64,1);
  }
  .fav-icon-link.has-items .lep-fav-badge { transform: scale(1); }
  /* FOOTER */
  footer { background: var(--black,#26241d); color: var(--white,#fbfaf8); padding:96px 0 32px; }
  .footer-top { display:grid; grid-template-columns:1.4fr repeat(3,1fr); gap:56px; padding-bottom:64px; border-bottom:1px solid rgba(255,255,255,.1); }
  .footer-brand .logo { color: var(--white,#fbfaf8); margin-bottom:24px; }
  .footer-brand p { font-size:14px; color:rgba(255,255,255,.5); line-height:1.7; max-width:320px; margin-bottom:28px; }
  .footer-socials { display:flex; gap:12px; }
  .footer-social { width:42px; height:42px; border-radius:50%; border:1px solid rgba(255,255,255,.15); display:flex; align-items:center; justify-content:center; transition:all .2s; color: var(--white,#fbfaf8); }
  .footer-social:hover { background: var(--pink,#6f5b49); border-color: var(--pink,#6f5b49); }
  .footer-social svg { width:16px; height:16px; }
  .footer-col h4 { font-size:13px; font-weight:600; letter-spacing:.15em; text-transform:uppercase; color: var(--white,#fbfaf8); margin-bottom:24px; }
  .footer-col ul { list-style:none; padding:0; margin:0; }
  .footer-col li { margin-bottom:12px; }
  .footer-col a { font-size:14px; color:rgba(255,255,255,.55); transition:color .2s; }
  .footer-col a:hover { color: var(--accent-light,#e7e3d9); }
  .footer-contacts { margin-top:32px; padding-top:24px; border-top:1px solid rgba(255,255,255,.1); }
  .footer-contact-item { display:flex; flex-direction:column; margin-bottom:14px; }
  .footer-contact-item .label { font-size:11px; letter-spacing:.15em; text-transform:uppercase; color:rgba(255,255,255,.35); margin-bottom:4px; }
  .footer-contact-item a, .footer-contact-item span { font-size:15px; color: var(--white,#fbfaf8); font-weight:500; }
  .footer-bottom { padding-top:32px; display:flex; justify-content:space-between; align-items:center; gap:24px; flex-wrap:wrap; font-size:12px; color:rgba(255,255,255,.35); }
  .footer-bottom a { color:rgba(255,255,255,.35); transition:color .2s; }
  .footer-bottom a:hover { color: var(--accent-light,#e7e3d9); }
  .footer-legal-links { display:flex; gap:20px; flex-wrap:wrap; }
  .lep-cookie { position:fixed; left:24px; right:24px; bottom:24px; z-index:220; max-width:620px; margin:0 auto;
    background:var(--black,#26241d); color:#fbfaf8; border-radius:14px; padding:18px 20px;
    display:flex; align-items:center; gap:18px; flex-wrap:wrap;
    box-shadow:0 18px 50px rgba(30,0,0,.28); opacity:0; transform:translateY(16px); transition:opacity .3s, transform .3s; }
  .lep-cookie.show { opacity:1; transform:translateY(0); }
  .lep-cookie-text { flex:1 1 280px; font-size:13.5px; line-height:1.55; color:rgba(255,255,255,.8); }
  .lep-cookie-text a { color:#fbfaf8; text-decoration:underline; }
  .lep-cookie-ok { flex:0 0 auto; padding:11px 26px; border:none; border-radius:999px; background:var(--pink,#6f5b49);
    color:#fbfaf8; font:inherit; font-size:13.5px; font-weight:700; cursor:pointer; transition:background .2s; }
  .lep-cookie-ok:hover { background:var(--pink-hover,#4e3f31); }
  @media (max-width:560px){ .lep-cookie { left:12px; right:12px; bottom:12px; padding:16px; } .lep-cookie-ok { width:100%; } }
  .footer-pay { display:flex; gap:12px; align-items:center; opacity:.45; }
  .footer-pay span { padding:4px 10px; border:1px solid rgba(255,255,255,.15); border-radius:4px; font-size:11px; font-weight:600; letter-spacing:.05em; }
  /* MOBILE */
  @media (max-width:1100px){
    .header-inner { grid-template-columns:auto 1fr auto; gap:16px; }
    .nav { display:none; }
    .topbar-left { gap:16px; font-size:11px; }
    .topbar-item:nth-child(3) { display:none; }
    .topbar-socials { display:none; }
    .footer-top { grid-template-columns:1fr 1fr; gap:40px; }
  }
  @media (max-width:760px){
    .header-cta { display:none; }
    .header-actions { gap:14px; }
    .header-inner { height:64px; }
    .logo { font-size:24px; }
    .logo-mark { width:28px; height:28px; }
    .header-icon { width:20px; height:20px; }
    .header-actions > a svg, .header-actions > button svg { width:20px; height:20px; }
    .lep-burger { width:38px; height:38px; }
    .lep-burger svg { width:20px; height:20px; }
  }
  @media (max-width:600px){ .footer-top { grid-template-columns:1fr; } }
  /* REVEAL ON SCROLL (универсальное появление блоков — повторяется при каждом входе во вьюпорт) */
  .lep-reveal, .fade-in { opacity:0; transform:translateY(34px) scale(.98); transition:opacity .9s cubic-bezier(.16,1,.3,1), transform .9s cubic-bezier(.16,1,.3,1); will-change:opacity,transform; }
  .lep-reveal.in, .fade-in.visible { opacity:1; transform:none; }
  /* Текст: заголовки приоткрываются шторкой поверх появления блока */
  .section-title { clip-path:inset(0 -6% 100% -6%); transition:clip-path 1.05s cubic-bezier(.65,0,.35,1) .08s; }
  .lep-reveal.in .section-title, .fade-in.visible .section-title { clip-path:inset(0 -6% 0% -6%); }
  @media (prefers-reduced-motion: reduce){ .lep-reveal, .fade-in, .section-title{opacity:1!important;transform:none!important;transition:none!important;clip-path:none!important;} }
  /* BURGER + DRAWER MENU */
  .lep-burger { width:42px; height:42px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:var(--black,#26241d); transition:all .2s; flex-shrink:0; }
  .lep-burger:hover { background:var(--pink,#6f5b49); color:#fbfaf8; }
  .lep-burger svg { width:22px; height:22px; }
  .lep-menu-scrim { position:fixed; inset:0; z-index:80; background:rgba(30,0,0,.5); backdrop-filter:blur(3px); -webkit-backdrop-filter:blur(3px); opacity:0; pointer-events:none; transition:opacity .35s ease; }
  .lep-menu-scrim.open { opacity:1; pointer-events:auto; }
  .lep-menu { position:fixed; top:0; right:0; bottom:0; z-index:81; width:420px; max-width:90vw; background:#26241d; color:#fbfaf8; transform:translateX(100%); transition:transform .42s cubic-bezier(.4,0,.2,1); display:flex; flex-direction:column; overflow-y:auto; }
  .lep-menu.open { transform:none; box-shadow:-30px 0 80px rgba(0,0,0,.4); }
  .lep-menu-head { display:flex; align-items:center; justify-content:space-between; padding:26px 32px; border-bottom:1px solid rgba(255,255,255,.1); position:sticky; top:0; background:#26241d; z-index:2; }
  .lep-menu-head .logo { color:#fbfaf8; font-size:24px; }
  .lep-menu-close { width:42px; height:42px; border-radius:50%; border:1px solid rgba(255,255,255,.15); display:flex; align-items:center; justify-content:center; color:#fbfaf8; transition:all .2s; }
  .lep-menu-close:hover { background:var(--pink,#6f5b49); border-color:var(--pink,#6f5b49); }
  .lep-menu-close svg { width:18px; height:18px; }
  .lep-menu-body { padding:14px 32px 32px; flex:1; }
  .lep-menu-group { padding:24px 0; border-bottom:1px solid rgba(255,255,255,.08); }
  .lep-menu-group:last-child { border-bottom:none; }
  .lep-menu-group h5 { font-size:11px; letter-spacing:.2em; text-transform:uppercase; color:rgba(255,255,255,.35); font-weight:600; margin-bottom:14px; }
  .lep-menu-links { display:flex; flex-direction:column; }
  .lep-menu-link { display:flex; align-items:center; justify-content:space-between; padding:11px 0; font-size:20px; font-weight:500; letter-spacing:-.01em; color:rgba(255,255,255,.82); transform-origin:left center; transition:transform .25s ease; }
  .lep-menu-link:hover { transform:scale(1.07); }
  .lep-menu-link.active { color:var(--pink,#6f5b49); }
  .lep-menu-link .ar { opacity:0; transform:translateX(-6px); transition:all .25s; color:var(--pink,#6f5b49); font-family:'Cormorant Garamond',serif; font-style:italic; }
  .lep-menu-link:hover .ar { opacity:1; transform:none; }
  .lep-menu-sec { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .lep-menu-sec a { font-size:15px; color:rgba(255,255,255,.7); padding:8px 0; transition:color .2s; }
  .lep-menu-sec a:hover { color:var(--pink,#6f5b49); }
  .lep-menu-foot { padding:24px 32px 30px; border-top:1px solid rgba(255,255,255,.1); }
  .lep-menu-contact { display:flex; align-items:center; gap:12px; font-size:15px; color:#fbfaf8; margin-bottom:12px; }
  .lep-menu-contact:last-of-type { margin-bottom:18px; }
  .lep-menu-contact svg { width:18px; height:18px; color:var(--pink,#6f5b49); flex-shrink:0; }
  .lep-menu-socials { display:flex; gap:10px; }
  .lep-menu-socials a { width:40px; height:40px; border-radius:50%; border:1px solid rgba(255,255,255,.15); display:flex; align-items:center; justify-content:center; color:#fbfaf8; transition:all .2s; }
  .lep-menu-socials a:hover { background:var(--pink,#6f5b49); border-color:var(--pink,#6f5b49); }
  .lep-menu-socials svg { width:16px; height:16px; }
  @media (max-width:1100px){ .lep-menu { width:380px; } }
  @media (prefers-reduced-motion: reduce){ .lep-menu, .lep-menu-scrim { transition:none; } }
  .lep-search-btn { color: var(--black,#26241d); }
  .lep-search-overlay { position:fixed; inset:0; z-index:200; background:rgba(30,0,0,.5); backdrop-filter:blur(4px); -webkit-backdrop-filter:blur(4px); display:flex; align-items:flex-start; justify-content:center; padding:12vh 20px 40px; opacity:0; pointer-events:none; transition:opacity .25s; }
  .lep-search-overlay.show { opacity:1; pointer-events:auto; }
  .lep-search-box { background:#fbfaf8; width:100%; max-width:640px; border-radius:16px; overflow:hidden; box-shadow:0 30px 80px rgba(0,0,0,.3); transform:translateY(-12px); transition:transform .25s; max-height:76vh; display:flex; flex-direction:column; }
  .lep-search-overlay.show .lep-search-box { transform:translateY(0); }
  .lep-search-input-row { display:flex; align-items:center; gap:14px; padding:20px 22px; border-bottom:1px solid var(--gray-200,#e2dfd6); flex-shrink:0; }
  .lep-search-ic { width:20px; height:20px; color: var(--gray-400,#a09a8c); flex-shrink:0; }
  #lepSearchInput { flex:1; border:none; outline:none; font-size:17px; font-family:'Manrope',sans-serif; color: var(--black,#26241d); background:transparent; min-width:0; }
  #lepSearchInput::placeholder { color: var(--gray-400,#a09a8c); }
  .lep-search-close { width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; color: var(--gray-500,#726c60); flex-shrink:0; }
  .lep-search-close:hover { background: var(--gray-100,#efeee9); color: var(--black,#26241d); }
  .lep-search-close svg { width:15px; height:15px; }
  .lep-search-results { overflow-y:auto; padding:8px; }
  .lep-search-group-label { font-size:11px; letter-spacing:.12em; text-transform:uppercase; font-weight:700; color: var(--gray-400,#a09a8c); padding:14px 14px 6px; }
  .lep-search-row { display:flex; align-items:center; gap:14px; padding:11px 14px; border-radius:10px; transition:background .15s; cursor:pointer; }
  .lep-search-row:hover { background: var(--gray-50,#f6f5f1); }
  .lep-search-thumb { width:42px; height:42px; border-radius:8px; flex-shrink:0; background-size:cover; background-position:center; background-color: var(--gray-100,#efeee9); display:flex; align-items:center; justify-content:center; color: var(--gray-400,#a09a8c); }
  .lep-search-thumb svg { width:18px; height:18px; }
  .lep-search-info { min-width:0; flex:1; }
  .lep-search-name { font-size:14.5px; font-weight:600; color: var(--black,#26241d); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .lep-search-sub { font-size:12.5px; color: var(--gray-500,#726c60); margin-top:1px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .lep-search-empty { padding:36px 20px; text-align:center; color: var(--gray-400,#a09a8c); font-size:14px; }
  .lep-search-suggest { padding:4px 20px 22px; text-align:center; font-size:13.5px; color: var(--gray-500,#726c60); }
  .lep-search-suggest b { color: var(--pink,#6f5b49); cursor:pointer; font-weight:700; }
  .lep-search-suggest b:hover { text-decoration:underline; }
  @media (max-width:640px){ .lep-search-overlay{ padding:0; } .lep-search-box{ max-width:none; height:100%; max-height:none; border-radius:0; } }
  /* ─── ФОТО-СКРАБ НА КАРТОЧКАХ ТОВАРОВ (наведение листает фото) ─── */
  .lep-scrub-wrap{ cursor:pointer; }
  .lep-scrub-dots{ position:absolute; top:10px; left:10px; right:10px; display:flex; gap:4px; z-index:4; opacity:0; transition:opacity .25s; pointer-events:none; }
  .lep-scrub-wrap:hover .lep-scrub-dots{ opacity:1; }
  .lep-scrub-dot{ flex:1; height:3px; border-radius:3px; background:rgba(255,255,255,.5); }
  .lep-scrub-dot.active{ background:#fbfaf8; }
  `;

  function injectCSS() {
    if (document.getElementById('lep-chrome-css')) return;
    const st = document.createElement('style');
    st.id = 'lep-chrome-css';
    st.textContent = CHROME_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ─── Появление блоков при скролле — повторяется при каждом входе во вьюпорт ─── */
  let revealIO = null;
  function reveal(el, idx) {
    if (idx && !el.style.transitionDelay && !/(^|\s)d[1-9](\s|$)/.test(el.className)) {
      el.style.transitionDelay = Math.min(idx * 0.1, 0.5) + 's';
    }
    if (!revealIO) {
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          e.target.classList.toggle('in', e.isIntersecting);
          e.target.classList.toggle('visible', e.isIntersecting);
        });
      }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });
    }
    revealIO.observe(el);
  }
  function setupReveal() {
    const existing = [...document.querySelectorAll('.fade-in')];
    if (existing.length >= 2) {
      if (prefersReduced) { existing.forEach(el => el.classList.add('visible')); return; }
      const seen = new Map();
      existing.forEach(el => {
        const idx = seen.get(el.parentElement) || 0;
        seen.set(el.parentElement, idx + 1);
        reveal(el, idx);
      });
      return;
    }
    // Иначе — авто-появление верхнеуровневых блоков страницы
    const skip = new Set(['lep-header', 'lep-footer', 'lep-preloader', 'scrim', 'toastWrap', 'drawer', 'drawerBg', 'modal', 'modalOverlay', 'popup', 'popupOverlay', 'drawerOverlay']);
    let idx = 0;
    [...document.body.children].forEach(el => {
      const tag = el.tagName.toLowerCase();
      if (!['section', 'div', 'main', 'article'].includes(tag)) return;
      if (el.id && skip.has(el.id)) return;
      if (el.classList.contains('lep-reveal')) return;
      // Не трогаем оверлеи/модалки/тосты — они сами управляют видимостью через opacity
      const pos = getComputedStyle(el).position;
      if (pos === 'fixed' || pos === 'sticky') return;
      if (/modal|popup|overlay|drawer|toast|scrim|backdrop/i.test(el.className || '')) return;
      const r = el.getBoundingClientRect();
      if (r.height < 60) return; // пропускаем мелкие/служебные блоки
      el.classList.add('lep-reveal');
      if (prefersReduced) { el.classList.add('in'); return; }
      reveal(el, idx++);
    });
  }

  /* ─── Счётчики цифр-достижений (.js-count) — считают вверх при каждом входе во вьюпорт ─── */
  function lepFmtCount(v, decimals) {
    const s = v.toFixed(decimals);
    const parts = s.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return parts.join('.');
  }
  function initCounters() {
    const els = [...document.querySelectorAll('.js-count')];
    if (!els.length || prefersReduced) return;
    els.forEach(el => {
      const m = el.textContent.trim().match(/^([^\d]*)(\d[\d\s.,]*\d|\d)([^\d]*)$/);
      if (!m) return;
      const decimals = m[2].includes('.') ? m[2].split('.')[1].length : 0;
      const target = parseFloat(m[2].replace(/\s/g, '').replace(',', '.'));
      if (isNaN(target)) return;
      el.__lc = { prefix: m[1], suffix: m[3], decimals, target };
    });
    function run(el) {
      const c = el.__lc; if (!c) return;
      if (el.__lcRaf) cancelAnimationFrame(el.__lcRaf);
      if (el.__lcTimer) clearTimeout(el.__lcTimer);
      el.__lcTimer = setTimeout(() => {
        const dur = 1300; let t0 = null;
        (function step(ts) {
          if (!t0) t0 = ts;
          const p = Math.min((ts - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = c.prefix + lepFmtCount(eased * c.target, c.decimals) + c.suffix;
          if (p < 1) el.__lcRaf = requestAnimationFrame(step);
        })(performance.now());
      }, 550);
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) run(e.target); });
    }, { threshold: 0.5 });
    els.forEach(el => { if (el.__lc) io.observe(el); });
  }

  function mount() {
    injectCSS();
    syncCFG();
    applySEO();
    applyContacts();
    mountCookieBar();
    const h = document.getElementById('lep-header');
    if (h) h.innerHTML = headerHTML();
    const f = document.getElementById('lep-footer');
    if (f) f.innerHTML = footerHTML();
    mountMenu();
    setupReveal();
    initCounters();
    // сообщаем корзине, что шапка готова (если cart.js уже загружен)
    try { window.dispatchEvent(new CustomEvent('lep-chrome-ready')); } catch (e) {}
  }

  /* ─── Монтаж и управление бургер-меню ─── */
  let menuOpen = false;
  /* ─── SEO из настроек: description / keywords на всех страницах ─── */
  function applySEO() {
    let seo = null;
    try { seo = (window.LepStore && LepStore.getSettings) ? LepStore.getSettings().seo : null; } catch (e) {}
    if (!seo) return;
    const set = (name, content) => {
      if (!content) return;
      let m = document.querySelector('meta[name="' + name + '"]');
      if (!m) { m = document.createElement('meta'); m.setAttribute('name', name); document.head.appendChild(m); }
      m.setAttribute('content', content);
    };
    set('description', seo.description);
    set('keywords', seo.keywords);
  }

  /* ─── Cookie-баннер ───────────────────────────────────────────────
     Требование 152-ФЗ: посетителя нужно уведомить об использовании
     cookie. Показывается один раз, выбор запоминается. */
  const COOKIE_KEY = 'lep_cookie_ok_v1';
  function mountCookieBar() {
    let agreed = null;
    try { agreed = localStorage.getItem(COOKIE_KEY); } catch (e) { return; }
    if (agreed) return;
    if (document.body.dataset.page === 'admin') return;

    const bar = document.createElement('div');
    bar.className = 'lep-cookie';
    bar.innerHTML = `
      <div class="lep-cookie-text">Мы используем cookie, чтобы помнить вашу корзину и вход в кабинет. Подробнее — в <a href="privacy.html">политике конфиденциальности</a>.</div>
      <button type="button" class="lep-cookie-ok">Хорошо</button>`;
    document.body.appendChild(bar);
    requestAnimationFrame(() => bar.classList.add('show'));
    bar.querySelector('.lep-cookie-ok').addEventListener('click', () => {
      try { localStorage.setItem(COOKIE_KEY, '1'); } catch (e) {}
      bar.classList.remove('show');
      setTimeout(() => bar.remove(), 300);
    });
  }

  /* ─── Контакты в статичных блоках страниц: элементы с data-lep-contact ─── */
  function applyContacts() {
    const s = CFG;
    document.querySelectorAll('[data-lep-social]').forEach(el => {
      const url = (s.socials || {})[el.getAttribute('data-lep-social')];
      if (url) el.setAttribute('href', url);
    });
    document.querySelectorAll('[data-lep-contact]').forEach(el => {
      const kind = el.getAttribute('data-lep-contact');
      if (kind === 'phone') { el.textContent = s.phone; el.setAttribute('href', 'tel:' + String(s.phone).replace(/[^\d+]/g, '')); }
      else if (kind === 'email-text') { el.textContent = s.email; }
      else if (kind === 'email-href') {
        const subj = el.getAttribute('data-lep-subject');
        el.setAttribute('href', 'mailto:' + s.email + (subj ? '?subject=' + encodeURIComponent(subj) : ''));
      }
      else if (kind === 'email') { el.textContent = s.email; el.setAttribute('href', 'mailto:' + s.email); }
      else if (kind === 'hours') { el.textContent = s.hours; }
      else if (kind === 'brand') { el.textContent = s.brand; }
      else if (kind === 'address') { el.textContent = s.address; }
      else if (kind === 'phone-text') { el.textContent = s.phone; }
      else if (kind === 'opt-email') { el.textContent = s.optEmail; el.setAttribute('href', 'mailto:' + s.optEmail); }
    });

    /* Реквизиты ИП в юридических документах — из админки, в одном месте */
    const L = s.legal || {};
    document.querySelectorAll('[data-lep-legal]').forEach(el => {
      const v = L[el.getAttribute('data-lep-legal')];
      if (v) el.textContent = v;
    });
  }

  function mountMenu() {
    if (document.getElementById('lepMenu')) return;
    const wrap = document.createElement('div');
    wrap.id = 'lep-menu-root';
    wrap.innerHTML = menuHTML();
    document.body.appendChild(wrap);
    const scrim = document.getElementById('lepMenuScrim');
    document.getElementById('lepMenuClose').addEventListener('click', closeMenu);
    if (scrim) scrim.addEventListener('click', closeMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) closeMenu(); });
  }
  function openMenu() {
    const m = document.getElementById('lepMenu'), s = document.getElementById('lepMenuScrim');
    if (!m) return;
    m.classList.add('open'); if (s) s.classList.add('open');
    document.body.style.overflow = 'hidden';
    menuOpen = true;
  }
  function closeMenu() {
    const m = document.getElementById('lepMenu'), s = document.getElementById('lepMenuScrim');
    if (m) m.classList.remove('open'); if (s) s.classList.remove('open');
    document.body.style.overflow = '';
    menuOpen = false;
  }
  window.LepMenu = { open: openMenu, close: closeMenu };

  // Прячем прелоадер, когда страница загрузилась (минимум ~300мс, максимум 1.4с)
  const _plStart = Date.now();
  function finishLoad() {
    const wait = Math.max(0, 320 - (Date.now() - _plStart));
    setTimeout(hidePreloader, wait);
  }
  if (document.readyState === 'complete') finishLoad();
  else window.addEventListener('load', finishLoad);
  setTimeout(hidePreloader, 1400); // подстраховка

  // LepScrub должен существовать ДО первого dispatch('lep-chrome-ready') ниже —
  // иначе слушатели, монтирующие фото-скраб по этому событию, поймают его undefined.
  window.LepScrub = { mount: lepScrubMount };

  if (document.readyState !== 'loading') mount();
  else document.addEventListener('DOMContentLoaded', mount);

  /* ─── Drag-to-scroll для горизонтальных каруселей (мышь + трекпад) ───
     Трекпад и тач крутят нативно (overflow-x:auto), это лишь добавляет
     перетаскивание мышью — единое поведение для всех рядов сайта. */
  function enableDragScroll(el) {
    if (!el || el.__lepDrag) return;
    el.__lepDrag = true;
    let down = false, moved = false, startX = 0, startScroll = 0;
    el.style.cursor = 'grab';
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('mousedown', e => {
      down = true; moved = false; startX = e.pageX; startScroll = el.scrollLeft;
      el.style.cursor = 'grabbing'; el.style.scrollSnapType = 'none';
      e.preventDefault(); // не даём браузеру перетащить ссылку/картинку вместо скролла
    });
    window.addEventListener('mousemove', e => {
      if (!down) return;
      const dx = e.pageX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startScroll - dx;
    });
    window.addEventListener('mouseup', () => {
      if (!down) return;
      down = false; el.style.cursor = 'grab'; el.style.scrollSnapType = '';
    });
    el.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  }
  function initDragScroll() {
    document.querySelectorAll('.ps-track, .mc-track, .cats, .tabs-nav, .recommend-grid, .aud-grid').forEach(enableDragScroll);
  }
  if (document.readyState !== 'loading') initDragScroll();
  else document.addEventListener('DOMContentLoaded', initDragScroll);
  window.addEventListener('lep-chrome-ready', initDragScroll);

  /* ─── Маска телефона (везде, вкл. динамически созданные поля) ───
     +7 автоматически, формат +7 (999) 123-45-67, плейсхолдер-паттерн. */
  function formatPhoneDigits(raw) {
    let d = raw.replace(/\D/g, '');
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (d && !d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    if (!d) return '';
    let out = '+7';
    if (d.length > 1) out += ' (' + d.slice(1, 4);
    if (d.length >= 4) out += ') ' + d.slice(4, 7);
    if (d.length >= 7) out += '-' + d.slice(7, 9);
    if (d.length >= 9) out += '-' + d.slice(9, 11);
    return out;
  }
  document.addEventListener('focusin', e => {
    const el = e.target;
    if (el.tagName === 'INPUT' && el.type === 'tel') {
      if (!el.__lepPhoneInit) { el.__lepPhoneInit = true; el.placeholder = '+7 (___) ___-__-__'; el.setAttribute('inputmode', 'tel'); }
      if (!el.value) el.value = '+7 ';
    }
  });
  // Каретка после форматирования: считаем цифры слева от курсора ДО реформата,
  // затем ставим курсор после того же числа цифр в НОВОЙ строке — иначе курсор
  // всегда прыгает в конец и правки в середине номера становятся невозможны.
  function placeCaretAfterDigits(el, formatted, digitsBefore) {
    let p = 0, seen = 0;
    while (p < formatted.length && seen < digitsBefore) { if (/\d/.test(formatted[p])) seen++; p++; }
    el.setSelectionRange(p, p);
  }
  // Backspace/Delete на месте, где перед/после курсора стоит символ маски (скобка,
  // пробел, дефис) иначе «съедали» только форматирование, а цифры не удалялись —
  // номер было невозможно стереть. Здесь всегда удаляем ближайшую РЕАЛЬНУЮ цифру.
  document.addEventListener('keydown', e => {
    const el = e.target;
    if (!(el.tagName === 'INPUT' && el.type === 'tel')) return;
    if (e.key !== 'Backspace' && e.key !== 'Delete') return;
    if (el.selectionStart !== el.selectionEnd) return; // выделение — пусть браузер удалит диапазон, дальше сработает 'input'
    const val = el.value;
    const chars = val.split('');
    let pos = el.selectionStart;
    e.preventDefault();
    if (e.key === 'Backspace') {
      let i = pos - 1;
      while (i >= 0 && !/\d/.test(chars[i])) i--;
      if (i < 0) return;
      chars.splice(i, 1);
      pos = i;
    } else {
      let i = pos;
      while (i < chars.length && !/\d/.test(chars[i])) i++;
      if (i >= chars.length) return;
      chars.splice(i, 1);
    }
    const newRaw = chars.join('');
    const digitsBefore = newRaw.slice(0, pos).replace(/\D/g, '').length;
    const formatted = formatPhoneDigits(newRaw);
    el.value = formatted;
    placeCaretAfterDigits(el, formatted, digitsBefore);
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.tagName !== 'INPUT' || el.type !== 'tel') return;
    const before = el.value;
    const caret = el.selectionStart == null ? before.length : el.selectionStart;
    const digitsBefore = before.slice(0, caret).replace(/\D/g, '').length;
    const formatted = formatPhoneDigits(before);
    el.value = formatted;
    placeCaretAfterDigits(el, formatted, digitsBefore);
  });
  document.addEventListener('focusout', e => {
    const el = e.target;
    if (el.tagName === 'INPUT' && el.type === 'tel' && el.value.trim() === '+7') el.value = '';
  });

  /* ════════ ПОИСК ПО САЙТУ ════════ */
  const STATIC_PAGES = [
    { title: 'Главная', url: 'index.html', keywords: 'главная витрина цветов магазин' },
    { title: 'Каталог', url: 'catalog.html', keywords: 'каталог букеты цветы купить магазин' },
    { title: 'Мастер-классы', url: 'courses.html', keywords: 'мастер классы обучение флористика курсы школа' },
    { title: 'Подписка на цветы', url: 'subscription.html', keywords: 'подписка регулярная доставка тарифы mini classic lux' },
    { title: 'Цветы оптом', url: 'opt.html', keywords: 'опт оптом бизнес b2b горека партнёрам стебель' },
    { title: 'Акции и скидки', url: 'akcii.html', keywords: 'акции скидки промокод выгодно' },
    { title: 'Корзина', url: 'cart.html', keywords: 'корзина заказ оформить оплата' },
    { title: 'Избранное', url: 'favorites.html', keywords: 'избранное сохранённые букеты сердечко' },
    { title: 'Личный кабинет', url: 'account.html', keywords: 'личный кабинет профиль заказы вход регистрация' },
    { title: 'О нас', url: 'about.html', keywords: 'о нас команда история компания' },
    { title: 'Доставка и оплата', url: 'delivery.html', keywords: 'доставка оплата сроки стоимость курьер' },
    { title: 'Возврат и обмен', url: 'returns.html', keywords: 'возврат обмен гарантия качество' },
    { title: 'Контакты', url: 'contacts.html', keywords: 'контакты адрес телефон магазины' },
    { title: 'Корпоративным клиентам', url: 'corporate.html', keywords: 'корпоративным клиентам подарки бизнес офис' },
    { title: 'Свежесть цветов', url: 'freshness.html', keywords: 'свежесть уход советы цветы вода' },
    { title: 'Юридическим клиентам', url: 'legal.html', keywords: 'юрлицам счёт безнал договор ндс реквизиты' },
    { title: 'Политика конфиденциальности', url: 'privacy.html', keywords: 'политика конфиденциальности персональные данные cookie 152-фз' },
    { title: 'Публичная оферта', url: 'terms.html', keywords: 'оферта договор условия покупки правила' },
  ];
  function normText(s) { return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9 ]/gi, ' ').replace(/\s+/g, ' ').trim(); }
  function escHtml(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function levenshtein(a, b) {
    const m = a.length, n = b.length; const dp = Array(n + 1).fill(0).map((_, j) => j);
    for (let i = 1; i <= m; i++) {
      let prev = dp[0]; dp[0] = i;
      for (let j = 1; j <= n; j++) { const tmp = dp[j]; dp[j] = a[i - 1] === b[j - 1] ? prev : 1 + Math.min(prev, dp[j], dp[j - 1]); prev = tmp; }
    }
    return dp[n];
  }
  const LSearch = { index: null, vocab: null };
  function buildSearchIndex() {
    const idx = [];
    try {
      if (window.LepStore) {
        const products = LepStore.getPublishedProducts ? LepStore.getPublishedProducts() : (LepStore.getProducts ? LepStore.getProducts() : []);
        products.forEach(p => {
          idx.push({
            type: 'product', title: p.name,
            sub: [p.cat, p.price ? (Number(p.price).toLocaleString('ru-RU') + ' ₽') : ''].filter(Boolean).join(' · '),
            url: 'product.html?id=' + encodeURIComponent(p.id), thumb: (p.photos && p.photos[0]) || '',
            text: normText([p.name, p.cat, p.composition, p.color, p.style, (p.flowers || []).join(' '), (p.occasions || []).join(' '), p.desc].filter(Boolean).join(' ')),
          });
        });
        const mcs = LepStore.getMasterclasses ? LepStore.getMasterclasses().filter(m => m.status !== 'hidden') : [];
        mcs.forEach(m => {
          const title = String(m.title || '').replace(/<[^>]+>/g, '');
          idx.push({ type: 'mc', title, sub: [m.tag, m.master].filter(Boolean).join(' · '), url: 'courses.html', thumb: '',
            text: normText([title, m.tag, m.master, m.level].filter(Boolean).join(' ')) });
        });
      }
    } catch (e) {}
    STATIC_PAGES.forEach(p => idx.push({ type: 'page', title: p.title, sub: 'Раздел сайта', url: p.url, thumb: '', text: normText(p.title + ' ' + p.keywords) }));
    return idx;
  }
  function buildVocab(idx) {
    const set = new Set();
    idx.forEach(item => { normText(item.title).split(' ').forEach(w => { if (w.length > 2) set.add(w); }); item.text.split(' ').forEach(w => { if (w.length > 2) set.add(w); }); });
    return [...set];
  }
  function ensureIndex() { if (!LSearch.index) { LSearch.index = buildSearchIndex(); LSearch.vocab = buildVocab(LSearch.index); } }
  function runSearch(query) {
    const q = normText(query);
    if (!q) return { results: [], suggestion: null };
    const words = q.split(' ').filter(Boolean);
    const scored = LSearch.index.map(item => {
      let score = 0;
      if (item.text.includes(q)) score += 10;
      words.forEach(w => { if (w.length > 1 && item.text.includes(w)) score += 2; });
      if (normText(item.title).startsWith(q)) score += 6;
      return { item, score };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 30).map(x => x.item);
    if (scored.length) return { results: scored, suggestion: null };
    let best = [];
    words.forEach(w => {
      if (w.length < 3) return;
      const cands = LSearch.vocab.map(v => ({ v, d: levenshtein(w, v) })).filter(x => x.d > 0 && x.d <= Math.max(1, Math.floor(w.length / 3))).sort((a, b) => a.d - b.d);
      cands.slice(0, 2).forEach(c => { if (!best.includes(c.v)) best.push(c.v); });
    });
    return { results: [], suggestion: best.slice(0, 3) };
  }
  const ICON_MC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
  const ICON_PAGE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/></svg>';
  const ICON_FLOWER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 7.5a4.5 4.5 0 1 0 4.5 4.5A4.5 4.5 0 0 0 12 7.5z"/><path d="M12 7.5V3M12 16.5V21M7.5 12H3M16.5 12H21"/></svg>';
  function renderSearchResults(res, suggestion, rawQuery) {
    const wrap = document.getElementById('lepSearchResults');
    if (!wrap) return;
    if (!rawQuery.trim()) { wrap.innerHTML = '<div class="lep-search-empty">Начните вводить название букета, мастер-класса или раздела сайта</div>'; return; }
    if (!res.length) {
      wrap.innerHTML = '<div class="lep-search-empty">Ничего не нашлось по запросу «' + escHtml(rawQuery) + '»</div>' +
        (suggestion && suggestion.length ? '<div class="lep-search-suggest">Возможно, вы имели в виду: ' + suggestion.map(s => `<b onclick="LepSearch.setQuery('${escHtml(s)}')">${escHtml(s)}</b>`).join(', ') + '</div>' : '');
      return;
    }
    const groups = { product: 'Товары', mc: 'Мастер-классы', page: 'Разделы сайта' };
    let html = '';
    ['product', 'mc', 'page'].forEach(type => {
      const items = res.filter(r => r.type === type);
      if (!items.length) return;
      html += '<div class="lep-search-group-label">' + groups[type] + '</div>';
      items.forEach(it => {
        const thumbStyle = it.thumb ? ` style="background:${it.thumb.replace(/"/g, '&quot;')}"` : '';
        const icon = it.thumb ? '' : (type === 'mc' ? ICON_MC : type === 'page' ? ICON_PAGE : ICON_FLOWER);
        html += `<a class="lep-search-row" href="${it.url}"><div class="lep-search-thumb"${thumbStyle}>${icon}</div><div class="lep-search-info"><div class="lep-search-name">${escHtml(it.title)}</div><div class="lep-search-sub">${escHtml(it.sub || '')}</div></div></a>`;
      });
    });
    wrap.innerHTML = html;
  }
  function mountSearchDom() {
    if (document.getElementById('lepSearchOverlay')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="lep-search-overlay" id="lepSearchOverlay">
      <div class="lep-search-box" onclick="event.stopPropagation()">
        <div class="lep-search-input-row">
          <svg class="lep-search-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
          <input type="text" id="lepSearchInput" placeholder="Искать букеты, мастер-классы, разделы сайта…" autocomplete="off">
          <button type="button" class="lep-search-close" aria-label="Закрыть" onclick="LepSearch.close()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
        </div>
        <div class="lep-search-results" id="lepSearchResults"></div>
      </div>
    </div>`;
    document.body.appendChild(wrap.firstElementChild);
    const ov = document.getElementById('lepSearchOverlay');
    ov.addEventListener('click', closeSearch);
    document.getElementById('lepSearchInput').addEventListener('input', e => {
      const { results, suggestion } = runSearch(e.target.value);
      renderSearchResults(results, suggestion, e.target.value);
    });
  }
  function openSearch() {
    mountSearchDom();
    ensureIndex();
    const ov = document.getElementById('lepSearchOverlay');
    const input = document.getElementById('lepSearchInput');
    ov.classList.add('show');
    document.body.style.overflow = 'hidden';
    setTimeout(() => input.focus(), 60);
    renderSearchResults([], null, input.value);
  }
  function closeSearch() {
    const ov = document.getElementById('lepSearchOverlay');
    if (ov) ov.classList.remove('show');
    document.body.style.overflow = '';
  }
  document.addEventListener('keydown', e => {
    const ov = document.getElementById('lepSearchOverlay');
    if (e.key === 'Escape' && ov && ov.classList.contains('show')) { closeSearch(); return; }
    if (e.key === '/' && !ov?.classList.contains('show') && !/input|textarea|select/i.test(e.target.tagName) && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openSearch(); }
  });
  window.LepSearch = { open: openSearch, close: closeSearch, setQuery: v => { const i = document.getElementById('lepSearchInput'); if (i) { i.value = v; i.dispatchEvent(new Event('input')); } } };

  /* ─── Бейдж «избранное» в шапке ─── */
  function updateFavBadge() {
    let n = 0;
    try { n = (window.LepStore ? LepStore.getFavorites().length : 0); } catch (e) {}
    document.querySelectorAll('.fav-icon-link').forEach(link => {
      let b = link.querySelector('.lep-fav-badge');
      if (!b) { b = document.createElement('span'); b.className = 'lep-fav-badge'; link.appendChild(b); }
      b.textContent = n > 99 ? '99+' : n;
      link.classList.toggle('has-items', n > 0);
    });
  }
  updateFavBadge();
  window.addEventListener('lep-chrome-ready', updateFavBadge);
  window.addEventListener('lep-fav-change', updateFavBadge);
  window.addEventListener('storage', e => { if (e.key === 'lep_favorites_v1') updateFavBadge(); });

  /* ─── LepScrub: наведение мышью на фото карточки листает снимки товара ───
     Использование: LepScrub.mount(wrapEl, ['url(...)'/градиент, ...]) — wrapEl
     станет позиционирующим контейнером, поверх текущего фона появятся слои-фото
     и полоски-индикаторы; движение мыши по X переключает активный слой. */
  function lepScrubMount(wrapEl, photos) {
    if (!wrapEl || wrapEl.__lepScrub || !photos || photos.length < 2) return;
    wrapEl.__lepScrub = true;
    const wcs = getComputedStyle(wrapEl);
    if (wcs.position === 'static') wrapEl.style.position = 'relative';
    if (wcs.overflow !== 'hidden') wrapEl.style.overflow = 'hidden';
    wrapEl.classList.add('lep-scrub-wrap');
    const layers = photos.map((bg, i) => {
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;inset:0;background-size:cover;background-position:center;transition:opacity .3s ease;opacity:' + (i === 0 ? '1' : '0');
      d.style.background = bg;
      wrapEl.insertBefore(d, wrapEl.firstChild);
      return d;
    });
    const dotsWrap = document.createElement('div');
    dotsWrap.className = 'lep-scrub-dots';
    const dots = photos.map(() => { const d = document.createElement('div'); d.className = 'lep-scrub-dot'; dotsWrap.appendChild(d); return d; });
    dots[0].classList.add('active');
    wrapEl.appendChild(dotsWrap);
    function setIdx(idx) {
      layers.forEach((l, i) => { l.style.opacity = i === idx ? '1' : '0'; });
      dots.forEach((d, i) => d.classList.toggle('active', i === idx));
    }
    wrapEl.addEventListener('mousemove', e => {
      const rect = wrapEl.getBoundingClientRect();
      if (!rect.width) return;
      const x = e.clientX - rect.left;
      setIdx(Math.max(0, Math.min(photos.length - 1, Math.floor((x / rect.width) * photos.length))));
    });
    wrapEl.addEventListener('mouseleave', () => setIdx(0));
    wrapEl.addEventListener('touchmove', e => {
      const rect = wrapEl.getBoundingClientRect();
      if (!rect.width || !e.touches[0]) return;
      const x = e.touches[0].clientX - rect.left;
      setIdx(Math.max(0, Math.min(photos.length - 1, Math.floor((x / rect.width) * photos.length))));
    }, { passive: true });
  }
})();
