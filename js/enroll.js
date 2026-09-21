/* ════════════════════════════════════════════════════════════════
   РАКУРС · Запись на занятия / заявки (enroll.js)
   Единое модальное окно для:
     • записи на мастер-класс / пакет  → mode:'enroll'  (создаёт ЛК)
     • заявки (подарочный сертификат…) → mode:'request' (просто заявка)
   Подключение: <script src="enroll.js" defer></script> (после store.js).
   Использование:
     LepEnroll.enroll({ title, subtitle, context, appType, price })
     LepEnroll.request({ title, subtitle, context, appType })
═══════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  const CSS = `
  .le-bg{position:fixed;inset:0;z-index:300;background:rgba(30,0,0,.55);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px);display:none;align-items:center;justify-content:center;padding:24px;}
  .le-bg.show{display:flex;animation:leFade .25s ease;}
  @keyframes leFade{from{opacity:0}to{opacity:1}}
  .le-modal{background:#fbfaf8;width:100%;max-width:520px;max-height:92vh;overflow-y:auto;position:relative;border-radius:4px;animation:leUp .32s cubic-bezier(.4,0,.2,1);}
  @keyframes leUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
  .le-top{background:#26241d;color:#fbfaf8;padding:34px 36px 30px;position:relative;overflow:hidden;}
  .le-top-word{position:absolute;right:-14px;bottom:-66px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:190px;line-height:.8;color:rgba(255,255,255,.05);pointer-events:none;}
  .le-kicker{position:relative;z-index:2;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#6f5b49;font-weight:600;display:flex;align-items:center;gap:12px;margin-bottom:16px;}
  .le-kicker::before{content:'';width:24px;height:1px;background:#6f5b49;}
  .le-title{position:relative;z-index:2;font-family:'Manrope',sans-serif;font-weight:700;font-size:28px;letter-spacing:-.025em;line-height:1.05;}
  .le-title em{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;color:#6f5b49;}
  .le-sub{position:relative;z-index:2;margin-top:12px;font-size:14.5px;font-weight:300;color:rgba(255,255,255,.7);line-height:1.6;}
  .le-close{position:absolute;top:16px;right:16px;z-index:3;width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.1);display:flex;align-items:center;justify-content:center;color:#fbfaf8;transition:all .2s;}
  .le-close:hover{background:#6f5b49;}
  .le-close svg{width:18px;height:18px;}
  .le-body{padding:28px 36px 34px;}
  .le-ctx{display:flex;gap:14px;align-items:center;padding:14px 16px;background:#e0dbd0;border-radius:10px;margin-bottom:24px;}
  .le-ctx-ic{width:40px;height:40px;border-radius:8px;background:#6f5b49;color:#fbfaf8;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
  .le-ctx-ic svg{width:20px;height:20px;}
  .le-ctx-l{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#6f5b49;font-weight:600;}
  .le-ctx-v{font-size:15px;font-weight:600;color:#26241d;letter-spacing:-.01em;line-height:1.3;margin-top:2px;}
  .le-field{margin-bottom:16px;}
  .le-field label{display:block;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#726c60;margin-bottom:8px;}
  .le-field input,.le-field textarea{width:100%;border:1px solid #e2dfd6;border-radius:10px;padding:14px 16px;font-family:inherit;font-size:15px;color:#26241d;transition:border-color .2s,box-shadow .2s;background:#f6f5f1;}
  .le-field input:focus,.le-field textarea:focus{outline:none;border-color:#6f5b49;background:#fbfaf8;box-shadow:0 0 0 3px rgba(80,8,5,.1);}
  .le-field textarea{resize:vertical;min-height:78px;}
  .le-row{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
  .le-submit{width:100%;background:#6f5b49;color:#fbfaf8;font-weight:700;font-size:14px;letter-spacing:.02em;padding:16px;border-radius:999px;transition:background .2s;margin-top:6px;}
  .le-submit:hover{background:#26241d;}
  .le-consent{font-size:12px;color:#a09a8c;line-height:1.5;margin-top:14px;text-align:center;}
  .le-consent a{color:#726c60;text-decoration:underline;text-underline-offset:2px;}
  /* SUCCESS */
  .le-ok{padding:44px 36px 38px;text-align:center;display:none;}
  .le-ok.show{display:block;animation:leFade .3s ease;}
  .le-ok-ic{width:72px;height:72px;border-radius:50%;background:#e0dbd0;color:#6f5b49;display:flex;align-items:center;justify-content:center;margin:0 auto 22px;}
  .le-ok-ic svg{width:34px;height:34px;}
  .le-ok h3{font-family:'Manrope',sans-serif;font-weight:700;font-size:26px;letter-spacing:-.02em;margin-bottom:10px;}
  .le-ok h3 em{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;color:#6f5b49;}
  .le-ok p{font-size:15px;color:#726c60;line-height:1.65;max-width:380px;margin:0 auto;}
  .le-ok-card{margin:24px auto 0;max-width:400px;background:#f6f5f1;border:1px solid #e2dfd6;border-radius:12px;padding:18px 20px;display:flex;align-items:center;gap:14px;text-align:left;}
  .le-ok-card .av{width:44px;height:44px;border-radius:50%;background:linear-gradient(135deg,#e0dbd0,#6f5b49);color:#fbfaf8;font-weight:700;font-size:15px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
  .le-ok-card .nm{font-size:15px;font-weight:600;color:#26241d;}
  .le-ok-card .em{font-size:13px;color:#726c60;margin-top:1px;}
  .le-ok-actions{margin-top:26px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}
  .le-btn-dark{background:#26241d;color:#fbfaf8;font-weight:600;font-size:14px;padding:14px 26px;border-radius:999px;transition:background .2s;display:inline-flex;align-items:center;gap:8px;}
  .le-btn-dark:hover{background:#6f5b49;}
  .le-btn-out{border:1px solid #e2dfd6;color:#26241d;font-weight:600;font-size:14px;padding:14px 26px;border-radius:999px;transition:border-color .2s;}
  .le-btn-out:hover{border-color:#26241d;}
  @media(max-width:520px){.le-top{padding:28px 24px 26px}.le-body{padding:24px 24px 28px}.le-row{grid-template-columns:1fr}.le-ok{padding:36px 24px}}
  `;

  const ICON_CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
  const ICON_GIFT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="8" width="18" height="4"/><path d="M12 8v13M5 12v9h14v-9M12 8C12 8 11 3 8 3 6 3 6 6 8 6c2 0 4 2 4 2zM12 8s1-5 4-5c2 0 2 3 0 3-2 0-4 2-4 2z"/></svg>';

  function injectCSS() {
    if (document.getElementById('le-css')) return;
    const s = document.createElement('style');
    s.id = 'le-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  let bg = null, formWrap = null, okWrap = null, cur = null;

  function build() {
    if (bg) return;
    injectCSS();
    bg = document.createElement('div');
    bg.className = 'le-bg';
    bg.id = 'lepEnrollBg';
    bg.innerHTML = `
      <div class="le-modal" role="dialog" aria-modal="true">
        <div class="le-top">
          <div class="le-top-word">цветы</div>
          <button class="le-close" type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
          <div class="le-kicker" id="leKicker">Запись</div>
          <div class="le-title" id="leTitle"></div>
          <div class="le-sub" id="leSub"></div>
        </div>
        <div class="le-body" id="leForm">
          <div class="le-ctx" id="leCtx" style="display:none">
            <div class="le-ctx-ic" id="leCtxIc">${ICON_CAL}</div>
            <div><div class="le-ctx-l" id="leCtxL">Занятие</div><div class="le-ctx-v" id="leCtxV"></div></div>
          </div>
          <form id="leFormEl" autocomplete="on" novalidate>
            <div class="le-field">
              <label for="leName">Имя</label>
              <input id="leName" name="name" type="text" placeholder="Как к вам обращаться" required>
            </div>
            <div class="le-row">
              <div class="le-field">
                <label for="lePhone">Телефон</label>
                <input id="lePhone" name="phone" type="tel" placeholder="+7 ___ ___-__-__" required>
              </div>
              <div class="le-field">
                <label for="leEmail">E-mail</label>
                <input id="leEmail" name="email" type="email" placeholder="you@mail.ru" required>
              </div>
            </div>
            <div class="le-field" id="leCommentField">
              <label for="leComment">Комментарий <span style="color:#a09a8c;text-transform:none;letter-spacing:0;font-weight:400">— необязательно</span></label>
              <textarea id="leComment" name="comment" placeholder="Вопрос или пожелание"></textarea>
            </div>
            <button class="le-submit" type="submit" id="leSubmit">Отправить заявку →</button>
            <div class="le-consent">Нажимая кнопку, вы соглашаетесь с <a href="privacy.html" target="_blank">обработкой персональных данных</a></div>
          </form>
        </div>
        <div class="le-ok" id="leOk"></div>
      </div>`;
    document.body.appendChild(bg);
    formWrap = bg.querySelector('#leForm');
    okWrap = bg.querySelector('#leOk');

    bg.querySelector('.le-close').addEventListener('click', close);
    bg.addEventListener('click', e => { if (e.target === bg) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && bg.classList.contains('show')) close(); });
    bg.querySelector('#leFormEl').addEventListener('submit', onSubmit);
  }

  function initials(name) {
    return (name || '').trim().split(/\s+/).map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'Л';
  }

  function open(opts) {
    build();
    cur = Object.assign({ mode: 'request', appType: 'Заявка', title: 'Оставить заявку', subtitle: '', kicker: 'Заявка' }, opts || {});
    okWrap.classList.remove('show');
    okWrap.innerHTML = '';
    formWrap.style.display = '';
    bg.querySelector('#leFormEl').reset();

    bg.querySelector('#leKicker').textContent = cur.kicker || (cur.mode === 'enroll' ? 'Запись' : 'Заявка');
    bg.querySelector('#leTitle').innerHTML = cur.title;
    const subEl = bg.querySelector('#leSub');
    subEl.innerHTML = cur.subtitle || '';
    subEl.style.display = cur.subtitle ? '' : 'none';

    const ctx = bg.querySelector('#leCtx');
    if (cur.context) {
      ctx.style.display = '';
      bg.querySelector('#leCtxL').textContent = cur.contextLabel || (cur.mode === 'enroll' ? 'Занятие' : 'Подарок');
      bg.querySelector('#leCtxV').textContent = cur.context;
      bg.querySelector('#leCtxIc').innerHTML = cur.mode === 'enroll' ? ICON_CAL : ICON_GIFT;
    } else {
      ctx.style.display = 'none';
    }

    bg.querySelector('#leSubmit').textContent = cur.mode === 'enroll' ? 'Записаться →' : 'Отправить заявку →';

    // Префилл из существующего ЛК, если есть
    try {
      const a = JSON.parse(localStorage.getItem('lep_account_v1'));
      if (a && a.user) {
        if (a.user.name) bg.querySelector('#leName').value = a.user.name;
        if (a.user.phone) bg.querySelector('#lePhone').value = a.user.phone;
        if (a.user.email) bg.querySelector('#leEmail').value = a.user.email;
      }
    } catch (e) {}

    bg.classList.add('show');
    document.body.style.overflow = 'hidden';
    setTimeout(() => bg.querySelector('#leName').focus(), 60);
  }

  function close() {
    if (!bg) return;
    bg.classList.remove('show');
    document.body.style.overflow = '';
  }

  function onSubmit(e) {
    e.preventDefault();
    const name = bg.querySelector('#leName').value.trim();
    const phone = bg.querySelector('#lePhone').value.trim();
    const email = bg.querySelector('#leEmail').value.trim();
    const comment = bg.querySelector('#leComment').value.trim();
    if (!name || !phone || !email) return;

    // Заявка в админ-входящие
    try {
      if (global.LepStore && LepStore.submitApplication) {
        LepStore.submitApplication({
          type: cur.appType || (cur.mode === 'enroll' ? 'Запись на занятие' : 'Заявка'),
          name, phone, email,
          contact: phone,
          message: (cur.context ? cur.context + (comment ? ' · ' + comment : '') : comment),
        });
      }
    } catch (err) {}

    // Создание / обновление личного кабинета
    if (cur.mode === 'enroll') createAccount({ name, phone, email });

    showSuccess({ name, email });
  }

  function createAccount(user) {
    try {
      const KEY = 'lep_account_v1';
      let a = {};
      try { a = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { a = {}; }
      a.authed = true;
      a.user = Object.assign({}, a.user, { name: user.name, email: user.email, phone: user.phone });
      a.enrollments = Array.isArray(a.enrollments) ? a.enrollments : [];
      if (cur.context) {
        a.enrollments.unshift({ title: cur.context, type: cur.appType || 'Занятие', date: new Date().toISOString().slice(0, 10) });
      }
      localStorage.setItem(KEY, JSON.stringify(a));
    } catch (e) {}
  }

  function showSuccess(user) {
    formWrap.style.display = 'none';
    const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg>';
    if (cur.mode === 'enroll') {
      okWrap.innerHTML = `
        <div class="le-ok-ic">${check}</div>
        <h3>Вы <em>записаны</em>!</h3>
        <p>Мы свяжемся с вами в течение 15 минут, чтобы подтвердить запись и ответить на вопросы.</p>
        <div class="le-ok-card">
          <div class="av">${initials(user.name)}</div>
          <div>
            <div class="nm">Личный кабинет создан</div>
            <div class="em">${user.email}</div>
          </div>
        </div>
        <div class="le-ok-actions">
          <a class="le-btn-dark" href="account.html">Перейти в кабинет →</a>
          <button class="le-btn-out" type="button" id="leDone">Готово</button>
        </div>`;
    } else {
      okWrap.innerHTML = `
        <div class="le-ok-ic">${check}</div>
        <h3>Заявка <em>принята</em></h3>
        <p>Спасибо! Мы свяжемся с вами в ближайшее время и расскажем, как оформить подарочный сертификат.</p>
        <div class="le-ok-actions">
          <button class="le-btn-dark" type="button" id="leDone">Хорошо</button>
        </div>`;
    }
    okWrap.classList.add('show');
    const done = okWrap.querySelector('#leDone');
    if (done) done.addEventListener('click', close);
  }

  global.LepEnroll = {
    open,
    close,
    enroll(opts) { open(Object.assign({ mode: 'enroll', appType: 'Запись на занятие', kicker: 'Запись' }, opts)); },
    request(opts) { open(Object.assign({ mode: 'request', appType: 'Заявка', kicker: 'Заявка' }, opts)); },
  };
})(window);
