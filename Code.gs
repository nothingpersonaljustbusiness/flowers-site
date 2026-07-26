/* ════════════════════════════════════════════════════════════════
   ЛЕПЕСТОРИЯ — БЭКЕНД ЗАЯВОК (Google Apps Script)
   Принимает заявки с сайта → пишет строку в Google Таблицу
   + шлёт сообщение в Telegram-бот.

   Деплой: см. backend/SETUP.md
   ════════════════════════════════════════════════════════════════ */

// ─── НАСТРОЙКИ ──────────────────────────────────────────────────
// 1. Токен бота от @BotFather  (вид: 1234567890:AAH...xyz)
var TELEGRAM_TOKEN = '7680380067:AAHlHkm9VYhwyQ5UKji5MGSw7orEWDRQ52s';

// 2. Куда слать. Можно несколько ID через запятую: '111,222'
//    Личный чат — ваш id (узнать у @userinfobot).
//    Группа — id вида -1001234567890.
var TELEGRAM_CHAT_IDS = '-1004301648386';

// 3. (необязательно) Свой секрет — защита от чужих POST. Если зададите,
//    тот же текст пропишите в lep-config.js → BACKEND_SECRET.
var SHARED_SECRET = '';
// ────────────────────────────────────────────────────────────────


// Точка входа: сайт шлёт сюда POST
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');

    if (SHARED_SECRET && data.secret !== SHARED_SECRET) {
      return json_({ ok: false, error: 'forbidden' });
    }

    saveToSheet_(data);
    sendToTelegram_(data);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// Проверка, что веб-приложение живо (открыть ссылку в браузере)
function doGet() {
  return json_({ ok: true, service: 'lepestoria-forms' });
}


// ─── GOOGLE ТАБЛИЦА ─────────────────────────────────────────────
function saveToSheet_(d) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName('Заявки');
  if (!sh) {
    sh = ss.insertSheet('Заявки');
    sh.appendRow(['Дата', 'Тип', 'Имя / компания', 'Контакт', 'Телефон', 'Email', 'Сообщение', 'Источник']);
    sh.getRange('A1:H1').setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  sh.appendRow([
    new Date(),
    d.type || 'Заявка',
    d.name || '',
    d.contact || '',
    d.phone || '',
    d.email || '',
    d.message || '',
    d.source || ''
  ]);
}


// ─── TELEGRAM ───────────────────────────────────────────────────
function sendToTelegram_(d) {
  if (!TELEGRAM_TOKEN || TELEGRAM_TOKEN.indexOf('ВСТАВЬТЕ') === 0) return;

  var lines = [
    '🌸 <b>Новая заявка — ' + esc_(d.type || 'Заявка') + '</b>',
    '',
  ];
  if (d.name)    lines.push('<b>Имя/компания:</b> ' + esc_(d.name));
  if (d.contact && d.contact !== d.name) lines.push('<b>Контакт:</b> ' + esc_(d.contact));
  if (d.phone)   lines.push('<b>Телефон:</b> ' + esc_(d.phone));
  if (d.email)   lines.push('<b>Email:</b> ' + esc_(d.email));
  if (d.message) lines.push('<b>Детали:</b> ' + esc_(d.message));
  if (d.source)  lines.push('');
  if (d.source)  lines.push('<i>Источник: ' + esc_(d.source) + '</i>');

  var text = lines.join('\n');
  var url = 'https://api.telegram.org/bot' + TELEGRAM_TOKEN + '/sendMessage';

  TELEGRAM_CHAT_IDS.split(',').forEach(function (id) {
    id = id.trim();
    if (!id) return;
    UrlFetchApp.fetch(url, {
      method: 'post',
      muteHttpExceptions: true,
      payload: { chat_id: id, text: text, parse_mode: 'HTML', disable_web_page_preview: 'true' }
    });
  });
}


// ─── УТИЛИТЫ ────────────────────────────────────────────────────
function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
