import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IMAGES_DIR = path.resolve(__dirname, '../../../src/assets/images');

function readImageBlob(fileName) {
  const fullPath = path.join(IMAGES_DIR, fileName);
  if (fs.existsSync(fullPath)) {
    return fs.readFileSync(fullPath);
  }
  return Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"/>', 'utf8');
}

export function initAndSeedSqlite(db) {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS media_files (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      file_size_bytes INTEGER NOT NULL,
      file_data BLOB NOT NULL,
      checksum_sha256 TEXT,
      uploaded_by TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      avatar_file_id TEXT,
      city TEXT,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admin_profiles (
      user_id TEXT PRIMARY KEY,
      admin_level TEXT NOT NULL DEFAULT 'admin',
      role_label TEXT NOT NULL DEFAULT 'أدمن منصة',
      created_by TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS user_addresses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT 'المنزل',
      governorate TEXT NOT NULL,
      city TEXT NOT NULL,
      street_address TEXT NOT NULL,
      building_no TEXT,
      floor_no TEXT,
      apartment_no TEXT,
      notes TEXT,
      is_default INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sellers (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE,
      store_name TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      specialty TEXT NOT NULL,
      description TEXT,
      logo_file_id TEXT,
      cover_file_id TEXT,
      commission_rate REAL NOT NULL DEFAULT 10.0,
      rating REAL NOT NULL DEFAULT 4.8,
      products_count INTEGER NOT NULL DEFAULT 0,
      total_sales REAL NOT NULL DEFAULT 0.0,
      status TEXT NOT NULL DEFAULT 'pending',
      submitted_at TEXT DEFAULT CURRENT_TIMESTAMP,
      approved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS seller_sample_images (
      id TEXT PRIMARY KEY,
      seller_id TEXT NOT NULL,
      image_file_id TEXT NOT NULL,
      caption TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS couriers (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT NOT NULL,
      city TEXT NOT NULL,
      vehicle_type TEXT NOT NULL,
      national_id TEXT,
      avatar_file_id TEXT,
      vehicle_image_file_id TEXT,
      national_id_file_id TEXT,
      platform_fee_rate REAL NOT NULL DEFAULT 5.0,
      rating REAL NOT NULL DEFAULT 5.0,
      trips_count INTEGER NOT NULL DEFAULT 0,
      is_available INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'pending',
      submitted_at TEXT DEFAULT CURRENT_TIMESTAMP,
      approved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      parent_id TEXT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT,
      image_file_id TEXT,
      product_count INTEGER NOT NULL DEFAULT 0,
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      seller_id TEXT NOT NULL,
      category_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      original_price REAL,
      stock INTEGER NOT NULL DEFAULT 0,
      material TEXT,
      dimensions TEXT,
      rating REAL NOT NULL DEFAULT 4.8,
      reviews_count INTEGER NOT NULL DEFAULT 0,
      units_sold INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'active',
      approval_status TEXT NOT NULL DEFAULT 'approved',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS product_images (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      image_file_id TEXT NOT NULL,
      is_primary INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id TEXT,
      seller_id TEXT,
      rating REAL NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      added_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS wishlist_items (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      added_at TEXT DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS compare_items (
      user_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      added_at TEXT DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY(user_id, product_id)
    );

    CREATE TABLE IF NOT EXISTS offers (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      discount_label TEXT NOT NULL,
      discount_type TEXT NOT NULL DEFAULT 'percentage',
      discount_value REAL NOT NULL DEFAULT 0,
      min_order_amount REAL NOT NULL DEFAULT 0,
      usage_count INTEGER NOT NULL DEFAULT 0,
      max_uses INTEGER,
      active INTEGER NOT NULL DEFAULT 1,
      starts_at TEXT,
      expires_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS coupon_usages (
      id TEXT PRIMARY KEY,
      offer_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      order_id TEXT NOT NULL,
      discount_saved REAL NOT NULL DEFAULT 0,
      used_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      order_number TEXT NOT NULL UNIQUE,
      customer_id TEXT NOT NULL,
      courier_id TEXT,
      offer_id TEXT,
      coupon_code TEXT,
      shipping_address TEXT NOT NULL,
      customer_phone TEXT,
      payment_method TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping_fee REAL NOT NULL DEFAULT 0,
      discount_amount REAL NOT NULL DEFAULT 0,
      total_price REAL NOT NULL,
      platform_commission REAL NOT NULL DEFAULT 0,
      courier_fee REAL NOT NULL DEFAULT 0,
      courier_request_status TEXT NOT NULL DEFAULT 'pending',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      delivered_at TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      seller_id TEXT NOT NULL,
      product_name TEXT NOT NULL,
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      line_total REAL NOT NULL,
      seller_status TEXT NOT NULL DEFAULT 'pending'
    );

    CREATE TABLE IF NOT EXISTS order_status_history (
      id TEXT PRIMARY KEY,
      order_id TEXT NOT NULL,
      status TEXT NOT NULL,
      note TEXT,
      changed_by TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS seller_settlements (
      id TEXT PRIMARY KEY,
      seller_id TEXT NOT NULL,
      period_label TEXT NOT NULL,
      orders_count INTEGER NOT NULL DEFAULT 0,
      total_sales REAL NOT NULL DEFAULT 0,
      commission_rate REAL NOT NULL DEFAULT 10,
      commission_due REAL NOT NULL DEFAULT 0,
      paid_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'unpaid',
      payment_method TEXT,
      reference_code TEXT,
      receipt_file_id TEXT,
      paid_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS courier_settlements (
      id TEXT PRIMARY KEY,
      courier_id TEXT NOT NULL,
      period_label TEXT NOT NULL,
      deliveries_count INTEGER NOT NULL DEFAULT 0,
      total_delivery_fees REAL NOT NULL DEFAULT 0,
      platform_rate REAL NOT NULL DEFAULT 5,
      commission_due REAL NOT NULL DEFAULT 0,
      paid_amount REAL NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'unpaid',
      payment_method TEXT,
      reference_code TEXT,
      receipt_file_id TEXT,
      paid_at TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS financial_logs (
      id TEXT PRIMARY KEY,
      reference_code TEXT NOT NULL,
      party_type TEXT NOT NULL,
      party_id TEXT NOT NULL,
      party_name TEXT NOT NULL,
      description TEXT NOT NULL,
      gross_amount REAL NOT NULL DEFAULT 0,
      platform_share REAL NOT NULL DEFAULT 0,
      payment_method TEXT,
      status TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS complaints (
      id TEXT PRIMARY KEY,
      sender_id TEXT,
      sender_name TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      type TEXT NOT NULL,
      order_id TEXT,
      order_number TEXT,
      message TEXT NOT NULL,
      admin_reply TEXT,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      resolved_at TEXT
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      portal TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'info',
      link_url TEXT,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admin_broadcasts (
      id TEXT PRIMARY KEY,
      target_audience TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      sent_by TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const existingUsers = db.prepare('SELECT COUNT(*) AS cnt FROM users').get();
  if (existingUsers.cnt > 0) return;

  // 1. Seed Binary Media Files directly from src/assets/images (Real JPG photographs)
  const mediaList = [
    ['med_pottery', 'pottery-real.jpg', 'image/jpeg'],
    ['med_textiles', 'workshop-real.jpg', 'image/jpeg'],
    ['med_jewelry', 'studio-real.jpg', 'image/jpeg'],
    ['med_wicker', 'artisans-hero.jpg', 'image/jpeg'],
    ['med_cur_1', 'courier-real-1.jpg', 'image/jpeg'],
    ['med_cur_2', 'courier-real-2.jpg', 'image/jpeg'],
    ['med_cur_3', 'courier-real-1.jpg', 'image/jpeg'],
    ['med_veh_moto', 'hero.jpg', 'image/jpeg'],
    ['med_veh_car', 'workshop-real.jpg', 'image/jpeg'],
    ['med_nat_id', 'national-id.svg', 'image/svg+xml'],
    ['med_hero', 'hero.jpg', 'image/jpeg'],
    ['med_artisans_hero', 'artisans-hero.jpg', 'image/jpeg'],
  ];

  const insertMedia = db.prepare(
    'INSERT INTO media_files (id, file_name, mime_type, file_size_bytes, file_data) VALUES (?, ?, ?, ?, ?)'
  );
  for (const [id, fname, mime] of mediaList) {
    const buf = readImageBlob(fname);
    insertMedia.run(id, fname, mime, buf.length, buf);
  }

  // 2. Seed Users (Password for all demo accounts: 123456)
  const demoHash = bcrypt.hashSync('123456', 10);
  const insertUser = db.prepare(
    'INSERT INTO users (id, name, email, phone, password_hash, role, city, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const usersData = [
    ['usr_1', 'نور أحمد', 'noor@sonaa.eg', '01012345678', demoHash, 'customer', 'المعادي، القاهرة', 'active'],
    ['usr_10', 'كريم محمود', 'karim@example.com', '01234567890', demoHash, 'customer', 'سموحة، الإسكندرية', 'active'],
    ['usr_11', 'سارة حسن', 'sara@example.com', '01122334455', demoHash, 'customer', 'الدقي، الجيزة', 'active'],
    ['usr_12', 'حسام الدين', 'hossam@example.com', '01599887766', demoHash, 'customer', 'المنصورة، الدقهلية', 'blocked'],
    ['usr_2', 'محمود الفخاري', 'mahmoud@fayoumclay.eg', '01098765432', demoHash, 'seller', 'قرية تونس، الفيوم', 'active'],
    ['usr_3', 'سلمى خليل', 'salma@akhmeemloom.eg', '01122334455', demoHash, 'seller', 'أخميم، سوهاج', 'active'],
    ['usr_4', 'ياسمين منصور', 'yasmin@siwasilver.eg', '01234567890', demoHash, 'seller', 'واحة سيوة، مطروح', 'active'],
    ['usr_5', 'إدارة صُنعة', 'admin@sonaa.eg', '+201000000001', demoHash, 'admin', 'القاهرة', 'active'],
    ['adm_2', 'ملك فرغلي', 'malak.admin@sonaa.eg', '01099887766', demoHash, 'admin', 'القاهرة', 'active'],
    ['usr_c1', 'أحمد سعيد', 'ahmed.courier@sonaa.eg', '01055667788', demoHash, 'courier', 'القاهرة والجيزة', 'active'],
    ['usr_c2', 'مصطفى كامل', 'mostafa.c@sonaa.eg', '01188776655', demoHash, 'courier', 'الإسكندرية', 'active'],
  ];
  for (const row of usersData) insertUser.run(...row);

  db.prepare(
    'INSERT INTO admin_profiles (user_id, admin_level, role_label, created_by) VALUES (?, ?, ?, ?)'
  ).run('usr_5', 'head', 'Head Admin — المدير الرئيسي', null);
  db.prepare(
    'INSERT INTO admin_profiles (user_id, admin_level, role_label, created_by) VALUES (?, ?, ?, ?)'
  ).run('adm_2', 'admin', 'مشرفة العمليات والطلبات', 'usr_5');

  // 3. Seed Sellers
  const insertSeller = db.prepare(
    'INSERT INTO sellers (id, user_id, store_name, owner_name, email, phone, city, specialty, description, logo_file_id, products_count, total_sales, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertSeller.run('sel_1', 'usr_2', 'ورشة طين تونس', 'محمود الفخاري', 'mahmoud@fayoumclay.eg', '01098765432', 'قرية تونس، الفيوم', 'الفخار والخزف', 'خزف وفخار يدوي مستوحى من قرية تونس بالفيوم بألوان طبيعية.', 'med_pottery', 24, 14580, 'approved');
  insertSeller.run('sel_2', 'usr_3', 'نول أخميم', 'سلمى خليل', 'salma@akhmeemloom.eg', '01122334455', 'أخميم، سوهاج', 'النسيج والكروشيه', 'منسوجات قطنية وكروشيه يدوي بتراث صعيد مصر الأصيل.', 'med_textiles', 18, 9840, 'approved');
  insertSeller.run('sel_3', 'usr_4', 'فضة سيوة', 'ياسمين منصور', 'yasmin@siwasilver.eg', '01234567890', 'واحة سيوة، مطروح', 'الحلي والإكسسوارات', 'حلي ومجوهرات فضية ونحاسية مطروقة يدوياً بنقوش واحات مصر.', 'med_jewelry', 31, 18200, 'approved');
  insertSeller.run('sel_4', null, 'خوص أسوان', 'حسن النوبي', 'hassan@aswan.eg', '01033445566', 'أسوان', 'الخوص والمكرمية', 'ورشة متخصصة في صناعة سلال الخوص الطبيعي وأطباق النخيل بألوان نوبية تقليدية.', 'med_wicker', 0, 0, 'pending');

  const insertSample = db.prepare('INSERT INTO seller_sample_images (id, seller_id, image_file_id, caption, sort_order) VALUES (?, ?, ?, ?, ?)');
  insertSample.run('ssi_1', 'sel_1', 'med_pottery', 'مزهرية طين الفيوم', 1);
  insertSample.run('ssi_2', 'sel_2', 'med_textiles', 'نسيج أخميم اليدوي', 1);
  insertSample.run('ssi_3', 'sel_3', 'med_jewelry', 'فضة ونحاس سيوة', 1);
  insertSample.run('ssi_4', 'sel_4', 'med_wicker', 'سلال خوص أسوان', 1);

  // 4. Seed Couriers
  const insertCourier = db.prepare(
    'INSERT INTO couriers (id, user_id, name, email, phone, city, vehicle_type, national_id, avatar_file_id, vehicle_image_file_id, national_id_file_id, trips_count, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertCourier.run('cur_1', 'usr_c1', 'أحمد سعيد', 'ahmed.courier@sonaa.eg', '01055667788', 'القاهرة والجيزة', 'دراجة نارية', '29504120101122', 'med_cur_1', 'med_veh_moto', 'med_nat_id', 42, 'approved');
  insertCourier.run('cur_2', 'usr_c2', 'مصطفى كامل', 'mostafa.c@sonaa.eg', '01188776655', 'الإسكندرية', 'سيارة ملاكي', '29309210203344', 'med_cur_2', 'med_veh_car', 'med_nat_id', 19, 'approved');
  insertCourier.run('cur_3', null, 'عمر طارق', 'omar.c@sonaa.eg', '01244556677', 'الفيوم', 'دراجة نارية (موتوسيكل)', '29908150104567', 'med_cur_3', 'med_veh_moto', 'med_nat_id', 0, 'pending');

  // 5. Seed Categories
  const insertCat = db.prepare('INSERT INTO categories (id, name, slug, description, image_file_id, product_count, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertCat.run('cat_1', 'الفخار والخزف', 'pottery', 'أواني ومزهريات فخارية وخزفية مشكّلة يدوياً', 'med_pottery', 24, 1);
  insertCat.run('cat_2', 'النسيج والكروشيه', 'textiles', 'منسوجات قطنية وأعمال كروشيه يدوية', 'med_textiles', 18, 2);
  insertCat.run('cat_3', 'الحلي والإكسسوارات', 'jewelry', 'فضة ونحاس مطروق وأحجار طبيعية', 'med_jewelry', 31, 3);
  insertCat.run('cat_4', 'الخوص والمكرمية', 'wicker', 'سلال خوص طبيعي وديكورات مكرمية', 'med_wicker', 12, 4);

  // 6. Seed Products & Images
  const insertProd = db.prepare(
    'INSERT INTO products (id, seller_id, category_id, name, description, price, original_price, stock, material, dimensions, rating, reviews_count, units_sold) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertProd.run('prd_1', 'sel_1', 'cat_1', 'مزهرية طين الفيوم المزججة', 'مزهرية فخارية مشكّلة على عجلة الخزاف ومطلية بطبقة تزجيج دافئة.', 780, 920, 7, 'طين أسواني', '٢٨ × ١٤ سم', 4.9, 12, 22);
  insertProd.run('prd_2', 'sel_2', 'cat_2', 'شال قطن أخميم منسوج يدوياً', 'شال خفيف منسوج على النول الخشبي التقليدي من القطن المصري.', 460, null, 12, 'قطن طبيعي', '١٢٠ × ٨٠ سم', 4.8, 9, 24);
  insertProd.run('prd_3', 'sel_3', 'cat_3', 'سوار نحاس مطروق بنقش سيوة', 'سوار يدوي من النحاس الأصفر المطروق مع نقوش هندسية سيوية.', 340, 420, 2, 'نحاس مطروق', '٣٥ × ٢٢ سم', 4.7, 7, 15);
  insertProd.run('prd_4', 'sel_1', 'cat_1', 'طقم أكواب قهوة خزفية (٤ قطع)', 'أربعة أكواب قهوة مصنوعة يدوياً من الخزف الحراري.', 890, 1050, 5, 'خزف حراري', '٨ × ٧ سم', 5.0, 14, 16);
  insertProd.run('prd_5', 'sel_2', 'cat_2', 'حقيبة كروشيه صيفية بخيوط طبيعية', 'حقيبة يد محبوكة بالكروشيه من خيوط الكتان والقطن الطبيعي.', 750, null, 4, 'كتان وقطن', '٣٢ × ٢٦ سم', 4.6, 5, 11);
  insertProd.run('prd_6', 'sel_3', 'cat_3', 'قلادة فضة عيار ٩٢٥ بحجر الفيروز', 'قلادة فضية مصاغة يدوياً مرصعة بحجر الفيروز السيناوي الطبيعي.', 950, null, 6, 'فضة ٩٢٥', '٤٥ سم', 4.9, 18, 28);

  const insertPimg = db.prepare('INSERT INTO product_images (id, product_id, image_file_id, is_primary, sort_order) VALUES (?, ?, ?, ?, ?)');
  insertPimg.run('pimg_1', 'prd_1', 'med_pottery', 1, 1);
  insertPimg.run('pimg_2', 'prd_2', 'med_textiles', 1, 1);
  insertPimg.run('pimg_3', 'prd_3', 'med_jewelry', 1, 1);
  insertPimg.run('pimg_4', 'prd_4', 'med_pottery', 1, 1);
  insertPimg.run('pimg_5', 'prd_5', 'med_textiles', 1, 1);
  insertPimg.run('pimg_6', 'prd_6', 'med_jewelry', 1, 1);

  // 7. Reviews, Cart, Wishlist, Offers
  db.prepare('INSERT INTO reviews (id, user_id, product_id, rating, comment) VALUES (?, ?, ?, ?, ?)').run('rev_1', 'usr_1', 'prd_1', 4.9, 'تغليف ممتاز وتفاصيل الخزف أجمل على الطبيعة بكثير.');
  db.prepare('INSERT INTO reviews (id, user_id, product_id, rating, comment) VALUES (?, ?, ?, ?, ?)').run('rev_2', 'usr_1', 'prd_2', 4.8, 'خامة القطن ناعمة جداً والألوان متناسقة.');
  db.prepare('INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES (?, ?, ?, ?)').run('crt_1', 'usr_1', 'prd_1', 1);
  db.prepare('INSERT INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run('usr_1', 'prd_2');

  const insertOffer = db.prepare('INSERT INTO offers (id, code, discount_label, discount_type, discount_value, usage_count, max_uses, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  insertOffer.run('off_1', 'SONAA10', '١٠٪ خصم', 'percentage', 10, 34, 100, 1);
  insertOffer.run('off_2', 'FIRST20', '٢٠٪ لأول طلب', 'percentage', 20, 18, 50, 1);
  insertOffer.run('off_3', 'HANDMADE50', '٥٠ ج.م خصم فوري', 'fixed', 50, 20, 20, 0);

  // 8. Orders & Items
  const insertOrder = db.prepare(
    'INSERT INTO orders (id, order_number, customer_id, courier_id, shipping_address, payment_method, subtotal, total_price, platform_commission, courier_fee, courier_request_status, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertOrder.run('ord_1048', '#SNA-1048', 'usr_1', 'cur_1', 'المعادي، القاهرة', 'cash_on_delivery', 780, 780, 78, 50, 'pending', 'pending');
  insertOrder.run('ord_1047', '#SNA-1047', 'usr_10', 'cur_1', 'سموحة، الإسكندرية', 'card', 1780, 1780, 178, 70, 'accepted', 'shipping');
  insertOrder.run('ord_1044', '#SNA-1044', 'usr_11', 'cur_2', 'الدقي، الجيزة', 'cash_on_delivery', 620, 620, 62, 60, 'accepted', 'delivered');
  insertOrder.run('ord_1041', '#SNA-1041', 'usr_1', 'cur_1', 'المعادي، القاهرة', 'card', 1400, 1400, 140, 65, 'accepted', 'delivered');

  const insertOI = db.prepare('INSERT INTO order_items (id, order_id, product_id, seller_id, product_name, unit_price, quantity, line_total, seller_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertOI.run('oi_1', 'ord_1048', 'prd_1', 'sel_1', 'مزهرية طين الفيوم المزججة', 780, 1, 780, 'pending');
  insertOI.run('oi_2', 'ord_1047', 'prd_4', 'sel_1', 'طقم أكواب قهوة خزفية (٤ قطع)', 890, 2, 1780, 'handed_to_courier');
  insertOI.run('oi_3', 'ord_1044', 'prd_3', 'sel_3', 'سوار نحاس مطروق بنقش سيوة', 310, 2, 620, 'delivered');
  insertOI.run('oi_4', 'ord_1041', 'prd_5', 'sel_2', 'حقيبة كروشيه صيفية بخيوط طبيعية', 700, 2, 1400, 'delivered');

  // 9. Settlements & Financial Logs
  const insertSellStl = db.prepare('INSERT INTO seller_settlements (id, seller_id, period_label, orders_count, total_sales, commission_rate, commission_due, paid_amount, status, payment_method, reference_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertSellStl.run('stl_s1', 'sel_1', 'نوفمبر ٢٠٢٦', 14, 14580, 10, 1458, 1458, 'paid', 'تحويل بنكي', 'TXN-88412');
  insertSellStl.run('stl_s1_cur', 'sel_1', 'ديسمبر ٢٠٢٦ (الحالي)', 4, 4200, 10, 420, 0, 'unpaid', null, 'INV-91048');
  insertSellStl.run('stl_s2', 'sel_2', 'نوفمبر ٢٠٢٦', 9, 9840, 10, 984, 0, 'unpaid', null, 'INV-90214');
  insertSellStl.run('stl_s3', 'sel_3', 'نوفمبر ٢٠٢٦', 18, 18200, 10, 1820, 1000, 'partial', 'فودافون كاش', 'VFC-44109');

  const insertCurStl = db.prepare('INSERT INTO courier_settlements (id, courier_id, period_label, deliveries_count, total_delivery_fees, platform_rate, commission_due, paid_amount, status, payment_method, reference_code) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertCurStl.run('stl_c1', 'cur_1', 'نوفمبر ٢٠٢٦', 42, 2940, 5, 147, 147, 'paid', 'إنستاباي', 'IPA-55320');
  insertCurStl.run('stl_c1_cur', 'cur_1', 'ديسمبر ٢٠٢٦ (الحالي)', 18, 1700, 5, 85, 0, 'unpaid', null, 'INV-78201');
  insertCurStl.run('stl_c2', 'cur_2', 'نوفمبر ٢٠٢٦', 19, 1330, 5, 67, 0, 'unpaid', null, 'INV-77105');

  const insertLog = db.prepare('INSERT INTO financial_logs (id, reference_code, party_type, party_id, party_name, description, gross_amount, platform_share, payment_method, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertLog.run('log_1', 'IPA-55320', 'courier', 'cur_1', 'أحمد سعيد', 'سداد نسبة المنصة (١٥٪) عن ٤٢ توصيلة', 2940, 441, 'إنستاباي', 'paid');
  insertLog.run('log_2', 'TXN-88412', 'seller', 'sel_1', 'ورشة طين تونس', 'سداد عمولة المنصة (١٠٪) عن مبيعات نوفمبر', 14580, 1458, 'تحويل بنكي', 'paid');
  insertLog.run('log_3', 'VFC-44109', 'seller', 'sel_3', 'فضة سيوة', 'دفعة جزئية من عمولة المنصة (متبقي ٨٢٠ ج.م)', 18200, 1000, 'فودافون كاش', 'partial');
  insertLog.run('log_4', 'INV-90214', 'seller', 'sel_2', 'نول أخميم', 'مستحق عمولة المنصة (١٠٪) — بانتظار التحصيل', 9840, 984, null, 'unpaid');
  insertLog.run('log_5', 'INV-77105', 'courier', 'cur_2', 'مصطفى كامل', 'مستحق نسبة المنصة (١٥٪) عن ١٩ توصيلة — بانتظار التحصيل', 1330, 200, null, 'unpaid');

  // 10. Complaints, Broadcasts, Notifications
  db.prepare('INSERT INTO complaints (id, sender_id, sender_name, sender_role, type, order_id, order_number, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run('cmp_1', 'usr_1', 'نور أحمد', 'عميل', 'شكوى بخصوص طلب', 'ord_1048', '#SNA-1048', 'تأخر تأكيد الطلب من الورشة لأكثر من ٢٤ ساعة.', 'open');
  db.prepare('INSERT INTO complaints (id, sender_id, sender_name, sender_role, type, order_id, order_number, message, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run('cmp_2', 'usr_2', 'ورشة طين تونس', 'بائع', 'استفسار مالي', 'ord_1041', '#SNA-1041', 'متى يتم تحويل مستحقات الطلب المكتمل؟', 'resolved');
  db.prepare('INSERT INTO admin_broadcasts (id, target_audience, title, message, sent_by) VALUES (?, ?, ?, ?, ?)').run('snt_1', 'الجميع', 'تحديث رسوم الشحن المجاني', 'الشحن المجاني متاح الآن للطلبات فوق ١٥٠٠ ج.م.', 'usr_5');
  db.prepare('INSERT INTO notifications (id, user_id, portal, title, message, type) VALUES (?, ?, ?, ?, ?, ?)').run('ntf_1', 'usr_1', 'customer', 'تم تحديث حالة طلبك', 'طلبك #SNA-1047 قيد الشحن حالياً مع المندوب أحمد سعيد.', 'order');
  db.prepare('INSERT INTO notifications (id, user_id, portal, title, message, type) VALUES (?, ?, ?, ?, ?, ?)').run('ntf_2', 'usr_2', 'seller', 'طلب جديد لورشتك', 'وصلك طلب جديد #SNA-1048 بقيمة ٧٨٠ ج.م.', 'order');
  db.prepare('INSERT INTO notifications (id, user_id, portal, title, message, type) VALUES (?, ?, ?, ?, ?, ?)').run('ntf_3', 'usr_c1', 'courier', 'طلب توصيل جديد', 'يوجد طلب توصيل جديد #SNA-1048 من المعادي.', 'delivery');
}
