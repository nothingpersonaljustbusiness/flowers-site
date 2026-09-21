<?php
/* ═══════════════════════════════════════════════════════════════════
   РАКУРС · Общие функции API (index-lib.php)

   Подключается и из index.php (сайт и админка), и из sync-stock.php (cron),
   чтобы правила остатков и резервов жили в ОДНОМ месте.
   ═══════════════════════════════════════════════════════════════════ */
declare(strict_types=1);
mb_internal_encoding('UTF-8');
date_default_timezone_set('Europe/Moscow');
ini_set('display_errors', '0');
error_reporting(E_ALL);

/* ─── Конфиг ─────────────────────────────────────────────────────── */
$cfgPath = __DIR__ . '/config.php';
if (!is_file($cfgPath)) {
  header('Content-Type: application/json; charset=utf-8', true, 500);
  echo json_encode([
    'ok' => false,
    'error' => 'Не найден config.php. Скопируйте config.sample.php в config.php и впишите доступы к базе.',
  ], JSON_UNESCAPED_UNICODE);
  exit;
}
$CFG = require $cfgPath;

/* ─── Журнал ошибок ──────────────────────────────────────────────
   Пишем в api/logs/ (каталог закрыт .htaccess). Покупатель видит
   короткое сообщение, подробности остаются в файле. */
function logLine(string $file, string $msg): void {
  global $CFG;
  $dir = $CFG['log_dir'] ?? (__DIR__ . '/logs');
  if (!is_dir($dir)) @mkdir($dir, 0775, true);
  @file_put_contents(rtrim($dir, '/') . '/' . $file . '-' . date('Y-m') . '.log',
    '[' . date('Y-m-d H:i:s') . '] ' . $msg . "\n", FILE_APPEND | LOCK_EX);
}
function logErr(string $msg): void { logLine('error', $msg); }
set_exception_handler(function (Throwable $e) {
  logErr(get_class($e) . ': ' . $e->getMessage() . ' @ ' . $e->getFile() . ':' . $e->getLine()
    . ' | a=' . ($_GET['a'] ?? '?'));
  header('Content-Type: application/json; charset=utf-8', true, 500);
  echo json_encode(['ok' => false, 'error' => 'Внутренняя ошибка. Мы уже знаем о ней — попробуйте ещё раз.'], JSON_UNESCAPED_UNICODE);
  exit;
});
register_shutdown_function(function () {
  $e = error_get_last();
  if ($e && in_array($e['type'], [E_ERROR, E_PARSE, E_COMPILE_ERROR], true)) {
    logErr('FATAL: ' . $e['message'] . ' @ ' . $e['file'] . ':' . $e['line']);
  }
});

/* ─── Ответы ─────────────────────────────────────────────────────── */
function jsonOut($data, int $code = 200): void {
  header('Content-Type: application/json; charset=utf-8', true, $code);
  header('Cache-Control: no-store');
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}
function ok($data = []): void { jsonOut(is_array($data) ? ['ok' => true] + $data : ['ok' => true, 'data' => $data]); }
function fail(string $msg, int $code = 400): void { jsonOut(['ok' => false, 'error' => $msg], $code); }

/* ─── База ───────────────────────────────────────────────────────── */
function db(): PDO {
  static $pdo = null;
  if ($pdo) return $pdo;
  global $CFG;
  $d = $CFG['db'];
  try {
    $pdo = new PDO(
      "mysql:host={$d['host']};dbname={$d['name']};charset=utf8mb4",
      $d['user'], $d['pass'],
      [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES => false]
    );
  } catch (Throwable $e) {
    fail('Нет связи с базой данных. Проверьте доступы в config.php.', 500);
  }
  return $pdo;
}
function q(string $sql, array $p = []): PDOStatement { $s = db()->prepare($sql); $s->execute($p); return $s; }
function rows(string $sql, array $p = []): array { return q($sql, $p)->fetchAll(); }
function row(string $sql, array $p = []) { $r = q($sql, $p)->fetch(); return $r === false ? null : $r; }

/* ═══ СКЛАД: количество, резервы, идемпотентность платежей ═══════════
   Периодическая синхронизация сама по себе не защищает от перепродажи:
   между двумя синками два покупателя успеют купить один и тот же букет.
   Поэтому остаток хранится числом, а на время оформления списывается
   не сам остаток, а РЕЗЕРВ с временем жизни.                          */
const RESERVE_TTL_MIN = 20;   // сколько держим товар на время онлайн-оплаты
const SCHEMA_V = 3;

function colExists(string $t, string $c): bool {
  return (bool)row('SELECT 1 AS x FROM information_schema.columns
                    WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?', [$t, $c]);
}
/* Миграция без ручных SQL-запусков: выполняется один раз, версия лежит в settings. */
function ensureSchema(): void {
  static $done = false;
  if ($done) return;
  $done = true;
  try {
    $v = (int)(row("SELECT v FROM settings WHERE k = 'schema_v'")['v'] ?? 0);
  } catch (Throwable $e) { return; }   // таблиц ещё нет — сначала install
  if ($v >= SCHEMA_V) return;

  foreach ([
    'qty'             => 'INT NOT NULL DEFAULT 0',
    'track_qty'       => 'TINYINT(1) NOT NULL DEFAULT 0',
    'sku'             => "VARCHAR(64) NOT NULL DEFAULT ''",
    'ms_id'           => "VARCHAR(64) NOT NULL DEFAULT ''",
    'stock_synced_at' => 'DATETIME NULL',
  ] as $c => $d) {
    if (!colExists('products', $c)) q("ALTER TABLE products ADD COLUMN `$c` $d");
  }
  q('CREATE TABLE IF NOT EXISTS reservations (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      order_id VARCHAR(32) NOT NULL,
      product_id VARCHAR(32) NOT NULL,
      qty INT NOT NULL DEFAULT 1,
      status VARCHAR(16) NOT NULL DEFAULT \'active\',
      expires_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_prod (product_id, status),
      KEY idx_order (order_id, status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');
  /* Уникальный ключ (платёж + статус) = защита от повторной обработки webhook:
     ЮKassa повторяет уведомление, пока не получит 200, и дубль просто не вставится. */
  q('CREATE TABLE IF NOT EXISTS payments (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      payment_id VARCHAR(64) NOT NULL,
      order_id VARCHAR(32) NOT NULL DEFAULT \'\',
      status VARCHAR(32) NOT NULL DEFAULT \'\',
      amount INT NOT NULL DEFAULT 0,
      raw JSON NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uniq_event (payment_id, status),
      KEY idx_order (order_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');

  q('CREATE TABLE IF NOT EXISTS sync_log (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      source VARCHAR(32) NOT NULL DEFAULT \'\',
      ok TINYINT(1) NOT NULL DEFAULT 1,
      changed INT NOT NULL DEFAULT 0,
      message TEXT NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      KEY idx_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci');

  q("INSERT INTO settings (k, v) VALUES ('schema_v', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [(string)SCHEMA_V]);
}

function releaseExpired(): void {
  q("UPDATE reservations SET status = 'expired'
     WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at < NOW()");
}
function reservedQty(string $pid, string $exceptOrder = ''): int {
  $sql = "SELECT COALESCE(SUM(qty),0) s FROM reservations
          WHERE product_id = ? AND status = 'active'
            AND (expires_at IS NULL OR expires_at >= NOW())";
  $p = [$pid];
  if ($exceptOrder !== '') { $sql .= ' AND order_id <> ?'; $p[] = $exceptOrder; }
  return (int)(row($sql, $p)['s'] ?? 0);
}
/* Сколько реально можно купить. null = товар без учёта количества (флаг «в наличии» вручную). */
function freeQty(array $p, string $exceptOrder = ''): ?int {
  if (!(int)($p['track_qty'] ?? 0)) return null;
  return max(0, (int)$p['qty'] - reservedQty((string)$p['id'], $exceptOrder));
}
/* Флаг in_stock — производная от количества: сайту и каталогу больше ничего знать не нужно. */
function refreshStockFlag(string $pid): void {
  $p = row('SELECT id, qty, track_qty FROM products WHERE id = ?', [$pid]);
  if (!$p || !(int)$p['track_qty']) return;
  $free = freeQty($p);
  q('UPDATE products SET in_stock = ? WHERE id = ?', [$free > 0 ? 1 : 0, $pid]);
}
/* Оплата прошла: резерв превращается в списание остатка. */
function consumeReservations(string $orderId): void {
  $rs = rows("SELECT * FROM reservations WHERE order_id = ? AND status IN ('active','expired')", [$orderId]);
  foreach ($rs as $r) {
    q('UPDATE products SET qty = GREATEST(0, qty - ?) WHERE id = ? AND track_qty = 1', [(int)$r['qty'], $r['product_id']]);
    q("UPDATE reservations SET status = 'consumed' WHERE id = ?", [$r['id']]);
    refreshStockFlag((string)$r['product_id']);
  }
}
/* Отмена или неуспешная оплата: товар снова доступен. */
function releaseReservations(string $orderId): void {
  $rs = rows("SELECT DISTINCT product_id FROM reservations WHERE order_id = ? AND status = 'active'", [$orderId]);
  q("UPDATE reservations SET status = 'released' WHERE order_id = ? AND status = 'active'", [$orderId]);
  foreach ($rs as $r) refreshStockFlag((string)$r['product_id']);
}

