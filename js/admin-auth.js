/* ═══════════════════════════════════════════════════════════════════
   РАКУРС · Вход в админ-панель

   Когда сайт стоит на сервере, админка закрыта паролем: данные лежат
   в общей базе, и открывать их всем нельзя. Пока сервера нет
   (локальный просмотр с файла) — панель открыта, чтобы можно было
   спокойно смотреть вёрстку.
   ═══════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const CSS = `
  #admGate{position:fixed;inset:0;z-index:9000;background:#0a0a0a;display:flex;align-items:center;justify-content:center;padding:24px}
  #admGate .box{width:100%;max-width:380px;background:#fbfaf8;border-radius:18px;padding:36px 32px}
  #admGate .logo{display:flex;align-items:center;gap:9px;font-size:20px;font-weight:800;letter-spacing:-.03em;margin-bottom:6px}
  #admGate .logo em{font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-weight:600}
  #admGate .sub{font-size:13.5px;color:#726c60;margin-bottom:24px;line-height:1.5}
  #admGate label{display:block;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#524d44;margin-bottom:7px}
  #admGate input{width:100%;padding:13px 15px;border:1px solid #e5e5e5;border-radius:10px;font:inherit;font-size:14.5px;margin-bottom:16px;outline:none}
  #admGate input:focus{border-color:#6f5b49}
  #admGate button{width:100%;padding:14px;border:none;border-radius:999px;background:#6f5b49;color:#fbfaf8;font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}
  #admGate button:disabled{opacity:.6;cursor:default}
  #admGate .err{font-size:13px;color:#6f5b49;margin-bottom:14px;display:none}
  #admGate .hint{font-size:12px;color:#a09a8c;margin-top:16px;line-height:1.5;text-align:center}`;

  function gate() {
    if (document.getElementById('admGate')) return;
    const st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);

    const el = document.createElement('div');
    el.id = 'admGate';
    el.innerHTML = `
      <div class="box">
        <div class="logo">Ракурс · <em>админ</em></div>
        <div class="sub">Панель управления магазином. Введите данные, выданные при установке.</div>
        <div class="err" id="admErr"></div>
        <form id="admForm">
          <label for="admEmail">Почта</label>
          <input type="email" id="admEmail" autocomplete="username" required>
          <label for="admPass">Пароль</label>
          <input type="password" id="admPass" autocomplete="current-password" required>
          <button type="submit" id="admBtn">Войти</button>
        </form>
        <div class="hint">Забыли пароль? Его можно сменить в файле <code>api/config.php</code> на сервере.</div>
      </div>`;
    document.body.appendChild(el);

    const form = document.getElementById('admForm');
    const err = document.getElementById('admErr');
    const btn = document.getElementById('admBtn');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      err.style.display = 'none';
      btn.disabled = true; btn.textContent = 'Проверяем…';
      try {
        await LepApi.login(document.getElementById('admEmail').value.trim(), document.getElementById('admPass').value);
        await LepApi.sync();
        el.remove();
        if (typeof renderAll === 'function') renderAll();
      } catch (ex) {
        err.textContent = ex.message || 'Не удалось войти';
        err.style.display = 'block';
        btn.disabled = false; btn.textContent = 'Войти';
      }
    });
    document.getElementById('admEmail').focus();
  }

  function check(detail) {
    // Сервера нет — работаем локально, без пароля
    if (!detail || !detail.online) return;
    if (detail.admin) return;
    gate();
  }

  window.addEventListener('lep-api-ready', e => check(e.detail), { once: true });

  // Кнопка «Выйти» в панели
  window.adminLogout = async function () {
    try { if (window.LepApi && LepApi.online) await LepApi.logout(); } catch (e) {}
    location.reload();
  };
})();
