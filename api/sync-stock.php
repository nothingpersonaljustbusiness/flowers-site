<?php
/* ═══════════════════════════════════════════════════════════════════
   РАКУРС · Синхронизация остатков из МойСклада (единый источник правды)

   Запуск раз в 15 минут через cron хостинга:
     /usr/bin/php /home/ПОЛЬЗОВАТЕЛЬ/raqurs.ru/api/sync-stock.php
   или по адресу (если cron умеет только URL):
     https://raqurs.ru/api/sync-stock.php?token=ВАШ_CRON_TOKEN

   Логика: берём отчёт «Остатки» из МойСклада, сопоставляем товары по
   артикулу (products.sku = article/code в МойСкладе) и пишем в products.qty.
   Резервы сайта НЕ трогаются: доступное к покупке = qty − активные резервы,
   поэтому продажа на Ozon/Avito уменьшит остаток на сайте уже через 15 минут,
   а одновременные покупки на самом сайте блокируются резервом сразу.
   ═══════════════════════════════════════════════════════════════════ */

declare(strict_types=1);
$cli = PHP_SAPI === 'cli';
require __DIR__ . '/index-lib.php';   // общие функции (db, settings, логи)

if (!$cli) {
  header('Content-Type: application/json; charset=utf-8');
  $token = (string)($_GET['token'] ?? '');
  if ($token === '' || $token !== (string)($CFG['cron_token'] ?? '')) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'Нужен правильный token'], JSON_UNESCAPED_UNICODE);
    exit;
  }
}

$ms = $CFG['moysklad'] ?? [];
$report = function (bool $ok, int $changed, string $msg) use ($cli) {
  try {
    q('INSERT INTO sync_log (source, ok, changed, message) VALUES (?,?,?,?)',
      ['moysklad', $ok ? 1 : 0, $changed, mb_substr($msg, 0, 2000)]);
  } catch (Throwable $e) {}
  if (!$ok) logErr('sync-stock: ' . $msg);
  $out = ['ok' => $ok, 'changed' => $changed, 'message' => $msg];
  echo $cli ? ($msg . ' (изменено: ' . $changed . ")\n") : json_encode($out, JSON_UNESCAPED_UNICODE);
  exit;
};

if (empty($ms['token'])) $report(false, 0, 'Не заполнен moysklad.token в config.php');
ensureSchema();

/* ─── Запрос отчёта «Остатки» ──────────────────────────────────────
   API МойСклада 1.2, отчёт stock/all: отдаёт stock (всего) и reserve.
   Берём stock − reserve, то есть доступное к продаже на складе. */
function msGet(string $url, string $token): array {
  $ctx = stream_context_create(['http' => [
    'method' => 'GET',
    'header' => "Authorization: Bearer $token\r\nAccept-Encoding: gzip\r\nContent-Type: application/json\r\n",
    'timeout' => 30, 'ignore_errors' => true,
  ]]);
  $raw = @file_get_contents($url, false, $ctx);
  if ($raw === false) throw new RuntimeException('МойСклад не ответил: ' . $url);
  foreach ($http_response_header ?? [] as $h) {
    if (stripos($h, 'content-encoding: gzip') !== false) { $raw = gzdecode($raw) ?: $raw; break; }
  }
  $j = json_decode($raw, true);
  if (!is_array($j)) throw new RuntimeException('МойСклад вернул не JSON');
  if (!empty($j['errors'])) throw new RuntimeException((string)($j['errors'][0]['error'] ?? 'ошибка API'));
  return $j;
}

$base = 'https://api.moysklad.ru/api/remap/1.2/report/stock/all';
$byArticle = [];   // артикул → доступно
$offset = 0;
try {
  do {
    $url = $base . '?limit=1000&offset=' . $offset
      . ($ms['store_href'] ?? '' ? '&filter=store=' . urlencode((string)$ms['store_href']) : '');
    $j = msGet($url, (string)$ms['token']);
    $batch = $j['rows'] ?? [];
    foreach ($batch as $r) {
      $art = trim((string)($r['article'] ?? $r['code'] ?? ''));
      if ($art === '') continue;
      $avail = (float)($r['stock'] ?? 0) - (float)($r['reserve'] ?? 0);
      $byArticle[$art] = max(0, (int)floor($avail));
    }
    $offset += 1000;
  } while (count($batch) === 1000 && $offset < 20000);
} catch (Throwable $e) {
  $report(false, 0, $e->getMessage());
}
if (!$byArticle) $report(false, 0, 'МойСклад вернул пустой отчёт остатков — проверьте склад и артикулы');

/* ─── Пишем остатки на сайт ──────────────────────────────────────── */
$changed = 0; $unmatched = [];
$prods = rows("SELECT id, name, sku, qty, track_qty FROM products WHERE sku <> ''");
foreach ($prods as $p) {
  $sku = trim((string)$p['sku']);
  if (!array_key_exists($sku, $byArticle)) { $unmatched[] = $sku; continue; }
  $new = $byArticle[$sku];
  if ((int)$p['qty'] === $new && (int)$p['track_qty'] === 1) {
    q('UPDATE products SET stock_synced_at = NOW() WHERE id = ?', [$p['id']]);
    continue;
  }
  q('UPDATE products SET qty = ?, track_qty = 1, stock_synced_at = NOW() WHERE id = ?', [$new, $p['id']]);
  $changed++;
}
/* Флаг «в наличии» пересчитывается с учётом активных резервов:
   0 доступных → кнопка «В корзину» выключается, товар остаётся видимым. */
releaseExpired();
foreach ($prods as $p) refreshStockFlag((string)$p['id']);

$msg = 'Синхронизировано ' . count($prods) . ' товаров с артикулом, обновлено ' . $changed;
if ($unmatched) $msg .= '. Нет в МойСкладе: ' . implode(', ', array_slice(array_unique($unmatched), 0, 15));
$report(true, $changed, $msg);
