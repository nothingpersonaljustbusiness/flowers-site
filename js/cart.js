/* ════════════════════════════════════════════════════════════════
   РАКУРС · Корзина (cart.js)
   Единое хранилище корзины + живой счётчик в шапке.
   Подключается НА ВСЕХ страницах (после store.js, до страничных скриптов).
   Данные: localStorage  →  lep_cart_v1
   • LepCart.add(item, qty)   — добавить товар (или увеличить кол-во)
   • LepCart.setQty(id, qty)  — задать количество
   • LepCart.remove(id)       — удалить позицию
   • LepCart.count()/subtotal() — счётчик и сумма
   Любое изменение шлёт событие 'lep-cart-change' → шапка и cart.html
   мгновенно пересчитываются.
═══════════════════════════════════════════════════════════════════ */
(function (global) {
  const KEY = 'lep_cart_v1';

  function load() {
    try { const a = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function persist(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
    emit();
  }
  function emit() { try { window.dispatchEvent(new CustomEvent('lep-cart-change')); } catch (e) {} }

  const LepCart = {
    KEY,
    getItems() { return load(); },
    count() { return load().reduce((s, i) => s + (i.qty || 1), 0); },
    lines() { return load().length; },
    subtotal() { return load().reduce((s, i) => s + (i.price || 0) * (i.qty || 1), 0); },
    discount() { return load().reduce((s, i) => s + ((i.oldPrice && i.oldPrice > i.price) ? (i.oldPrice - i.price) * (i.qty || 1) : 0), 0); },
    find(id) { return load().find(i => i.id === id); },

    add(item, qty = 1) {
      const items = load();
      const ex = items.find(i => i.id === item.id);
      if (ex) { ex.qty = Math.min(99, (ex.qty || 1) + qty); }
      else {
        items.push({
          id: item.id, name: item.name || 'Товар', cat: item.cat || '',
          price: +item.price || 0, oldPrice: +item.oldPrice || 0,
          photo: item.photo || '', size: item.size || '', composition: item.composition || '',
          qty: Math.max(1, qty),
        });
      }
      persist(items);
      return true;
    },
    setQty(id, qty) {
      const items = load(); const it = items.find(i => i.id === id); if (!it) return;
      it.qty = Math.max(1, Math.min(99, qty | 0)); persist(items);
    },
    remove(id) { persist(load().filter(i => i.id !== id)); },
    clear() { persist([]); },
  };
  global.LepCart = LepCart;

  /* ─────────── Живой счётчик-иконка в шапке (на каждой странице) ─────────── */
  const fmtCount = n => n > 99 ? '99+' : String(n);

  function injectCSS() {
    if (document.getElementById('lep-cart-badge-css')) return;
    const st = document.createElement('style');
    st.id = 'lep-cart-badge-css';
    st.textContent = `
      .cart-icon-link { position: relative; display: flex; }
      .cart-icon-link .lep-cart-badge {
        position: absolute; top: -7px; right: -8px;
        min-width: 17px; height: 17px; padding: 0 4px;
        border-radius: 999px; background: var(--pink, #6f5b49); color: #fbfaf8;
        font-size: 10px; font-weight: 700; line-height: 17px; text-align: center;
        font-family: 'Manrope', sans-serif; letter-spacing: 0; pointer-events: none;
        transform: scale(0); transition: transform .28s cubic-bezier(.34,1.56,.64,1);
      }
      .cart-icon-link.has-items .lep-cart-badge { transform: scale(1); }
      @keyframes lepCartPop { 0%{transform:scale(1)} 40%{transform:scale(1.35)} 100%{transform:scale(1)} }
      .cart-icon-link.bump .lep-cart-badge { animation: lepCartPop .4s ease; }
    `;
    document.head.appendChild(st);
  }

  // Иконка-сумка узнаётся по своему SVG-пути (одинаков на всех страницах)
  function findBagIcons() {
    return [...document.querySelectorAll('svg.header-icon')].filter(svg => /M6 2 3 6/.test(svg.innerHTML));
  }
  function ensureLink(svg) {
    let link = svg.closest('a');
    if (!link) {
      link = document.createElement('a');
      link.href = 'cart.html';
      link.setAttribute('aria-label', 'Корзина');
      svg.parentNode.insertBefore(link, svg);
      link.appendChild(svg);
    }
    if (!link.getAttribute('href')) link.setAttribute('href', 'cart.html');
    link.classList.add('cart-icon-link');
    svg.classList.remove('cart-icon'); // отключаем старый ::after-бейдж из cart.html
    if (!link.querySelector('.lep-cart-badge')) {
      const b = document.createElement('span');
      b.className = 'lep-cart-badge';
      link.appendChild(b);
    }
    return link;
  }
  let lastCount = LepCart.count();
  function update(bump) {
    const n = LepCart.count();
    document.querySelectorAll('.cart-icon-link').forEach(link => {
      const b = link.querySelector('.lep-cart-badge');
      if (b) b.textContent = fmtCount(n);
      link.classList.toggle('has-items', n > 0);
      if (bump && n > lastCount) {
        link.classList.remove('bump'); void link.offsetWidth; link.classList.add('bump');
      }
    });
    lastCount = n;
  }
  function wire() {
    injectCSS();
    findBagIcons().forEach(ensureLink);
    update(false);
  }
  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }
  ready(wire);
  window.addEventListener('lep-chrome-ready', wire); // шапка вставляется site-chrome.js — навешиваем бейдж после
  window.addEventListener('lep-cart-change', () => update(true));
  window.addEventListener('storage', e => { if (e.key === KEY) update(true); });

  /* ─────────── Тост «Добавлено в корзину» (общий) ─────────── */
  LepCart.toast = function (msg) {
    let el = document.getElementById('lepCartToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lepCartToast';
      el.style.cssText = 'position:fixed;bottom:32px;left:50%;transform:translateX(-50%) translateY(120px);background:#26241d;color:#fbfaf8;padding:14px 24px;border-radius:999px;font-weight:600;font-size:14px;z-index:9999;opacity:0;transition:opacity .35s ease, transform .35s cubic-bezier(.34,1.56,.64,1);display:flex;align-items:center;gap:10px;font-family:Manrope,sans-serif;box-shadow:0 14px 44px rgba(0,0,0,.28);';
      document.body.appendChild(el);
    }
    el.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#6f5b49" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>' + msg;
    requestAnimationFrame(() => { el.style.opacity = '1'; el.style.transform = 'translateX(-50%) translateY(0)'; });
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateX(-50%) translateY(120px)'; }, 1900);
  };
})(window);
