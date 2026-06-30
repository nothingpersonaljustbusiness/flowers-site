/* ════════════════════════════════════════════════════════════════
   ЛЕПЕСТОРИЯ · Единая шапка и подвал (site-chrome.js)
   Один источник правды для topbar + header + footer на ВСЕХ страницах.
   Меняешь здесь — меняется везеде.

   Подключение на странице:
     <div id="lep-header"></div>   ← сюда встанут topbar + header
     ...контент...
     <div id="lep-footer"></div>   ← сюда встанет footer
     <script src="site-chrome.js" defer></script>   (в <head>, до cart.js)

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
      #lep-preloader{position:fixed;inset:0;z-index:99999;background:#fff;display:flex;align-items:center;justify-content:center;
        transition:opacity .45s ease;}
      #lep-preloader.hide{opacity:0;pointer-events:none;}
      #lep-preloader .lp-mark{width:46px;height:46px;animation:lpSpin 1.1s cubic-bezier(.5,0,.5,1) infinite;}
      #lep-preloader .lp-word{font-family:'Cormorant Garamond',serif;font-style:italic;font-size:22px;color:#0a0a0a;margin-top:14px;opacity:.0;animation:lpFade .6s ease .15s forwards;letter-spacing:.01em;}
      #lep-preloader .lp-inner{display:flex;flex-direction:column;align-items:center;}
      @keyframes lpSpin{0%{transform:rotate(0) scale(.92);opacity:.5}50%{transform:rotate(180deg) scale(1);opacity:1}100%{transform:rotate(360deg) scale(.92);opacity:.5}}
      @keyframes lpFade{to{opacity:.85}}
    `;
    (document.head || document.documentElement).appendChild(css);
    const pl = document.createElement('div');
    pl.id = 'lep-preloader';
    pl.innerHTML = `<div class="lp-inner">
      <svg class="lp-mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M16 6C11 8 8 12 8 16C8 20 11 24 16 26C21 24 24 20 24 16C24 12 21 8 16 6Z" stroke="#ff2d6b" stroke-width="1.4"/>
        <path d="M16 6V26M8 16H24M10 10L22 22M22 10L10 22" stroke="#0a0a0a" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="16" cy="16" r="2" fill="#ff2d6b"/>
      </svg>
      <div class="lp-word">Лепестория</div>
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

  /* ─── Контакты / ссылки (правятся в одном месте) ─── */
  const CFG = {
    phone: '+7 495 123-45-67',
    phoneHref: 'tel:+74951234567',
    email: 'hello@lepestoria.ru',
    hours: 'Ежедневно 09:00 — 22:00',
    address: 'Москва, ул. Цветочная, 1',
  };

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
      <path d="M16 6C11 8 8 12 8 16C8 20 11 24 16 26C21 24 24 20 24 16C24 12 21 8 16 6Z" stroke="#ff2d6b" stroke-width="1.4"/>
      <path d="M16 6V26M8 16H24M10 10L22 22M22 10L10 22" stroke="${darkStroke}" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="16" cy="16" r="2" fill="#ff2d6b"/>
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
            <div class="topbar-item">Ежедневно <span>09:00 — 22:00</span></div>
            <div class="topbar-item">Москва · 3 магазина</div>
            <div class="topbar-item">Доставка от 60 мин</div>
          </div>
          <div class="topbar-socials">
            <a href="#" aria-label="Telegram">${ICON.tg}</a>
            <a href="#" aria-label="WhatsApp">${ICON.wa}</a>
            <a href="#" aria-label="Instagram">${ICON.ig}</a>
          </div>
        </div>
      </div>
    </div>
    <header>
      <div class="container">
        <div class="header-inner">
          <a href="index.html" class="logo">${LOGO_SVG('#0a0a0a')}Лепестория</a>
          <nav class="nav">${navHTML}</nav>
          <div class="header-actions">
            <button class="lep-burger" type="button" aria-label="Меню" onclick="window.LepMenu&&LepMenu.open()" style="display:flex">${ICON.menu}</button>
            <a href="catalog.html" aria-label="Поиск" style="display:flex">${ICON.search}</a>
            <a href="account.html" aria-label="Избранное" style="display:flex">${ICON.heart}</a>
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
            <a href="index.html" class="logo">${LOGO_SVG('#ffffff')}Лепестория</a>
            <p>Цветы, мастер-классы и подписка в Москве. Авторские букеты от профессиональных флористов.</p>
            <div class="footer-socials">
              <a href="#" class="footer-social" aria-label="Telegram">${ICON.tg}</a>
              <a href="#" class="footer-social" aria-label="WhatsApp">${ICON.wa}</a>
              <a href="#" class="footer-social" aria-label="Instagram">${ICON.ig}</a>
              <a href="#" class="footer-social" aria-label="VK">${ICON.vk}</a>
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
          <div>© 2026 Лепестория. Все права защищены.</div>
          <a href="#">Политика конфиденциальности</a>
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
    const info = MENU_INFO.map(n => `<a${n.page === page ? ' class="active" style="color:var(--pink,#ff2d6b)"' : ''} href="${n.href}">${n.label}</a>`).join('');
    const acc = MENU_ACCOUNT.map(n => `<a class="lep-menu-link${n.page === page ? ' active' : ''}" href="${n.href}">${n.label}<span class="ar">→</span></a>`).join('');
    return `
    <div class="lep-menu-scrim" id="lepMenuScrim"></div>
    <aside class="lep-menu" id="lepMenu" aria-label="Меню сайта">
      <div class="lep-menu-head">
        <a href="index.html" class="logo">${LOGO_SVG('#ffffff')}Лепестория</a>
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
          <a href="#" aria-label="Telegram">${ICON.tg}</a>
          <a href="#" aria-label="WhatsApp">${ICON.wa}</a>
          <a href="#" aria-label="Instagram">${ICON.ig}</a>
          <a href="#" aria-label="VK">${ICON.vk}</a>
        </div>
      </div>
    </aside>`;
  }

  /* ─── Стили шапки/подвала (встроены — единый вид на всех страницах) ─── */
  const CHROME_CSS = `
  /* Обёртка не должна создавать box — иначе sticky-шапка прилипает только внутри неё */
  #lep-header { display: contents; }
  /* TOPBAR */
  .topbar { background: var(--black,#0a0a0a); color: var(--white,#fff); font-size:12px; letter-spacing:.08em; text-transform:uppercase; font-weight:500; }
  .topbar-inner { display:flex; justify-content:space-between; align-items:center; height:36px; }
  .topbar-left { display:flex; gap:28px; align-items:center; }
  .topbar-item { display:flex; align-items:center; gap:8px; opacity:.78; }
  .topbar-item span { color: var(--pink,#ff2d6b); }
  .topbar-socials { display:flex; gap:16px; }
  .topbar-socials a { opacity:.65; transition:opacity .2s; color: var(--white,#fff); }
  .topbar-socials a:hover { opacity:1; color: var(--pink,#ff2d6b); }
  .topbar-socials svg { width:16px; height:16px; }
  /* HEADER */
  header { position:sticky; top:0; z-index:50; background:rgba(255,255,255,.96); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px); border-bottom:1px solid var(--gray-200,#e7e7e7); transition:padding .3s; }
  .header-inner { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; height:84px; gap:32px; }
  .logo { display:flex; align-items:center; gap:10px; font-family:'Cormorant Garamond',serif; font-style:italic; font-weight:500; font-size:28px; letter-spacing:-.01em; color: var(--black,#0a0a0a); }
  .logo-mark { width:32px; height:32px; flex-shrink:0; }
  .nav { display:flex; justify-content:center; gap:36px; font-size:14px; font-weight:500; letter-spacing:.02em; }
  .nav a { position:relative; padding:6px 0; color: var(--black,#0a0a0a); transition:color .2s; }
  .nav a::after { content:''; position:absolute; left:0; right:100%; bottom:0; height:1px; background: var(--pink,#ff2d6b); transition:right .3s ease; }
  .nav a:hover { color: var(--pink,#ff2d6b); }
  .nav a:hover::after { right:0; }
  .nav a.active { color: var(--pink,#ff2d6b); }
  .nav a.active::after { right:0; }
  .header-actions { display:flex; justify-content:flex-end; align-items:center; gap:20px; }
  .header-actions > a { color: var(--black,#0a0a0a); }
  .header-icon { width:22px; height:22px; cursor:pointer; color: var(--black,#0a0a0a); transition:color .2s; }
  .header-icon:hover { color: var(--pink,#ff2d6b); }
  .header-cta { background: var(--pink,#ff2d6b); color: var(--white,#fff); font-weight:600; font-size:13px; letter-spacing:.04em; padding:12px 22px; border-radius:999px; transition:background .2s; white-space:nowrap; }
  .header-cta:hover { background: var(--pink-hover,#e8245d); }
  /* FOOTER */
  footer { background: var(--black,#0a0a0a); color: var(--white,#fff); padding:96px 0 32px; }
  .footer-top { display:grid; grid-template-columns:1.4fr repeat(3,1fr); gap:56px; padding-bottom:64px; border-bottom:1px solid rgba(255,255,255,.1); }
  .footer-brand .logo { color: var(--white,#fff); margin-bottom:24px; }
  .footer-brand p { font-size:14px; color:rgba(255,255,255,.5); line-height:1.7; max-width:320px; margin-bottom:28px; }
  .footer-socials { display:flex; gap:12px; }
  .footer-social { width:42px; height:42px; border-radius:50%; border:1px solid rgba(255,255,255,.15); display:flex; align-items:center; justify-content:center; transition:all .2s; color: var(--white,#fff); }
  .footer-social:hover { background: var(--pink,#ff2d6b); border-color: var(--pink,#ff2d6b); }
  .footer-social svg { width:16px; height:16px; }
  .footer-col h4 { font-size:13px; font-weight:600; letter-spacing:.15em; text-transform:uppercase; color: var(--white,#fff); margin-bottom:24px; }
  .footer-col ul { list-style:none; padding:0; margin:0; }
  .footer-col li { margin-bottom:12px; }
  .footer-col a { font-size:14px; color:rgba(255,255,255,.55); transition:color .2s; }
  .footer-col a:hover { color: var(--pink,#ff2d6b); }
  .footer-contacts { margin-top:32px; padding-top:24px; border-top:1px solid rgba(255,255,255,.1); }
  .footer-contact-item { display:flex; flex-direction:column; margin-bottom:14px; }
  .footer-contact-item .label { font-size:11px; letter-spacing:.15em; text-transform:uppercase; color:rgba(255,255,255,.35); margin-bottom:4px; }
  .footer-contact-item a, .footer-contact-item span { font-size:15px; color: var(--white,#fff); font-weight:500; }
  .footer-bottom { padding-top:32px; display:flex; justify-content:space-between; align-items:center; gap:24px; flex-wrap:wrap; font-size:12px; color:rgba(255,255,255,.35); }
  .footer-bottom a { color:rgba(255,255,255,.35); transition:color .2s; }
  .footer-bottom a:hover { color: var(--pink,#ff2d6b); }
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
  @media (max-width:600px){ .footer-top { grid-template-columns:1fr; } }
  /* REVEAL ON SCROLL (универсальное появление блоков) */
  .lep-reveal { opacity:0; transform:translateY(28px); transition:opacity .8s cubic-bezier(.4,0,.2,1), transform .8s cubic-bezier(.4,0,.2,1); will-change:opacity,transform; }
  .lep-reveal.in { opacity:1; transform:none; }
  @media (prefers-reduced-motion: reduce){ .lep-reveal{opacity:1;transform:none;transition:none;} }
  /* BURGER + DRAWER MENU */
  .lep-burger { width:42px; height:42px; border-radius:50%; display:flex; align-items:center; justify-content:center; color:var(--black,#0a0a0a); transition:all .2s; flex-shrink:0; }
  .lep-burger:hover { background:var(--pink,#ff2d6b); color:#fff; }
  .lep-burger svg { width:22px; height:22px; }
  .lep-menu-scrim { position:fixed; inset:0; z-index:80; background:rgba(10,10,10,.5); backdrop-filter:blur(3px); -webkit-backdrop-filter:blur(3px); opacity:0; pointer-events:none; transition:opacity .35s ease; }
  .lep-menu-scrim.open { opacity:1; pointer-events:auto; }
  .lep-menu { position:fixed; top:0; right:0; bottom:0; z-index:81; width:420px; max-width:90vw; background:#0a0a0a; color:#fff; transform:translateX(100%); transition:transform .42s cubic-bezier(.4,0,.2,1); display:flex; flex-direction:column; overflow-y:auto; }
  .lep-menu.open { transform:none; box-shadow:-30px 0 80px rgba(0,0,0,.4); }
  .lep-menu-head { display:flex; align-items:center; justify-content:space-between; padding:26px 32px; border-bottom:1px solid rgba(255,255,255,.1); position:sticky; top:0; background:#0a0a0a; z-index:2; }
  .lep-menu-head .logo { color:#fff; font-size:24px; }
  .lep-menu-close { width:42px; height:42px; border-radius:50%; border:1px solid rgba(255,255,255,.15); display:flex; align-items:center; justify-content:center; color:#fff; transition:all .2s; }
  .lep-menu-close:hover { background:var(--pink,#ff2d6b); border-color:var(--pink,#ff2d6b); }
  .lep-menu-close svg { width:18px; height:18px; }
  .lep-menu-body { padding:14px 32px 32px; flex:1; }
  .lep-menu-group { padding:24px 0; border-bottom:1px solid rgba(255,255,255,.08); }
  .lep-menu-group:last-child { border-bottom:none; }
  .lep-menu-group h5 { font-size:11px; letter-spacing:.2em; text-transform:uppercase; color:rgba(255,255,255,.35); font-weight:600; margin-bottom:14px; }
  .lep-menu-links { display:flex; flex-direction:column; }
  .lep-menu-link { display:flex; align-items:center; justify-content:space-between; padding:11px 0; font-size:20px; font-weight:500; letter-spacing:-.01em; color:rgba(255,255,255,.82); transition:color .2s, padding-left .25s; }
  .lep-menu-link:hover { color:var(--pink,#ff2d6b); padding-left:8px; }
  .lep-menu-link.active { color:var(--pink,#ff2d6b); }
  .lep-menu-link .ar { opacity:0; transform:translateX(-6px); transition:all .25s; color:var(--pink,#ff2d6b); font-family:'Cormorant Garamond',serif; font-style:italic; }
  .lep-menu-link:hover .ar { opacity:1; transform:none; }
  .lep-menu-sec { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .lep-menu-sec a { font-size:15px; color:rgba(255,255,255,.7); padding:8px 0; transition:color .2s; }
  .lep-menu-sec a:hover { color:var(--pink,#ff2d6b); }
  .lep-menu-foot { padding:24px 32px 30px; border-top:1px solid rgba(255,255,255,.1); }
  .lep-menu-contact { display:flex; align-items:center; gap:12px; font-size:15px; color:#fff; margin-bottom:12px; }
  .lep-menu-contact:last-of-type { margin-bottom:18px; }
  .lep-menu-contact svg { width:18px; height:18px; color:var(--pink,#ff2d6b); flex-shrink:0; }
  .lep-menu-socials { display:flex; gap:10px; }
  .lep-menu-socials a { width:40px; height:40px; border-radius:50%; border:1px solid rgba(255,255,255,.15); display:flex; align-items:center; justify-content:center; color:#fff; transition:all .2s; }
  .lep-menu-socials a:hover { background:var(--pink,#ff2d6b); border-color:var(--pink,#ff2d6b); }
  .lep-menu-socials svg { width:16px; height:16px; }
  @media (max-width:1100px){ .lep-menu { width:380px; } }
  @media (prefers-reduced-motion: reduce){ .lep-menu, .lep-menu-scrim { transition:none; } }
  `;

  function injectCSS() {
    if (document.getElementById('lep-chrome-css')) return;
    const st = document.createElement('style');
    st.id = 'lep-chrome-css';
    st.textContent = CHROME_CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ─── Появление блоков при скролле ─── */
  let revealIO = null;
  function reveal(el) {
    if (!revealIO) {
      revealIO = new IntersectionObserver((entries) => {
        entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in', 'visible'); revealIO.unobserve(e.target); } });
      }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    }
    revealIO.observe(el);
  }
  function setupReveal() {
    if (prefersReduced) return;
    // Страницы со своей системой .fade-in — просто страхуем наблюдателем
    const existing = document.querySelectorAll('.fade-in:not(.visible)');
    if (existing.length >= 2) { existing.forEach(reveal); return; }
    // Иначе — авто-появление верхнеуровневых блоков страницы
    const skip = new Set(['lep-header', 'lep-footer', 'lep-preloader', 'scrim', 'toastWrap', 'drawer', 'drawerBg', 'modal', 'modalOverlay', 'popup', 'popupOverlay', 'drawerOverlay']);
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
      reveal(el);
    });
  }

  function mount() {
    injectCSS();
    const h = document.getElementById('lep-header');
    if (h) h.innerHTML = headerHTML();
    const f = document.getElementById('lep-footer');
    if (f) f.innerHTML = footerHTML();
    mountMenu();
    setupReveal();
    // сообщаем корзине, что шапка готова (если cart.js уже загружен)
    try { window.dispatchEvent(new CustomEvent('lep-chrome-ready')); } catch (e) {}
  }

  /* ─── Монтаж и управление бургер-меню ─── */
  let menuOpen = false;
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

  if (document.readyState !== 'loading') mount();
  else document.addEventListener('DOMContentLoaded', mount);
})();
