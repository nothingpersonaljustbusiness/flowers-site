<?php
/* ═══════════════════════════════════════════════════════════════════
   РАКУРС · API. Единая точка входа: index.php?a=действие

   Почему один файл: на обычном PHP-хостинге это проще всего развернуть —
   один каталог, без composer, без сборки, без прав на консоль.

   Главное правило безопасности: суммы заказа НИКОГДА не берутся из браузера.
   Клиент присылает только id товаров и количество, всё остальное сервер
   пересчитывает по своей базе (см. action order.create).
   ═══════════════════════════════════════════════════════════════════ */

declare(strict_types=1);
mb_internal_encoding('UTF-8');
date_default_timezone_set('Europe/Moscow');

ini_set('display_errors', '0');
error_reporting(E_ALL);

session_name('rakurs_admin');
session_start();

require __DIR__ . '/index-lib.php';

/* ─── Вход ───────────────────────────────────────────────────────── */
function isAdmin(): bool { return !empty($_SESSION['rakurs_admin']); }
function needAdmin(): void { if (!isAdmin()) fail('Нужен вход в админ-панель.', 401); }

/* ─── Входные данные ─────────────────────────────────────────────── */
function input(): array {
  static $in = null;
  if ($in !== null) return $in;
  $raw = file_get_contents('php://input');
  $in = [];
  if ($raw !== '' && $raw !== false) {
    $j = json_decode($raw, true);
    if (is_array($j)) $in = $j;
  }
  if (!$in && $_POST) $in = $_POST;
  return $in;
}
function inp(string $k, $def = null) { $in = input(); return array_key_exists($k, $in) ? $in[$k] : $def; }
function s($v): string { return trim((string)($v ?? '')); }
function i($v): int { return (int)round((float)$v); }
function jenc($v): string { return json_encode($v ?? [], JSON_UNESCAPED_UNICODE); }
function jdec($v) { $d = json_decode((string)$v, true); return is_array($d) ? $d : []; }
function digitsOnly($v): string { return preg_replace('/\D+/', '', (string)$v) ?? ''; }

/* ─── Преобразование строк базы в формат, который ждёт сайт ──────── */
/* Именованные колонки — для выборок и фильтров в SQL.
   Всё остальное лежит в extra и подмешивается сюда, чтобы карточка товара
   на сайте получила ровно тот же объект, что и сохраняла. */
const PRODUCT_OWN = ['id','name','cat','price','oldPrice','badge','badgeClass','size','height',
  'stems','life','desc','care','inStock','published','photos','composition','specs','tags',
  'qty','trackQty','sku','available','stock'];

function outProduct(array $r): array {
  $p = jdec($r['extra'] ?? '');
  $p += [
    'id' => $r['id'], 'name' => $r['name'], 'cat' => $r['cat'],
    'price' => (int)$r['price'], 'badge' => $r['badge'], 'badgeClass' => $r['badge_class'],
    'size' => $r['size'], 'height' => $r['height'], 'stems' => $r['stems'], 'life' => $r['life'],
    'desc' => (string)$r['descr'], 'care' => (string)$r['care'],
    'inStock' => (bool)$r['in_stock'], 'published' => (bool)$r['published'],
    'qty' => (int)($r['qty'] ?? 0), 'trackQty' => (bool)($r['track_qty'] ?? 0),
    'sku' => (string)($r['sku'] ?? ''),
    'photos' => jdec($r['photos']), 'composition' => jdec($r['composition']),
    'specs' => jdec($r['specs']), 'tags' => jdec($r['tags']),
  ];
  $p['id'] = $r['id']; $p['name'] = $r['name']; $p['cat'] = $r['cat'];
  $p['price'] = (int)$r['price'];
  $p['inStock'] = (bool)$r['in_stock']; $p['published'] = (bool)$r['published'];
  $p['qty'] = (int)($r['qty'] ?? 0); $p['trackQty'] = (bool)($r['track_qty'] ?? 0);
  $p['sku'] = (string)($r['sku'] ?? '');
  /* Свободный остаток с учётом резервов — именно он ограничивает количество в корзине.
     Сайт и админка исторически читают поле stock — отдаём в нём же доступное
     количество, чтобы у каталога, карточки и склада была одна цифра. */
  if ($p['trackQty']) {
    $p['available'] = freeQty($r);
    $p['stock'] = $p['available'];
    $p['inStock'] = $p['available'] > 0;
  } else {
    $p['stock'] = isset($p['stock']) ? (int)$p['stock'] : ((bool)$r['in_stock'] ? 1 : 0);
  }
  $p['photos'] = jdec($r['photos']);
  if ($r['old_price'] !== null && $r['old_price'] !== '') $p['oldPrice'] = (int)$r['old_price'];
  return $p;
}
/* Отделяем «прочие» поля товара для колонки extra. */
function productExtra(array $p): array {
  $e = [];
  foreach ($p as $k => $v) if (!in_array($k, PRODUCT_OWN, true)) $e[$k] = $v;
  return $e;
}
function outOrder(array $r): array {
  return [
    'id' => $r['id'], 'customer' => $r['customer'], 'phone' => $r['phone'], 'email' => $r['email'],
    'address' => (string)$r['address'], 'comment' => (string)$r['comment'],
    'channel' => $r['channel'], 'pay' => $r['pay'], 'promo' => $r['promo'],
    'goods' => (int)$r['goods'], 'discount' => (int)$r['discount'],
    'delivery' => (int)$r['delivery'], 'total' => (int)$r['total'],
    'status' => $r['status'], 'payStatus' => $r['pay_status'],
    'items' => jdec($r['items']),
    'date' => ruDate($r['created_at']), 'ts' => strtotime($r['created_at']) * 1000,
  ];
}
function outPromo(array $r): array {
  return [
    'id' => $r['id'], 'badge' => $r['badge'], 'kicker' => $r['kicker'], 'title' => $r['title'],
    'desc' => (string)$r['descr'], 'code' => $r['code'], 'discount' => (int)$r['discount'],
    'until' => $r['until'], 'theme' => $r['theme'], 'href' => $r['href'],
    'status' => $r['status'], 'banner' => (bool)$r['banner'],
  ];
}
function outMc(array $r): array {
  return [
    'id' => $r['id'], 'date' => $r['date'], 'time' => $r['time'], 'title' => $r['title'],
    'level' => $r['level'], 'price' => (int)$r['price'], 'seats' => (int)$r['seats'],
    'taken' => (int)$r['taken'], 'duration' => $r['duration'], 'master' => $r['master'],
    'desc' => (string)$r['descr'], 'status' => $r['status'],
  ];
}
function outReview(array $r): array {
  return [
    'id' => $r['id'], 'productId' => $r['product_id'], 'productName' => $r['product_name'],
    'author' => $r['author'], 'rating' => (int)$r['rating'], 'text' => (string)$r['text'],
    'status' => $r['status'], 'date' => ruDate($r['created_at']), 'ts' => strtotime($r['created_at']) * 1000,
  ];
}
function outApp(array $r): array {
  return [
    'id' => $r['id'], 'type' => $r['type'], 'name' => $r['name'], 'contact' => $r['contact'],
    'phone' => $r['phone'], 'message' => (string)$r['message'], 'status' => $r['status'],
    'date' => ruDate($r['created_at']), 'ts' => strtotime($r['created_at']) * 1000,
  ];
}
function ruDate(?string $dt): string {
  if (!$dt) return '';
  $m = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  $t = strtotime($dt);
  return (int)date('j', $t) . ' ' . $m[(int)date('n', $t) - 1] . ' ' . date('Y', $t);
}

/* ─── Настройки сайта ────────────────────────────────────────────── */
function allSettings(): array {
  $out = [];
  foreach (rows('SELECT k, v FROM settings') as $r) {
    $d = json_decode($r['v'], true);
    $out[$r['k']] = $d === null ? $r['v'] : $d;
  }
  return $out;
}
function setting(string $k, $def = null) { $all = allSettings(); return $all[$k] ?? $def; }
function saveSettings(array $kv): void {
  foreach ($kv as $k => $v) {
    q('INSERT INTO settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)',
      [substr((string)$k, 0, 64), jenc($v)]);
  }
}

/* ─── Уведомления ───────────────────────────────────────────────── */
function notifyOrder(array $o): void {
  global $CFG;
  $n = $CFG['notify'] ?? [];
  $lines = ["Новый заказ № {$o['id']}", ''];
  foreach ($o['items'] as $it) {
    $lines[] = '· ' . ($it['name'] ?? 'Товар') . ' ×' . ($it['qty'] ?? 1) . ' — ' . number_format((float)($it['price'] ?? 0), 0, ',', ' ') . ' ₽';
  }
  $lines[] = '';
  $lines[] = 'Итого: ' . number_format((float)$o['total'], 0, ',', ' ') . ' ₽';
  if ($o['discount']) $lines[] = 'Скидка: −' . number_format((float)$o['discount'], 0, ',', ' ') . ' ₽' . ($o['promo'] ? " ({$o['promo']})" : '');
  if ($o['delivery']) $lines[] = 'Доставка: ' . number_format((float)$o['delivery'], 0, ',', ' ') . ' ₽';
  $lines[] = 'Оплата: ' . $o['pay'];
  $lines[] = '';
  $lines[] = 'Покупатель: ' . $o['customer'] . ', ' . $o['phone'];
  $lines[] = 'Адрес: ' . $o['address'];
  if ($o['comment']) $lines[] = 'Комментарий: ' . $o['comment'];
  $body = implode("\n", $lines);

  if (!empty($n['email'])) {
    $from = $n['from'] ?? ('robot@' . ($_SERVER['HTTP_HOST'] ?? 'localhost'));
    @mail($n['email'], "Заказ № {$o['id']} — {$o['total']} ₽", $body,
      "From: Ракурс <{$from}>\r\nContent-Type: text/plain; charset=utf-8\r\n");
  }
  if (!empty($n['tg_token']) && !empty($n['tg_chat'])) {
    $url = "https://api.telegram.org/bot{$n['tg_token']}/sendMessage";
    $post = http_build_query(['chat_id' => $n['tg_chat'], 'text' => $body, 'disable_web_page_preview' => 1]);
    $ctx = stream_context_create(['http' => [
      'method' => 'POST', 'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
      'content' => $post, 'timeout' => 6, 'ignore_errors' => true,
    ]]);
    @file_get_contents($url, false, $ctx);
  }
}

/* ═══════════════════════════════════════════════════════════════════
   МАРШРУТИЗАЦИЯ
   ═══════════════════════════════════════════════════════════════════ */
$a = s($_GET['a'] ?? inp('a', ''));

if ($a !== 'install' && $a !== 'hash') { ensureSchema(); releaseExpired(); }

switch ($a) {

/* ─── Утилита: хеш пароля для config.php ───────────────────────── */
case 'hash': {
  if (empty($CFG['allow_hash_tool'])) fail('Инструмент отключён. Включите allow_hash_tool в config.php.', 403);
  $p = s($_GET['p'] ?? '');
  if (mb_strlen($p) < 6) fail('Передайте пароль не короче 6 символов: index.php?a=hash&p=ВашПароль');
  jsonOut(['ok' => true, 'pass_hash' => password_hash($p, PASSWORD_DEFAULT),
    'note' => 'Скопируйте значение pass_hash в config.php → admin.pass_hash, затем поставьте allow_hash_tool => false']);
}

/* ─── Установка: создать таблицы и залить стартовые данные ─────── */
case 'install': {
  $sqlFile = __DIR__ . '/schema.sql';
  if (!is_file($sqlFile)) fail('Не найден schema.sql рядом с index.php', 500);
  $sql = file_get_contents($sqlFile);
  foreach (array_filter(array_map('trim', explode(';', $sql))) as $stmt) {
    if ($stmt === '' || str_starts_with($stmt, '--')) continue;
    try { db()->exec($stmt); } catch (Throwable $e) { /* повторный запуск — не страшно */ }
  }
  $has = (int)(row('SELECT COUNT(*) c FROM products')['c'] ?? 0);
  $seeded = 0;

  // Первичное наполнение: сайт присылает свои демо-данные один раз,
  // чтобы каталог не был пустым и админка сразу работала.
  $seed = inp('seed');
  if (!$has && is_array($seed)) {
    if (!empty($seed['categories'])) {
      $n = 0;
      foreach ($seed['categories'] as $c) {
        q('INSERT IGNORE INTO categories (value, pill, sort) VALUES (?, ?, ?)',
          [s($c['value'] ?? ''), s($c['pill'] ?? ($c['value'] ?? '')), $n++]);
      }
    }
    if (!empty($seed['products'])) {
      $n = 0;
      foreach ($seed['products'] as $p) {
        q('INSERT IGNORE INTO products
            (id, name, cat, price, old_price, badge, badge_class, size, height, stems, life,
             descr, care, in_stock, published, sort, photos, composition, specs, tags, extra)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [
          s($p['id'] ?? ('p' . $n)), s($p['name'] ?? ''), s($p['cat'] ?? ''),
          i($p['price'] ?? 0), isset($p['oldPrice']) ? i($p['oldPrice']) : null,
          s($p['badge'] ?? ''), s($p['badgeClass'] ?? ''), s($p['size'] ?? ''),
          s($p['height'] ?? ''), s($p['stems'] ?? ''), s($p['life'] ?? ''),
          s($p['desc'] ?? ''), s($p['care'] ?? ''),
          !empty($p['inStock']) ? 1 : 0, ($p['published'] ?? true) ? 1 : 0, $n++,
          jenc($p['photos'] ?? []), jenc($p['composition'] ?? []), jenc($p['specs'] ?? []), jenc($p['tags'] ?? []),
          jenc(productExtra($p)),
        ]);
        $seeded++;
      }
    }
    if (!empty($seed['promos'])) {
      foreach ($seed['promos'] as $p) {
        q('INSERT IGNORE INTO promos (id, badge, kicker, title, descr, code, discount, until, theme, href, status, banner)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [
          s($p['id'] ?? uniqid('pr')), s($p['badge'] ?? ''), s($p['kicker'] ?? ''), s($p['title'] ?? ''),
          s($p['desc'] ?? ''), strtoupper(s($p['code'] ?? '')), i($p['discount'] ?? 0), s($p['until'] ?? ''),
          s($p['theme'] ?? 'pink'), s($p['href'] ?? 'catalog.html'), s($p['status'] ?? 'active'),
          !empty($p['banner']) ? 1 : 0,
        ]);
      }
    }
    if (!empty($seed['masterclasses'])) {
      foreach ($seed['masterclasses'] as $m) {
        q('INSERT IGNORE INTO masterclasses (id, date, time, title, level, price, seats, taken, duration, master, descr, status)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [
          s($m['id'] ?? uniqid('mc')), s($m['date'] ?? date('Y-m-d')), s($m['time'] ?? ''),
          s($m['title'] ?? ''), s($m['level'] ?? ''), i($m['price'] ?? 0), i($m['seats'] ?? 0),
          i($m['taken'] ?? 0), s($m['duration'] ?? ''), s($m['master'] ?? ''),
          s($m['desc'] ?? ''), s($m['status'] ?? 'open'),
        ]);
      }
    }
    if (!empty($seed['settings']) && is_array($seed['settings'])) saveSettings($seed['settings']);
  }

  jsonOut(['ok' => true, 'installed' => true, 'products_before' => $has, 'seeded' => $seeded,
    'note' => $has ? 'Таблицы на месте, данные уже были — ничего не перезаписано.' : 'База создана и наполнена.']);
}

/* ─── Вход / выход / кто я ─────────────────────────────────────── */
case 'login': {
  $email = mb_strtolower(s(inp('email')));
  $pass  = (string)inp('password', '');
  $adm   = $CFG['admin'];
  $delay = 400000; // мягкая защита от перебора
  usleep($delay);
  if ($email !== mb_strtolower((string)$adm['email']) || !password_verify($pass, (string)$adm['pass_hash'])) {
    fail('Неверная почта или пароль.', 401);
  }
  $_SESSION['rakurs_admin'] = $email;
  ok(['email' => $email]);
}
case 'logout': { unset($_SESSION['rakurs_admin']); session_destroy(); ok(); }
case 'me': { jsonOut(['ok' => true, 'admin' => isAdmin(), 'email' => $_SESSION['rakurs_admin'] ?? null]); }

/* ─── Всё публичное одним запросом ─────────────────────────────── */
case 'bootstrap': {
  $prods = array_map('outProduct', rows('SELECT * FROM products ORDER BY sort, created_at'));
  $cats  = array_map(fn($r) => ['value' => $r['value'], 'pill' => $r['pill']], rows('SELECT * FROM categories ORDER BY sort, id'));
  $promos = array_map('outPromo', rows('SELECT * FROM promos ORDER BY sort, id'));
  $mcs = array_map('outMc', rows('SELECT * FROM masterclasses ORDER BY date, time'));
  $revs = array_map('outReview', rows("SELECT * FROM reviews WHERE status = 'approved' ORDER BY created_at DESC"));
  $data = [
    'products' => $prods, 'categories' => $cats, 'promos' => $promos,
    'masterclasses' => $mcs, 'reviews' => $revs, 'settings' => allSettings(),
  ];
  if (isAdmin()) {
    $data['orders'] = array_map('outOrder', rows('SELECT * FROM orders ORDER BY created_at DESC LIMIT 500'));
    $data['applications'] = array_map('outApp', rows('SELECT * FROM applications ORDER BY created_at DESC LIMIT 500'));
    $data['allReviews'] = array_map('outReview', rows('SELECT * FROM reviews ORDER BY created_at DESC LIMIT 500'));
  }
  jsonOut(['ok' => true, 'admin' => isAdmin(), 'data' => $data]);
}

/* ─── Товары ───────────────────────────────────────────────────── */
case 'product.save': {
  needAdmin();
  $p = inp('product');
  if (!is_array($p) || s($p['name'] ?? '') === '') fail('Не передано название товара.');
  $id = s($p['id'] ?? '');
  /* Остаток и артикул приходят из МойСклада, а форма админки их может не прислать —
     тогда оставляем то, что уже в базе (иначе любая правка текста обнулила бы склад). */
  $old = $id !== '' ? row('SELECT qty, track_qty, sku FROM products WHERE id = ?', [$id]) : null;
  /* Админка и импорт из Excel присылают остаток в поле stock — это тот же qty. */
  if (!array_key_exists('qty', $p) && array_key_exists('stock', $p)) {
    $p['qty'] = $p['stock'];
    if (!array_key_exists('trackQty', $p)) $p['trackQty'] = true;
  }
  if ($id === '') $id = 'p' . substr((string)time(), -6) . random_int(10, 99);
  q('INSERT INTO products
      (id, name, cat, price, old_price, badge, badge_class, size, height, stems, life,
       descr, care, in_stock, published, photos, composition, specs, tags, extra, qty, track_qty, sku)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE
       name=VALUES(name), cat=VALUES(cat), price=VALUES(price), old_price=VALUES(old_price),
       badge=VALUES(badge), badge_class=VALUES(badge_class), size=VALUES(size), height=VALUES(height),
       stems=VALUES(stems), life=VALUES(life), descr=VALUES(descr), care=VALUES(care),
       in_stock=VALUES(in_stock), published=VALUES(published), photos=VALUES(photos),
       composition=VALUES(composition), specs=VALUES(specs), tags=VALUES(tags), extra=VALUES(extra),
       qty=VALUES(qty), track_qty=VALUES(track_qty), sku=VALUES(sku)', [
    $id, s($p['name']), s($p['cat'] ?? ''), i($p['price'] ?? 0),
    (isset($p['oldPrice']) && $p['oldPrice'] !== '' && $p['oldPrice'] !== null) ? i($p['oldPrice']) : null,
    s($p['badge'] ?? ''), s($p['badgeClass'] ?? ''), s($p['size'] ?? ''), s($p['height'] ?? ''),
    s($p['stems'] ?? ''), s($p['life'] ?? ''), s($p['desc'] ?? ''), s($p['care'] ?? ''),
    !empty($p['inStock']) ? 1 : 0, ($p['published'] ?? true) ? 1 : 0,
    jenc($p['photos'] ?? []), jenc($p['composition'] ?? []), jenc($p['specs'] ?? []), jenc($p['tags'] ?? []),
    jenc(productExtra($p)),
    max(0, i($p['qty'] ?? ($old['qty'] ?? 0))),
    array_key_exists('trackQty', $p) ? (!empty($p['trackQty']) ? 1 : 0) : (int)($old['track_qty'] ?? 0),
    array_key_exists('sku', $p) ? s($p['sku']) : (string)($old['sku'] ?? ''),
  ]);
  refreshStockFlag($id);
  ok(['id' => $id, 'product' => outProduct(row('SELECT * FROM products WHERE id = ?', [$id]))]);
}
/* Точечное изменение остатка — из админки или из внешней системы. */
case 'stock.set': {
  needAdmin();
  $id = s(inp('id'));
  if (!row('SELECT id FROM products WHERE id = ?', [$id])) fail('Товар не найден.', 404);
  $sets = []; $args = [];
  if (inp('qty') !== null)   { $sets[] = 'qty = ?';       $args[] = max(0, i(inp('qty'))); }
  if (inp('track') !== null) { $sets[] = 'track_qty = ?'; $args[] = inp('track') ? 1 : 0; }
  if (inp('sku') !== null)   { $sets[] = 'sku = ?';       $args[] = s(inp('sku')); }
  if ($sets) { $args[] = $id; q('UPDATE products SET ' . implode(', ', $sets) . ' WHERE id = ?', $args); }
  refreshStockFlag($id);
  ok(['product' => outProduct(row('SELECT * FROM products WHERE id = ?', [$id]))]);
}
/* Проверка доступности перед оформлением — корзина спрашивает её до оплаты. */
case 'stock.check': {
  $items = inp('items');
  if (!is_array($items)) fail('Нет списка товаров.');
  $out = []; $allOk = true;
  foreach ($items as $it) {
    $pid = s($it['id'] ?? $it['productId'] ?? '');
    $need = max(1, i($it['qty'] ?? 1));
    $p = $pid !== '' ? row('SELECT * FROM products WHERE id = ? AND published = 1', [$pid]) : null;
    if (!$p) { $out[] = ['id' => $pid, 'ok' => false, 'available' => 0, 'reason' => 'Товар больше не продаётся']; $allOk = false; continue; }
    $free = freeQty($p);
    $fits = $free === null ? (bool)(int)$p['in_stock'] : $free >= $need;
    if (!$fits) $allOk = false;
    $out[] = ['id' => $pid, 'name' => $p['name'], 'ok' => $fits,
              'available' => $free === null ? null : $free,
              'reason' => $fits ? '' : ($free ? 'Осталось ' . $free . ' шт.' : 'Нет в наличии')];
  }
  ok(['all' => $allOk, 'items' => $out]);
}
case 'product.delete': {
  needAdmin();
  $id = s(inp('id'));
  if ($id === '') fail('Не передан id товара.');
  q('DELETE FROM products WHERE id = ?', [$id]);
  ok();
}

/* ─── Категории (сохраняются списком целиком) ──────────────────── */
case 'categories.save': {
  needAdmin();
  $list = inp('categories');
  if (!is_array($list)) fail('Ожидается список категорий.');
  db()->beginTransaction();
  try {
    q('DELETE FROM categories');
    $n = 0;
    foreach ($list as $c) {
      $v = s($c['value'] ?? '');
      if ($v === '') continue;
      q('INSERT IGNORE INTO categories (value, pill, sort) VALUES (?, ?, ?)', [$v, s($c['pill'] ?? $v), $n++]);
    }
    db()->commit();
  } catch (Throwable $e) { db()->rollBack(); fail('Не удалось сохранить категории.', 500); }
  ok();
}
/* Переименование категории переносит её товары — иначе они «осиротеют». */
case 'category.rename': {
  needAdmin();
  $from = s(inp('from')); $to = s(inp('to'));
  if ($from === '' || $to === '') fail('Нужны старое и новое название.');
  q('UPDATE categories SET value = ?, pill = IF(pill = ?, ?, pill) WHERE value = ?', [$to, $from, $to, $from]);
  q('UPDATE products SET cat = ? WHERE cat = ?', [$to, $from]);
  ok(['moved' => (int)(row('SELECT COUNT(*) c FROM products WHERE cat = ?', [$to])['c'] ?? 0)]);
}

/* ─── Акции ────────────────────────────────────────────────────── */
case 'promo.save': {
  needAdmin();
  $p = inp('promo');
  if (!is_array($p)) fail('Не переданы данные акции.');
  $id = s($p['id'] ?? '') ?: ('pr' . substr((string)time(), -6));
  if (!empty($p['banner'])) q('UPDATE promos SET banner = 0 WHERE id <> ?', [$id]);
  q('INSERT INTO promos (id, badge, kicker, title, descr, code, discount, until, theme, href, status, banner)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE badge=VALUES(badge), kicker=VALUES(kicker), title=VALUES(title),
       descr=VALUES(descr), code=VALUES(code), discount=VALUES(discount), until=VALUES(until),
       theme=VALUES(theme), href=VALUES(href), status=VALUES(status), banner=VALUES(banner)', [
    $id, s($p['badge'] ?? ''), s($p['kicker'] ?? ''), s($p['title'] ?? ''), s($p['desc'] ?? ''),
    strtoupper(s($p['code'] ?? '')), i($p['discount'] ?? 0), s($p['until'] ?? ''),
    s($p['theme'] ?? 'pink'), s($p['href'] ?? 'catalog.html'), s($p['status'] ?? 'active'),
    !empty($p['banner']) ? 1 : 0,
  ]);
  ok(['id' => $id]);
}
case 'promo.delete': { needAdmin(); q('DELETE FROM promos WHERE id = ?', [s(inp('id'))]); ok(); }

/* ─── Мастер-классы ────────────────────────────────────────────── */
case 'mc.save': {
  needAdmin();
  $m = inp('mc');
  if (!is_array($m)) fail('Не переданы данные мастер-класса.');
  $id = s($m['id'] ?? '') ?: ('mc' . substr((string)time(), -6));
  q('INSERT INTO masterclasses (id, date, time, title, level, price, seats, taken, duration, master, descr, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE date=VALUES(date), time=VALUES(time), title=VALUES(title),
       level=VALUES(level), price=VALUES(price), seats=VALUES(seats), taken=VALUES(taken),
       duration=VALUES(duration), master=VALUES(master), descr=VALUES(descr), status=VALUES(status)', [
    $id, s($m['date'] ?? date('Y-m-d')), s($m['time'] ?? ''), s($m['title'] ?? ''), s($m['level'] ?? ''),
    i($m['price'] ?? 0), i($m['seats'] ?? 0), i($m['taken'] ?? 0), s($m['duration'] ?? ''),
    s($m['master'] ?? ''), s($m['desc'] ?? ''), s($m['status'] ?? 'open'),
  ]);
  ok(['id' => $id]);
}
case 'mc.delete': { needAdmin(); q('DELETE FROM masterclasses WHERE id = ?', [s(inp('id'))]); ok(); }

/* ─── Настройки сайта ──────────────────────────────────────────── */
case 'settings.save': {
  needAdmin();
  $st = inp('settings');
  if (!is_array($st)) fail('Ожидается объект настроек.');
  saveSettings($st);
  ok(['settings' => allSettings()]);
}

/* ═══ ЗАКАЗ ═══════════════════════════════════════════════════════
   Клиент присылает: items[{id, qty}], контакты, промокод, способ доставки.
   Цены, скидку и доставку считает СЕРВЕР по своей базе.               */
case 'order.create': {
  $items = inp('items');
  if (!is_array($items) || !count($items)) fail('Корзина пуста.');

  $phone = s(inp('phone'));
  if (strlen(digitsOnly($phone)) < 11) fail('Укажите телефон для связи.');
  $isPickup = (bool)inp('pickup', false);
  $address  = s(inp('address'));
  if (!$isPickup && $address === '') fail('Укажите адрес доставки.');

  // 1. Собираем состав по реальным ценам из базы
  $lines = []; $goods = 0; $need = [];
  foreach ($items as $it) {
    $pid = s($it['id'] ?? $it['productId'] ?? '');
    $qty = max(1, min(99, i($it['qty'] ?? 1)));
    $p = $pid !== '' ? row('SELECT * FROM products WHERE id = ? AND published = 1', [$pid]) : null;
    if (!$p) continue;
    if (!(int)$p['in_stock']) fail('Товара «' . $p['name'] . '» нет в наличии — уберите его из корзины.');
    $need[$p['id']] = ($need[$p['id']] ?? 0) + $qty;
    $price = (int)$p['price'];
    $photos = jdec($p['photos']);
    $lines[] = ['productId' => $p['id'], 'name' => $p['name'], 'qty' => $qty, 'price' => $price,
                'photo' => $photos[0] ?? '', 'letter' => mb_substr((string)$p['name'], 0, 1)];
    $goods += $price * $qty;
  }
  if (!count($lines)) fail('Ни один товар из корзины не найден в каталоге.');

  // 2. Промокод — только из активных акций
  $promoCode = strtoupper(s(inp('promo')));
  $discount = 0;
  if ($promoCode !== '') {
    $pr = row("SELECT * FROM promos WHERE UPPER(code) = ? AND status <> 'hidden' AND discount > 0", [$promoCode]);
    if ($pr) $discount = (int)round($goods * ((int)$pr['discount']) / 100);
    else $promoCode = '';
  }

  // 3. Доставка — по настройкам сайта
  $afterPromo = max(0, $goods - $discount);
  $freeFrom = i(setting('freeDeliveryFrom', 0));
  $price = i(setting('deliveryPrice', 0));
  $delivery = ($isPickup || !$afterPromo || ($freeFrom && $afterPromo >= $freeFrom)) ? 0 : $price;
  $total = $afterPromo + $delivery;

  // 4. Номер заказа
  $maxId = (int)(row("SELECT MAX(CAST(id AS UNSIGNED)) m FROM orders")['m'] ?? 0);
  $id = (string)max(100249, $maxId + 1);

  /* 5. Заказ и резерв создаются одной транзакцией со строчной блокировкой:
        два одновременных покупателя последнего букета не смогут оба его получить. */
  $online = (bool)preg_match('/карт|СБП|онлайн/ui', s(inp('pay')));
  db()->beginTransaction();
  try {
    foreach ($need as $pid => $want) {
      $p = row('SELECT id, name, qty, track_qty FROM products WHERE id = ? FOR UPDATE', [$pid]);
      if (!$p || !(int)$p['track_qty']) continue;
      $free = freeQty($p);
      if ($free < $want) {
        db()->rollBack();
        fail($free > 0
          ? '«' . $p['name'] . '» — осталось ' . $free . ' шт. Уменьшите количество в корзине.'
          : '«' . $p['name'] . '» только что купили — товара нет в наличии.', 409);
      }
    }
    q('INSERT INTO orders (id, customer, phone, phone_digits, email, address, comment, channel, pay,
          promo, goods, discount, delivery, total, status, pay_status, items)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [
      $id, s(inp('customer')) ?: 'Покупатель', $phone, digitsOnly($phone), s(inp('email')),
      $isPickup ? 'Самовывоз из магазина' : $address, s(inp('comment')),
      s(inp('channel')) ?: 'Сайт', s(inp('pay')) ?: 'Карта онлайн',
      $promoCode, $goods, $discount, $delivery, $total, 'new', 'unpaid', jenc($lines),
    ]);
    /* Онлайн-оплата: резерв живёт 20 минут (не оплатил — товар вернулся в продажу).
       Оплата при получении: резерв без срока, снимается менеджером при отмене. */
    foreach ($need as $pid => $want) {
      q("INSERT INTO reservations (order_id, product_id, qty, status, expires_at)
         VALUES (?, ?, ?, 'active', " . ($online ? 'DATE_ADD(NOW(), INTERVAL ' . RESERVE_TTL_MIN . ' MINUTE)' : 'NULL') . ')',
        [$id, $pid, $want]);
    }
    db()->commit();
  } catch (Throwable $e) {
    if (db()->inTransaction()) db()->rollBack();
    logErr('order.create: ' . $e->getMessage());
    fail('Не удалось сохранить заказ. Попробуйте ещё раз.', 500);
  }
  foreach (array_keys($need) as $pid) refreshStockFlag((string)$pid);

  $o = outOrder(row('SELECT * FROM orders WHERE id = ?', [$id]));
  notifyOrder($o);
  ok(['order' => $o]);
}
case 'order.list': {
  needAdmin();
  ok(['orders' => array_map('outOrder', rows('SELECT * FROM orders ORDER BY created_at DESC LIMIT 500'))]);
}
/* Покупатель видит свои заказы по номеру телефона — без пароля, но и без чужих данных. */
case 'order.mine': {
  $d = digitsOnly(inp('phone'));
  if (strlen($d) < 11) fail('Укажите телефон.');
  ok(['orders' => array_map('outOrder', rows('SELECT * FROM orders WHERE phone_digits = ? ORDER BY created_at DESC LIMIT 100', [$d]))]);
}
case 'order.status': {
  needAdmin();
  $id = s(inp('id')); $st = s(inp('status'));  $allowed = ['new','processing','assembling','delivery','done','cancelled'];
  if (!in_array($st, $allowed, true)) fail('Недопустимый статус.');
  q('UPDATE orders SET status = ? WHERE id = ?', [$st, $id]);
  /* Отмена освобождает резерв, выдача — списывает остаток (важно для оплаты при получении). */
  if ($st === 'cancelled') releaseReservations($id);
  if ($st === 'done')      consumeReservations($id);
  ok();
}
/* Служебный вызов для cron: снять просроченные резервы и обновить флаги наличия. */
case 'stock.cleanup': {
  global $CFG;
  $t = s($_GET['token'] ?? inp('token'));
  if (!isAdmin() && ($t === '' || $t !== ($CFG['cron_token'] ?? ''))) fail('Нужен токен.', 403);
  releaseExpired();
  $n = 0;
  foreach (rows("SELECT DISTINCT product_id FROM reservations WHERE status = 'expired'") as $r) {
    refreshStockFlag((string)$r['product_id']); $n++;
  }
  ok(['refreshed' => $n]);
}
case 'order.delete': { needAdmin(); q('DELETE FROM orders WHERE id = ?', [s(inp('id'))]); ok(); }

/* ─── Отзывы ───────────────────────────────────────────────────── */
case 'review.create': {
  $r = inp('review');
  if (!is_array($r) || s($r['text'] ?? '') === '') fail('Напишите текст отзыва.');
  $id = 'rv' . substr((string)time(), -6) . random_int(10, 99);
  q('INSERT INTO reviews (id, product_id, product_name, author, rating, text, status)
     VALUES (?,?,?,?,?,?,?)', [
    $id, s($r['productId'] ?? ''), s($r['productName'] ?? ''), s($r['author'] ?? 'Гость'),
    max(1, min(5, i($r['rating'] ?? 5))), s($r['text']), 'pending',
  ]);
  ok(['id' => $id, 'note' => 'Отзыв отправлен на модерацию.']);
}
case 'review.moderate': {
  needAdmin();
  $st = s(inp('status'));
  if (!in_array($st, ['approved', 'rejected', 'pending'], true)) fail('Недопустимый статус отзыва.');
  q('UPDATE reviews SET status = ? WHERE id = ?', [$st, s(inp('id'))]);
  ok();
}
case 'review.delete': { needAdmin(); q('DELETE FROM reviews WHERE id = ?', [s(inp('id'))]); ok(); }

/* ─── Заявки с форм ────────────────────────────────────────────── */
case 'app.create': {
  $id = 'ap' . substr((string)time(), -6) . random_int(10, 99);
  q('INSERT INTO applications (id, type, name, contact, phone, message, status) VALUES (?,?,?,?,?,?,?)', [
    $id, s(inp('type')) ?: 'Заявка', s(inp('name')), s(inp('contact')),
    s(inp('phone')), s(inp('message')), 'new',
  ]);
  $app = outApp(row('SELECT * FROM applications WHERE id = ?', [$id]));
  global $CFG;
  $n = $CFG['notify'] ?? [];
  if (!empty($n['tg_token']) && !empty($n['tg_chat'])) {
    $txt = "Новая заявка: {$app['type']}\n{$app['name']} · {$app['contact']} {$app['phone']}\n{$app['message']}";
    $ctx = stream_context_create(['http' => ['method' => 'POST',
      'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
      'content' => http_build_query(['chat_id' => $n['tg_chat'], 'text' => $txt]),
      'timeout' => 6, 'ignore_errors' => true]]);
    @file_get_contents("https://api.telegram.org/bot{$n['tg_token']}/sendMessage", false, $ctx);
  }
  ok(['id' => $id]);
}
case 'app.status': {
  needAdmin();
  q('UPDATE applications SET status = ? WHERE id = ?', [s(inp('status')) ?: 'new', s(inp('id'))]);
  ok();
}
case 'app.delete': { needAdmin(); q('DELETE FROM applications WHERE id = ?', [s(inp('id'))]); ok(); }

/* ─── Загрузка фото товара ─────────────────────────────────────── */
case 'upload': {
  needAdmin();
  global $CFG;
  if (empty($_FILES['file'])) fail('Файл не получен.');
  $f = $_FILES['file'];
  if ($f['error'] !== UPLOAD_ERR_OK) fail('Ошибка загрузки файла (код ' . $f['error'] . ').');
  $maxBytes = (int)($CFG['max_upload_mb'] ?? 8) * 1024 * 1024;
  if ($f['size'] > $maxBytes) fail('Файл больше ' . ($CFG['max_upload_mb'] ?? 8) . ' МБ.');

  $info = @getimagesize($f['tmp_name']);
  if (!$info) fail('Это не изображение.');
  $ext = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'][$info['mime']] ?? null;
  if (!$ext) fail('Поддерживаются JPG, PNG, WebP и GIF.');

  $dir = $CFG['upload_dir'];
  if (!is_dir($dir) && !@mkdir($dir, 0755, true)) fail('Не удалось создать папку для фото: ' . $dir, 500);
  $name = date('Ymd') . '-' . bin2hex(random_bytes(5)) . '.' . $ext;
  if (!@move_uploaded_file($f['tmp_name'], $dir . '/' . $name)) fail('Не удалось сохранить файл. Проверьте права на папку img/upload.', 500);

  ok(['url' => rtrim((string)$CFG['upload_url'], '/') . '/' . $name, 'name' => $name]);
}

/* ═══ ЮKASSA ══════════════════════════════════════════════════════ */
case 'pay.create': {
  global $CFG;
  $y = $CFG['yookassa'] ?? [];
  if (empty($y['shop_id']) || empty($y['secret_key'])) {
    fail('Онлайн-оплата пока не подключена. Заказ оформлен — оплатите при получении.', 503);
  }
  $id = s(inp('orderId'));
  $o = row('SELECT * FROM orders WHERE id = ?', [$id]);
  if (!$o) fail('Заказ не найден.', 404);
  if ($o['pay_status'] === 'paid') fail('Этот заказ уже оплачен.');
  if ((int)$o['total'] <= 0) fail('Сумма заказа нулевая.');

  /* Перед оплатой проверяем, что товар всё ещё за нами. Если резерв истёк,
     пробуем продлить — и только если остаток уже занят, отказываем до платежа. */
  foreach (rows("SELECT * FROM reservations WHERE order_id = ? AND status IN ('active','expired')", [$o['id']]) as $r) {
    $p = row('SELECT id, name, qty, track_qty FROM products WHERE id = ?', [$r['product_id']]);
    if (!$p || !(int)$p['track_qty']) continue;
    if (freeQty($p, (string)$o['id']) < (int)$r['qty']) {
      fail('«' . $p['name'] . '» разобрали, пока вы заполняли форму. Оплата отменена, деньги не списаны.', 409);
    }
  }
  q("UPDATE reservations SET status = 'active',
       expires_at = DATE_ADD(NOW(), INTERVAL " . RESERVE_TTL_MIN . " MINUTE)
     WHERE order_id = ? AND status IN ('active','expired')", [$o['id']]);

  $payload = [
    'amount' => ['value' => number_format((int)$o['total'], 2, '.', ''), 'currency' => 'RUB'],
    'capture' => true,
    'confirmation' => ['type' => 'redirect', 'return_url' => $y['return_url'] ?: (($CFG['site_url'] ?? '') . '/cart.html?paid=1')],
    'description' => 'Заказ № ' . $o['id'] . ' — Ракурс',
    'metadata' => ['order_id' => $o['id']],
  ];
  $ctx = stream_context_create(['http' => [
    'method' => 'POST',
    'header' => "Content-Type: application/json\r\n"
      . 'Authorization: Basic ' . base64_encode($y['shop_id'] . ':' . $y['secret_key']) . "\r\n"
      . 'Idempotence-Key: ' . bin2hex(random_bytes(16)) . "\r\n",
    'content' => json_encode($payload, JSON_UNESCAPED_UNICODE),
    'timeout' => 20, 'ignore_errors' => true,
  ]]);
  $resp = @file_get_contents('https://api.yookassa.ru/v3/payments', false, $ctx);
  $j = json_decode((string)$resp, true);
  if (!is_array($j) || empty($j['confirmation']['confirmation_url'])) {
    $msg = is_array($j) ? ($j['description'] ?? 'ЮKassa отклонила платёж') : 'Нет ответа от ЮKassa';
    fail('Не удалось создать платёж: ' . $msg, 502);
  }
  q('UPDATE orders SET pay_id = ?, pay_status = ? WHERE id = ?', [s($j['id'] ?? ''), 'pending', $o['id']]);
  ok(['url' => $j['confirmation']['confirmation_url'], 'paymentId' => $j['id'] ?? '']);
}

/* Уведомление от ЮKassa. Адрес для кабинета:
   https://raqurs.ru/api/index.php?a=pay.webhook   (событие payment.succeeded) */
case 'pay.webhook': {
  $body = json_decode((string)file_get_contents('php://input'), true);
  $ev = $body['event'] ?? '';
  $obj = $body['object'] ?? [];
  $orderId = $obj['metadata']['order_id'] ?? '';
  if ($orderId === '') { jsonOut(['ok' => true, 'skipped' => 'нет order_id']); }

  // Доверяем не телу запроса, а ответу API по этому платежу.
  global $CFG;
  $y = $CFG['yookassa'] ?? [];
  $pid = s($obj['id'] ?? '');
  $verified = null;
  if ($pid !== '' && !empty($y['shop_id'])) {
    $ctx = stream_context_create(['http' => [
      'method' => 'GET',
      'header' => 'Authorization: Basic ' . base64_encode($y['shop_id'] . ':' . $y['secret_key']) . "\r\n",
      'timeout' => 15, 'ignore_errors' => true,
    ]]);
    $verified = json_decode((string)@file_get_contents('https://api.yookassa.ru/v3/payments/' . urlencode($pid), false, $ctx), true);
  }
  $status = $verified['status'] ?? ($obj['status'] ?? '');
  $paid = ($status === 'succeeded') && !empty($verified['paid'] ?? $obj['paid'] ?? false);

  /* Защита от повторной обработки: ЮKassa присылает уведомление повторно,
     пока не получит 200. Уникальный ключ (payment_id, status) не даст
     списать остатки дважды — второй раз мы отвечаем 200 и ничего не меняем. */
  $amount = (int)round((float)($verified['amount']['value'] ?? $obj['amount']['value'] ?? 0));
  $st = db()->prepare('INSERT IGNORE INTO payments (payment_id, order_id, status, amount, raw) VALUES (?,?,?,?,?)');
  $st->execute([$pid, $orderId, $status, $amount, jenc($verified ?: $obj)]);
  if ($st->rowCount() === 0) {
    jsonOut(['ok' => true, 'order' => $orderId, 'duplicate' => true]);
  }
  logLine('pay', $orderId . ' ' . $pid . ' ' . $status . ' ' . $amount . '₽');

  /* Сумма тоже проверяется: оплатить 1 ₽ вместо 5000 ₽ не получится. */
  if ($paid) {
    $ord = row('SELECT total FROM orders WHERE id = ?', [$orderId]);
    if ($ord && $amount > 0 && $amount < (int)$ord['total']) {
      logErr('pay.webhook: недоплата по заказу ' . $orderId . ': ' . $amount . ' из ' . $ord['total']);
      q("UPDATE orders SET pay_status = 'underpaid' WHERE id = ?", [$orderId]);
      jsonOut(['ok' => true, 'order' => $orderId, 'pay_status' => 'underpaid']);
    }
  }

  if ($paid) {
    q("UPDATE orders SET pay_status = 'paid', status = IF(status = 'new', 'processing', status) WHERE id = ?", [$orderId]);
    consumeReservations($orderId);   // резерв → списанный остаток
  } elseif (in_array($status, ['canceled', 'cancelled'], true)) {
    q("UPDATE orders SET pay_status = 'canceled' WHERE id = ?", [$orderId]);
    releaseReservations($orderId);   // товар снова в продаже
  }
  jsonOut(['ok' => true, 'event' => $ev, 'order' => $orderId, 'pay_status' => $paid ? 'paid' : $status]);
}

/* Проверка статуса оплаты для страницы «спасибо» */
case 'pay.status': {
  $o = row('SELECT id, pay_status, status, total FROM orders WHERE id = ?', [s(inp('orderId') ?? $_GET['orderId'] ?? '')]);
  if (!$o) fail('Заказ не найден.', 404);
  ok(['orderId' => $o['id'], 'payStatus' => $o['pay_status'], 'status' => $o['status'], 'total' => (int)$o['total']]);
}

/* ─── Проверка живости ─────────────────────────────────────────── */
case 'ping': {
  $t = null;
  try { $t = (int)(row('SELECT COUNT(*) c FROM products')['c'] ?? 0); } catch (Throwable $e) {}
  $sync = null;
  try { $sync = row('SELECT source, ok, changed, created_at FROM sync_log ORDER BY id DESC LIMIT 1'); } catch (Throwable $e) {}
  jsonOut(['ok' => true, 'php' => PHP_VERSION, 'db' => $t === null ? 'нет таблиц' : 'подключена', 'products' => $t,
    'pay' => !empty($CFG['yookassa']['shop_id']) ? 'настроена' : 'не подключена',
    'stock' => !empty($CFG['moysklad']['token']) ? 'МойСклад' : 'вручную',
    'lastSync' => $sync]);
}

default:
  fail('Неизвестное действие. Проверьте параметр a= в адресе.', 404);
}
