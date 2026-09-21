-- ═══════════════════════════════════════════════════════════════
--  РАКУРС · Схема базы данных (MySQL 5.7+ / MariaDB 10.3+)
--  Импортировать через phpMyAdmin: Импорт → выбрать этот файл.
--  Все таблицы utf8mb4 — русский текст и эмодзи в комментариях к заказам.
-- ═══════════════════════════════════════════════════════════════

SET NAMES utf8mb4;

-- ─── Настройки сайта: контакты, доставка, SEO, соцсети ───
-- Хранятся как key → JSON-значение, чтобы добавлять новые поля без миграций.
CREATE TABLE IF NOT EXISTS settings (
  k VARCHAR(64) NOT NULL PRIMARY KEY,
  v LONGTEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Категории каталога ───
CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  value VARCHAR(120) NOT NULL,
  pill VARCHAR(120) NOT NULL DEFAULT '',
  sort INT NOT NULL DEFAULT 0,
  UNIQUE KEY uniq_value (value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Товары ───
-- photos / composition / specs / tags лежат в JSON — так карточка товара
-- остаётся гибкой (разное число фото и характеристик у разных букетов).
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  cat VARCHAR(120) NOT NULL DEFAULT '',
  price INT NOT NULL DEFAULT 0,
  old_price INT NULL,
  badge VARCHAR(64) NOT NULL DEFAULT '',
  badge_class VARCHAR(32) NOT NULL DEFAULT '',
  size VARCHAR(64) NOT NULL DEFAULT '',
  height VARCHAR(64) NOT NULL DEFAULT '',
  stems VARCHAR(64) NOT NULL DEFAULT '',
  life VARCHAR(64) NOT NULL DEFAULT '',
  descr TEXT NULL,
  care TEXT NULL,
  in_stock TINYINT(1) NOT NULL DEFAULT 1,
  -- Остаток числом. track_qty = 1 — товар учитывается поштучно и in_stock
  -- становится производной от qty минус активные резервы.
  -- sku — артикул для сопоставления с МойСкладом и маркетплейсами.
  qty INT NOT NULL DEFAULT 0,
  track_qty TINYINT(1) NOT NULL DEFAULT 0,
  sku VARCHAR(64) NOT NULL DEFAULT '',
  ms_id VARCHAR(64) NOT NULL DEFAULT '',
  stock_synced_at DATETIME NULL,
  published TINYINT(1) NOT NULL DEFAULT 1,
  sort INT NOT NULL DEFAULT 0,
  photos JSON NULL,
  composition JSON NULL,
  specs JSON NULL,
  tags JSON NULL,
  -- Остальные поля карточки (цвет, повод, стиль, sku, рейтинг и пр.) хранятся
  -- здесь одним объектом: каталог фильтрует по ним, а схему не приходится
  -- менять каждый раз, когда у товара появляется новая характеристика.
  extra JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_cat (cat),
  KEY idx_published (published),
  KEY idx_sku (sku)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Заказы ───
-- goods / discount / delivery / total сохраняются на момент покупки:
-- если цена товара позже изменится, сумма в старом заказе не «поедет».
CREATE TABLE IF NOT EXISTS orders (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  customer VARCHAR(255) NOT NULL DEFAULT '',
  phone VARCHAR(32) NOT NULL DEFAULT '',
  phone_digits VARCHAR(32) NOT NULL DEFAULT '',
  email VARCHAR(255) NOT NULL DEFAULT '',
  address TEXT NULL,
  comment TEXT NULL,
  channel VARCHAR(32) NOT NULL DEFAULT 'Сайт',
  pay VARCHAR(64) NOT NULL DEFAULT '',
  promo VARCHAR(64) NOT NULL DEFAULT '',
  goods INT NOT NULL DEFAULT 0,
  discount INT NOT NULL DEFAULT 0,
  delivery INT NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,
  status VARCHAR(32) NOT NULL DEFAULT 'new',
  pay_status VARCHAR(32) NOT NULL DEFAULT 'unpaid',
  pay_id VARCHAR(64) NOT NULL DEFAULT '',
  items JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_phone (phone_digits),
  KEY idx_status (status),
  KEY idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Акции и промокоды ───CREATE TABLE IF NOT EXISTS promos (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  badge VARCHAR(64) NOT NULL DEFAULT '',
  kicker VARCHAR(120) NOT NULL DEFAULT '',
  title VARCHAR(255) NOT NULL DEFAULT '',
  descr TEXT NULL,
  code VARCHAR(64) NOT NULL DEFAULT '',
  discount INT NOT NULL DEFAULT 0,
  until VARCHAR(120) NOT NULL DEFAULT '',
  theme VARCHAR(32) NOT NULL DEFAULT 'pink',
  href VARCHAR(120) NOT NULL DEFAULT 'catalog.html',
  status VARCHAR(32) NOT NULL DEFAULT 'active',
  banner TINYINT(1) NOT NULL DEFAULT 0,
  sort INT NOT NULL DEFAULT 0,
  KEY idx_code (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Мастер-классы ───
CREATE TABLE IF NOT EXISTS masterclasses (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  date DATE NOT NULL,
  time VARCHAR(32) NOT NULL DEFAULT '',
  title VARCHAR(255) NOT NULL DEFAULT '',
  level VARCHAR(64) NOT NULL DEFAULT '',
  price INT NOT NULL DEFAULT 0,
  seats INT NOT NULL DEFAULT 0,
  taken INT NOT NULL DEFAULT 0,
  duration VARCHAR(64) NOT NULL DEFAULT '',
  master VARCHAR(120) NOT NULL DEFAULT '',
  descr TEXT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'open',
  KEY idx_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Отзывы (с модерацией) ───
CREATE TABLE IF NOT EXISTS reviews (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  product_id VARCHAR(32) NOT NULL DEFAULT '',
  product_name VARCHAR(255) NOT NULL DEFAULT '',
  author VARCHAR(120) NOT NULL DEFAULT '',
  rating TINYINT NOT NULL DEFAULT 5,
  text TEXT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_product (product_id),
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Заявки с форм: подписка, опт, корпоратив, запись на МК, «в 1 клик» ───
CREATE TABLE IF NOT EXISTS applications (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  type VARCHAR(64) NOT NULL DEFAULT '',
  name VARCHAR(255) NOT NULL DEFAULT '',
  contact VARCHAR(255) NOT NULL DEFAULT '',
  phone VARCHAR(32) NOT NULL DEFAULT '',
  message TEXT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Резервы товара ───
-- Периодическая синхронизация не спасает от перепродажи: между двумя синками
-- два покупателя успеют оформить один и тот же последний букет. Поэтому при
-- оформлении заказа создаётся резерв, а остаток списывается только после оплаты.
-- expires_at NULL = резерв без срока (оплата при получении, снимает менеджер).
CREATE TABLE IF NOT EXISTS reservations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id VARCHAR(32) NOT NULL,
  product_id VARCHAR(32) NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  status VARCHAR(16) NOT NULL DEFAULT 'active',
  expires_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_prod (product_id, status),
  KEY idx_order (order_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Журнал платежей ───
-- UNIQUE (payment_id, status) — защита от повторной обработки webhook:
-- ЮKassa повторяет уведомление, пока не получит 200, и дубль не вставится.
CREATE TABLE IF NOT EXISTS payments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  payment_id VARCHAR(64) NOT NULL,
  order_id VARCHAR(32) NOT NULL DEFAULT '',
  status VARCHAR(32) NOT NULL DEFAULT '',
  amount INT NOT NULL DEFAULT 0,
  raw JSON NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_event (payment_id, status),
  KEY idx_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── Журнал синхронизаций остатков ───
CREATE TABLE IF NOT EXISTS sync_log (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  source VARCHAR(32) NOT NULL DEFAULT '',
  ok TINYINT(1) NOT NULL DEFAULT 1,
  changed INT NOT NULL DEFAULT 0,
  message TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
