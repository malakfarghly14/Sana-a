import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { initAndSeedSqlite } from '../config/initSqliteDb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQLITE_PATH = path.resolve(__dirname, '../../../database/sonaa.db');

const db = new DatabaseSync(SQLITE_PATH);
initAndSeedSqlite(db);

// Extra rich demo products so catalog, filters, and pagination are full
const extraProducts = [
  ['prd_7', 'sel_1', 'cat_1', 'إبريق فخار أسواني منقوش يدوياً', 'إبريق تراثي مصنوع من الطين الأسواني الطبيعي ومزخرف يدوياً.', 520, 650, 9, 'طين أسواني', '٢٤ × ١٢ سم', 4.8, 11, 19, 'med_pottery'],
  ['prd_8', 'sel_2', 'cat_2', 'مفرش طاولة كتان مطرز يدوياً', 'مفرش طاولة فاخر منسوج من الكتان المصري مع تطريز يدوي دقيق.', 640, 780, 6, 'كتان مصري', '١٨٠ × ١٤٠ سم', 4.9, 14, 17, 'med_textiles'],
  ['prd_9', 'sel_3', 'cat_3', 'خاتم فضة عيار ٩٢٥ بنقش فرعوني', 'خاتم فضة مصاغ يدوياً بنقوش تراثية دقيقة.', 480, null, 10, 'فضة ٩٢٥', 'مقاس قابل للتعديل', 4.7, 8, 21, 'med_jewelry'],
  ['prd_10', 'sel_1', 'cat_4', 'سلة خوص نوبية بألوان طبيعية', 'سلة ضيافة وتخزين مصنوعة من سعف النخيل الطبيعي.', 390, 460, 15, 'خوص نخيل طبيعي', '٣٠ × ٢٢ سم', 4.9, 16, 25, 'med_wicker'],
  ['prd_11', 'sel_2', 'cat_2', 'وسادة ديكور مكرمية بوهيمية', 'غطاء وسادة محبوك يدوياً بخيوط القطن السميك.', 310, null, 8, 'قطن ١٠٠٪', '٤٥ × ٤٥ سم', 4.6, 6, 13, 'med_textiles'],
  ['prd_12', 'sel_3', 'cat_3', 'قرط نحاس مطلي بالذهب وحجر العقيق', 'أقراط خفيفة مصنوعة يدوياً بتصميم عصري مستوحى من الواحات.', 410, 490, 5, 'نحاس وعقيق', '٤ × ٢ سم', 4.8, 10, 14, 'med_jewelry'],
];

const insertProd = db.prepare(`
  INSERT OR IGNORE INTO products
  (id, seller_id, category_id, name, description, price, original_price, stock, material, dimensions, rating, reviews_count, units_sold)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertImg = db.prepare(`
  INSERT OR IGNORE INTO product_images (id, product_id, image_file_id, is_primary, sort_order)
  VALUES (?, ?, ?, 1, 1)
`);

for (const p of extraProducts) {
  insertProd.run(...p.slice(0, 13));
  insertImg.run(`pimg_${p[0]}`, p[0], p[13]);
}

// Extra demo reviews
const insertRev = db.prepare(`
  INSERT OR IGNORE INTO reviews (id, user_id, product_id, rating, comment)
  VALUES (?, ?, ?, ?, ?)
`);
insertRev.run('rev_7', 'usr_10', 'prd_7', 4.9, 'القطعة فخمة جداً والتغليف آمن.');
insertRev.run('rev_8', 'usr_11', 'prd_8', 5.0, 'التطريز اليدوي رائع والألوان ثابتة.');
insertRev.run('rev_9', 'usr_1', 'prd_10', 4.8, 'سلة الخوص أضافت لمسة دافئة للمكان.');

// Extra demo order & broadcast
db.prepare(`
  INSERT OR IGNORE INTO orders
  (id, order_number, customer_id, courier_id, shipping_address, payment_method, subtotal, total_price, platform_commission, courier_fee, courier_request_status, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`).run('ord_1049', '#SNA-1049', 'usr_10', 'cur_2', 'سموحة، الإسكندرية', 'instapay', 910, 910, 91, 55, 'accepted', 'preparing');

db.prepare(`
  INSERT OR IGNORE INTO order_items
  (id, order_id, product_id, seller_id, product_name, unit_price, quantity, line_total, seller_status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`).run('oi_5', 'ord_1049', 'prd_7', 'sel_1', 'إبريق فخار أسواني منقوش يدوياً', 520, 1, 520, 'preparing');

const counts = {
  users: db.prepare('SELECT COUNT(*) AS c FROM users').get().c,
  sellers: db.prepare('SELECT COUNT(*) AS c FROM sellers').get().c,
  couriers: db.prepare('SELECT COUNT(*) AS c FROM couriers').get().c,
  products: db.prepare('SELECT COUNT(*) AS c FROM products').get().c,
  orders: db.prepare('SELECT COUNT(*) AS c FROM orders').get().c,
  offers: db.prepare('SELECT COUNT(*) AS c FROM offers').get().c,
  media_files: db.prepare('SELECT COUNT(*) AS c FROM media_files').get().c,
};

console.log('Seed completed successfully:', counts);
