-- ============================================================================
-- SON'AA | صُنعة — Complete Relational Database Schema (PostgreSQL 15+)
-- Covers: Users, Head/Sub Admins, Sellers/Workshops, Couriers, Categories,
-- Products, Reviews, Cart, Wishlist, Compare, Coupons (with usage limits),
-- Orders, Multi-vendor Order Items, Delivery Assignments, Platform Settlements,
-- Full Financial Ledger, Complaints, Notifications & Contact Messages.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 0. MEDIA FILES (BINARY IMAGE STORAGE IN DATABASE - BYTEA)
-- ----------------------------------------------------------------------------
CREATE TABLE media_files (
  id              VARCHAR(40) PRIMARY KEY,
  file_name       VARCHAR(255) NOT NULL,
  mime_type       VARCHAR(80) NOT NULL,
  file_size_bytes INTEGER NOT NULL CHECK (file_size_bytes > 0),
  file_data       BYTEA NOT NULL,
  checksum_sha256 VARCHAR(64),
  uploaded_by     VARCHAR(40),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 1. USERS, AUTHENTICATION & ADMIN ROLES
-- ----------------------------------------------------------------------------
CREATE TABLE users (
  id              VARCHAR(40) PRIMARY KEY,
  name            VARCHAR(120) NOT NULL,
  email           VARCHAR(160) NOT NULL UNIQUE,
  phone           VARCHAR(30),
  password_hash   TEXT NOT NULL,
  role            VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'seller', 'courier', 'admin')),
  avatar_file_id  VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  city            VARCHAR(120),
  status          VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'pending', 'blocked', 'suspended')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_profiles (
  user_id         VARCHAR(40) PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  admin_level     VARCHAR(16) NOT NULL DEFAULT 'admin' CHECK (admin_level IN ('head', 'admin')),
  role_label      VARCHAR(120) NOT NULL DEFAULT 'أدمن منصة',
  created_by      VARCHAR(40) REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE user_addresses (
  id              VARCHAR(40) PRIMARY KEY,
  user_id         VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label           VARCHAR(60) NOT NULL DEFAULT 'المنزل',
  governorate     VARCHAR(80) NOT NULL,
  city            VARCHAR(80) NOT NULL,
  street_address  TEXT NOT NULL,
  building_no     VARCHAR(30),
  floor_no        VARCHAR(20),
  apartment_no    VARCHAR(20),
  notes           TEXT,
  is_default      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. SELLERS / ARTISAN WORKSHOPS & SAMPLE MEDIA
-- ----------------------------------------------------------------------------
CREATE TABLE sellers (
  id              VARCHAR(40) PRIMARY KEY,
  user_id         VARCHAR(40) UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  store_name      VARCHAR(140) NOT NULL,
  owner_name      VARCHAR(120) NOT NULL,
  email           VARCHAR(160) NOT NULL UNIQUE,
  phone           VARCHAR(30) NOT NULL,
  city            VARCHAR(120) NOT NULL,
  specialty       VARCHAR(120) NOT NULL,
  description     TEXT,
  logo_file_id    VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  cover_file_id   VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  rating          NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  products_count  INTEGER NOT NULL DEFAULT 0,
  total_sales     NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  status          VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'blocked')),
  submitted_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at     TIMESTAMPTZ
);

CREATE TABLE seller_sample_images (
  id              VARCHAR(40) PRIMARY KEY,
  seller_id       VARCHAR(40) NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  image_file_id   VARCHAR(40) NOT NULL REFERENCES media_files(id) ON DELETE CASCADE,
  caption         VARCHAR(160),
  sort_order      INTEGER NOT NULL DEFAULT 0
);

-- ----------------------------------------------------------------------------
-- 3. COURIERS & VERIFICATION DOCUMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE couriers (
  id                VARCHAR(40) PRIMARY KEY,
  user_id           VARCHAR(40) UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  name              VARCHAR(120) NOT NULL,
  email             VARCHAR(160) NOT NULL UNIQUE,
  phone             VARCHAR(30) NOT NULL,
  city              VARCHAR(120) NOT NULL,
  vehicle_type      VARCHAR(80) NOT NULL,
  national_id           VARCHAR(30),
  avatar_file_id        VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  vehicle_image_file_id VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  national_id_file_id   VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  platform_fee_rate     NUMERIC(5,2) NOT NULL DEFAULT 15.00,
  rating            NUMERIC(3,2) NOT NULL DEFAULT 5.00,
  trips_count       INTEGER NOT NULL DEFAULT 0,
  is_available      BOOLEAN NOT NULL DEFAULT TRUE,
  status            VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'blocked')),
  submitted_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  approved_at       TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 4. CATEGORIES
-- ----------------------------------------------------------------------------
CREATE TABLE categories (
  id              VARCHAR(40) PRIMARY KEY,
  parent_id       VARCHAR(40) REFERENCES categories(id) ON DELETE SET NULL,
  name            VARCHAR(100) NOT NULL,
  slug            VARCHAR(100) NOT NULL UNIQUE,
  description     TEXT,
  image_file_id   VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  product_count   INTEGER NOT NULL DEFAULT 0,
  display_order   INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE
);

-- ----------------------------------------------------------------------------
-- 5. PRODUCTS & GALLERY IMAGES
-- ----------------------------------------------------------------------------
CREATE TABLE products (
  id              VARCHAR(40) PRIMARY KEY,
  seller_id       VARCHAR(40) NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  category_id     VARCHAR(40) NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name            VARCHAR(180) NOT NULL,
  description     TEXT,
  price           NUMERIC(10,2) NOT NULL CHECK (price >= 0),
  original_price  NUMERIC(10,2) CHECK (original_price IS NULL OR original_price >= price),
  stock           INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  material        VARCHAR(100),
  dimensions      VARCHAR(100),
  rating          NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  reviews_count   INTEGER NOT NULL DEFAULT 0,
  units_sold      INTEGER NOT NULL DEFAULT 0,
  status          VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  approval_status VARCHAR(20) NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE product_images (
  id              VARCHAR(40) PRIMARY KEY,
  product_id      VARCHAR(40) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_file_id   VARCHAR(40) NOT NULL REFERENCES media_files(id) ON DELETE CASCADE,
  is_primary      BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order      INTEGER NOT NULL DEFAULT 0
);

-- ----------------------------------------------------------------------------
-- 6. REVIEWS (PRODUCTS & WORKSHOPS)
-- ----------------------------------------------------------------------------
CREATE TABLE reviews (
  id              VARCHAR(40) PRIMARY KEY,
  user_id         VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id      VARCHAR(40) REFERENCES products(id) ON DELETE CASCADE,
  seller_id       VARCHAR(40) REFERENCES sellers(id) ON DELETE CASCADE,
  rating          NUMERIC(2,1) NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment         TEXT NOT NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_review_target CHECK (product_id IS NOT NULL OR seller_id IS NOT NULL)
);

-- ----------------------------------------------------------------------------
-- 7. SHOPPING CART, WISHLIST & COMPARE
-- ----------------------------------------------------------------------------
CREATE TABLE cart_items (
  id              VARCHAR(40) PRIMARY KEY,
  user_id         VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id      VARCHAR(40) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity        INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, product_id)
);

CREATE TABLE wishlist_items (
  user_id         VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id      VARCHAR(40) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE compare_items (
  user_id         VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  product_id      VARCHAR(40) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  added_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

-- ----------------------------------------------------------------------------
-- 8. OFFERS & LIMITED-USAGE PROMO COUPONS
-- ----------------------------------------------------------------------------
CREATE TABLE offers (
  id                VARCHAR(40) PRIMARY KEY,
  code              VARCHAR(40) NOT NULL UNIQUE,
  discount_label    VARCHAR(140) NOT NULL,
  discount_type     VARCHAR(20) NOT NULL DEFAULT 'percentage' CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value    NUMERIC(10,2) NOT NULL DEFAULT 0,
  min_order_amount  NUMERIC(10,2) NOT NULL DEFAULT 0,
  usage_count       INTEGER NOT NULL DEFAULT 0 CHECK (usage_count >= 0),
  max_uses          INTEGER CHECK (max_uses IS NULL OR max_uses > 0),
  active            BOOLEAN NOT NULL DEFAULT TRUE,
  starts_at         TIMESTAMPTZ,
  expires_at        TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. ORDERS, MULTI-VENDOR ITEMS, COURIER DISPATCH & STATUS HISTORY
-- ----------------------------------------------------------------------------
CREATE TABLE orders (
  id                      VARCHAR(40) PRIMARY KEY,
  order_number            VARCHAR(30) NOT NULL UNIQUE,
  customer_id             VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  courier_id              VARCHAR(40) REFERENCES couriers(id) ON DELETE SET NULL,
  offer_id                VARCHAR(40) REFERENCES offers(id) ON DELETE SET NULL,
  coupon_code             VARCHAR(40),
  shipping_address        TEXT NOT NULL,
  customer_phone          VARCHAR(30),
  payment_method          VARCHAR(30) NOT NULL CHECK (payment_method IN ('cash_on_delivery', 'card', 'wallet', 'instapay')),
  subtotal                NUMERIC(12,2) NOT NULL,
  shipping_fee            NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  discount_amount         NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  total_price             NUMERIC(12,2) NOT NULL,
  platform_commission     NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  courier_fee             NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  courier_request_status  VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (courier_request_status IN ('pending', 'accepted', 'rejected')),
  status                  VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'approved', 'preparing', 'ready_for_pickup', 'shipping', 'delivered', 'cancelled')
  ),
  created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  delivered_at            TIMESTAMPTZ
);

CREATE TABLE coupon_usages (
  id              VARCHAR(40) PRIMARY KEY,
  offer_id        VARCHAR(40) NOT NULL REFERENCES offers(id) ON DELETE CASCADE,
  user_id         VARCHAR(40) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_id        VARCHAR(40) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  discount_saved  NUMERIC(10,2) NOT NULL DEFAULT 0,
  used_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (offer_id, order_id)
);

CREATE TABLE order_items (
  id              VARCHAR(40) PRIMARY KEY,
  order_id        VARCHAR(40) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id      VARCHAR(40) NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  seller_id       VARCHAR(40) NOT NULL REFERENCES sellers(id) ON DELETE RESTRICT,
  product_name    VARCHAR(180) NOT NULL,
  unit_price      NUMERIC(10,2) NOT NULL,
  quantity        INTEGER NOT NULL CHECK (quantity > 0),
  line_total      NUMERIC(12,2) NOT NULL,
  seller_status   VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (
    seller_status IN ('pending', 'preparing', 'ready_for_pickup', 'handed_to_courier', 'delivered', 'cancelled')
  )
);

CREATE TABLE order_status_history (
  id              VARCHAR(40) PRIMARY KEY,
  order_id        VARCHAR(40) NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status          VARCHAR(30) NOT NULL,
  note            TEXT,
  changed_by      VARCHAR(40) REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 10. FINANCIALS, PLATFORM SETTLEMENTS & FULL LEDGER
-- ----------------------------------------------------------------------------
CREATE TABLE seller_settlements (
  id              VARCHAR(40) PRIMARY KEY,
  seller_id       VARCHAR(40) NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  period_label    VARCHAR(60) NOT NULL,
  orders_count    INTEGER NOT NULL DEFAULT 0,
  total_sales     NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  commission_rate NUMERIC(5,2) NOT NULL DEFAULT 10.00,
  commission_due  NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  paid_amount     NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  status          VARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('paid', 'partial', 'unpaid')),
  payment_method  VARCHAR(60),
  reference_code  VARCHAR(50),
  receipt_file_id VARCHAR(40) REFERENCES media_files(id) ON DELETE SET NULL,
  paid_at         TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE courier_settlements (
  id                  VARCHAR(40) PRIMARY KEY,
  courier_id          VARCHAR(40) NOT NULL REFERENCES couriers(id) ON DELETE CASCADE,
  period_label        VARCHAR(60) NOT NULL,
  deliveries_count    INTEGER NOT NULL DEFAULT 0,
  total_delivery_fees NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  platform_rate       NUMERIC(5,2) NOT NULL DEFAULT 15.00,
  commission_due      NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  paid_amount         NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  status              VARCHAR(20) NOT NULL DEFAULT 'unpaid' CHECK (status IN ('paid', 'partial', 'unpaid')),
  payment_method      VARCHAR(60),
  reference_code      VARCHAR(50),
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE financial_logs (
  id              VARCHAR(40) PRIMARY KEY,
  reference_code  VARCHAR(50) NOT NULL,
  party_type      VARCHAR(20) NOT NULL CHECK (party_type IN ('seller', 'courier', 'order')),
  party_id        VARCHAR(40) NOT NULL,
  party_name      VARCHAR(140) NOT NULL,
  description     TEXT NOT NULL,
  gross_amount    NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  platform_share  NUMERIC(12,2) NOT NULL DEFAULT 0.00,
  payment_method  VARCHAR(60),
  status          VARCHAR(20) NOT NULL CHECK (status IN ('paid', 'partial', 'unpaid')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 11. COMPLAINTS & SUPPORT TICKETS
-- ----------------------------------------------------------------------------
CREATE TABLE complaints (
  id              VARCHAR(40) PRIMARY KEY,
  sender_id       VARCHAR(40) REFERENCES users(id) ON DELETE SET NULL,
  sender_name     VARCHAR(120) NOT NULL,
  sender_role     VARCHAR(20) NOT NULL CHECK (sender_role IN ('عميل', 'بائع', 'مندوب')),
  type            VARCHAR(80) NOT NULL,
  order_id        VARCHAR(40) REFERENCES orders(id) ON DELETE SET NULL,
  order_number    VARCHAR(30),
  message         TEXT NOT NULL,
  admin_reply     TEXT,
  status          VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'resolved')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at     TIMESTAMPTZ
);

-- ----------------------------------------------------------------------------
-- 12. NOTIFICATIONS & ADMIN BROADCASTS
-- ----------------------------------------------------------------------------
CREATE TABLE notifications (
  id              VARCHAR(40) PRIMARY KEY,
  user_id         VARCHAR(40) REFERENCES users(id) ON DELETE CASCADE,
  portal          VARCHAR(20) NOT NULL CHECK (portal IN ('customer', 'seller', 'courier', 'admin')),
  title           VARCHAR(160) NOT NULL,
  message         TEXT NOT NULL,
  type            VARCHAR(30) NOT NULL DEFAULT 'info',
  link_url        TEXT,
  is_read         BOOLEAN NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_broadcasts (
  id              VARCHAR(40) PRIMARY KEY,
  target_audience VARCHAR(40) NOT NULL,
  title           VARCHAR(160) NOT NULL,
  message         TEXT NOT NULL,
  sent_by         VARCHAR(40) REFERENCES users(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 13. CONTACT MESSAGES
-- ----------------------------------------------------------------------------
CREATE TABLE contact_messages (
  id              VARCHAR(40) PRIMARY KEY,
  name            VARCHAR(120) NOT NULL,
  email           VARCHAR(160) NOT NULL,
  phone           VARCHAR(30),
  subject         VARCHAR(160),
  message         TEXT NOT NULL,
  status          VARCHAR(20) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied')),
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- PERFORMANCE INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX idx_users_role_status ON users(role, status);
CREATE INDEX idx_sellers_status ON sellers(status);
CREATE INDEX idx_couriers_status ON couriers(status);
CREATE INDEX idx_products_seller_cat ON products(seller_id, category_id, status);
CREATE INDEX idx_orders_customer ON orders(customer_id, status);
CREATE INDEX idx_orders_courier ON orders(courier_id, status);
CREATE INDEX idx_order_items_order ON order_items(order_id, seller_id);
CREATE INDEX idx_seller_settlements_status ON seller_settlements(seller_id, status);
CREATE INDEX idx_courier_settlements_status ON courier_settlements(courier_id, status);
CREATE INDEX idx_financial_logs_created ON financial_logs(created_at DESC);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, portal, is_read);
