-- ============================================================================
-- SON'AA | صُنعة — Complete Initial Seed Data
-- ============================================================================

-- 0. MEDIA FILES (Binary BYTEA storage in DB)
INSERT INTO media_files (id, file_name, mime_type, file_size_bytes, file_data) VALUES
  ('med_pottery',   'pottery.svg',          'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#F3EAE0"/></svg>', 'UTF8')),
  ('med_textiles',  'textiles.svg',         'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#F3EAE0"/></svg>', 'UTF8')),
  ('med_jewelry',   'jewelry.svg',          'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#F3EAE0"/></svg>', 'UTF8')),
  ('med_wicker',    'wicker.svg',           'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450"><rect width="600" height="450" fill="#FBF7F2"/></svg>', 'UTF8')),
  ('med_cur_1',     'courier-avatar-1.svg', 'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><circle cx="120" cy="120" r="120" fill="#F3EAE0"/></svg>', 'UTF8')),
  ('med_cur_2',     'courier-avatar-2.svg', 'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><circle cx="120" cy="120" r="120" fill="#EBF3EE"/></svg>', 'UTF8')),
  ('med_cur_3',     'courier-avatar-3.svg', 'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><circle cx="120" cy="120" r="120" fill="#FDF3E7"/></svg>', 'UTF8')),
  ('med_veh_moto',  'vehicle-moto.svg',     'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#FBF7F2"/></svg>', 'UTF8')),
  ('med_veh_car',   'vehicle-car.svg',      'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400"><rect width="600" height="400" fill="#F3EAE0"/></svg>', 'UTF8')),
  ('med_nat_id',    'national-id.svg',      'image/svg+xml', 512, convert_to('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 380"><rect width="600" height="380" fill="#FBF7F2"/></svg>', 'UTF8'));

-- 1. USERS & ADMIN PROFILES
INSERT INTO users (id, name, email, phone, password_hash, role, city, status) VALUES
  ('usr_1',  'نور أحمد',       'noor@sonaa.eg',            '01012345678', '$2b$10$demoHashCustomer1', 'customer', 'المعادي، القاهرة',   'active'),
  ('usr_10', 'كريم محمود',     'karim@example.com',        '01234567890', '$2b$10$demoHashCustomer2', 'customer', 'سموحة، الإسكندرية', 'active'),
  ('usr_11', 'سارة حسن',       'sara@example.com',         '01122334455', '$2b$10$demoHashCustomer3', 'customer', 'الدقي، الجيزة',     'active'),
  ('usr_12', 'حسام الدين',     'hossam@example.com',       '01599887766', '$2b$10$demoHashCustomer4', 'customer', 'المنصورة، الدقهلية', 'blocked'),
  ('usr_2',  'محمود الفخاري',  'mahmoud@fayoumclay.eg',    '01098765432', '$2b$10$demoHashSeller1',   'seller',   'قرية تونس، الفيوم',  'active'),
  ('usr_3',  'سلمى خليل',      'salma@akhmeemloom.eg',     '01122334455', '$2b$10$demoHashSeller2',   'seller',   'أخميم، سوهاج',      'active'),
  ('usr_4',  'ياسمين منصور',   'yasmin@siwasilver.eg',     '01234567890', '$2b$10$demoHashSeller3',   'seller',   'واحة سيوة، مطروح',  'active'),
  ('usr_5',  'إدارة صُنعة',    'admin@sonaa.eg',           '+201000000001','$2b$10$demoHashHeadAdmin', 'admin',    'القاهرة',           'active'),
  ('adm_2',  'ملك فرغلي',      'malak.admin@sonaa.eg',     '01099887766', '$2b$10$demoHashSubAdmin',  'admin',    'القاهرة',           'active'),
  ('usr_c1', 'أحمد سعيد',      'ahmed.courier@sonaa.eg',   '01055667788', '$2b$10$demoHashCourier1',  'courier',  'القاهرة والجيزة',   'active'),
  ('usr_c2', 'مصطفى كامل',     'mostafa.c@sonaa.eg',       '01188776655', '$2b$10$demoHashCourier2',  'courier',  'الإسكندرية',        'active');

INSERT INTO admin_profiles (user_id, admin_level, role_label, created_by) VALUES
  ('usr_5', 'head',  'Head Admin — المدير الرئيسي', NULL),
  ('adm_2', 'admin', 'مشرفة العمليات والطلبات',     'usr_5');

INSERT INTO user_addresses (id, user_id, label, governorate, city, street_address, is_default) VALUES
  ('adr_1', 'usr_1', 'المنزل', 'القاهرة', 'المعادي', 'شارع ٩، تقاطع دجلة', TRUE);

-- 2. SELLERS / WORKSHOPS & SAMPLE IMAGES
INSERT INTO sellers (id, user_id, store_name, owner_name, email, phone, city, specialty, description, logo_file_id, products_count, total_sales, status) VALUES
  ('sel_1', 'usr_2', 'ورشة طين تونس', 'محمود الفخاري', 'mahmoud@fayoumclay.eg', '01098765432', 'قرية تونس، الفيوم', 'الفخار والخزف', 'خزف وفخار يدوي مستوحى من قرية تونس بالفيوم بألوان طبيعية.', 'med_pottery', 24, 14580.00, 'approved'),
  ('sel_2', 'usr_3', 'نول أخميم',     'سلمى خليل',     'salma@akhmeemloom.eg',  '01122334455', 'أخميم، سوهاج',      'النسيج والكروشيه', 'منسوجات قطنية وكروشيه يدوي بتراث صعيد مصر الأصيل.', 'med_textiles', 18, 9840.00, 'approved'),
  ('sel_3', 'usr_4', 'فضة سيوة',      'ياسمين منصور',  'yasmin@siwasilver.eg',  '01234567890', 'واحة سيوة، مطروح',  'الحلي والإكسسوارات', 'حلي ومجوهرات فضية ونحاسية مطروقة يدوياً بنقوش واحات مصر.', 'med_jewelry', 31, 18200.00, 'approved'),
  ('sel_4', NULL,    'خوص أسوان',     'حسن النوبي',    'hassan@aswan.eg',       '01033445566', 'أسوان',             'الخوص والمكرمية', 'ورشة متخصصة في صناعة سلال الخوص الطبيعي وأطباق النخيل بألوان نوبية تقليدية.', 'med_wicker', 0, 0.00, 'pending');

INSERT INTO seller_sample_images (id, seller_id, image_file_id, caption, sort_order) VALUES
  ('ssi_1', 'sel_1', 'med_pottery',  'مزهرية طين الفيوم', 1),
  ('ssi_2', 'sel_2', 'med_textiles', 'نسيج أخميم اليدوي', 1),
  ('ssi_3', 'sel_3', 'med_jewelry',  'فضة ونحاس سيوة',   1),
  ('ssi_4', 'sel_4', 'med_wicker',   'سلال خوص أسوان',   1);

-- 3. COURIERS
INSERT INTO couriers (id, user_id, name, email, phone, city, vehicle_type, national_id, avatar_file_id, vehicle_image_file_id, national_id_file_id, trips_count, status) VALUES
  ('cur_1', 'usr_c1', 'أحمد سعيد',  'ahmed.courier@sonaa.eg', '01055667788', 'القاهرة والجيزة', 'دراجة نارية',           '29504120101122', 'med_cur_1', 'med_veh_moto', 'med_nat_id', 42, 'approved'),
  ('cur_2', 'usr_c2', 'مصطفى كامل', 'mostafa.c@sonaa.eg',     '01188776655', 'الإسكندرية',      'سيارة ملاكي',           '29309210203344', 'med_cur_2', 'med_veh_car',  'med_nat_id', 19, 'approved'),
  ('cur_3', NULL,     'عمر طارق',   'omar.c@sonaa.eg',        '01244556677', 'الفيوم',          'دراجة نارية (موتوسيكل)','29908150104567', 'med_cur_3', 'med_veh_moto', 'med_nat_id', 0,  'pending');

-- 4. CATEGORIES
INSERT INTO categories (id, name, slug, description, image_file_id, product_count, display_order) VALUES
  ('cat_1', 'الفخار والخزف',     'pottery',  'أواني ومزهريات فخارية وخزفية مشكّلة يدوياً', 'med_pottery',  24, 1),
  ('cat_2', 'النسيج والكروشيه',  'textiles', 'منسوجات قطنية وأعمال كروشيه يدوية',         'med_textiles', 18, 2),
  ('cat_3', 'الحلي والإكسسوارات','jewelry',  'فضة ونحاس مطروق وأحجار طبيعية',            'med_jewelry',  31, 3),
  ('cat_4', 'الخوص والمكرمية',   'wicker',   'سلال خوص طبيعي وديكورات مكرمية',            'med_wicker',   12, 4);

-- 5. PRODUCTS & IMAGES
INSERT INTO products (id, seller_id, category_id, name, description, price, original_price, stock, material, dimensions, rating, reviews_count, units_sold) VALUES
  ('prd_1', 'sel_1', 'cat_1', 'مزهرية طين الفيوم المزججة',           'مزهرية فخارية مشكّلة على عجلة الخزاف ومطلية بطبقة تزجيج دافئة.', 780.00, 920.00,  7,  'طين أسواني',   '٢٨ × ١٤ سم', 4.9, 12, 22),
  ('prd_2', 'sel_2', 'cat_2', 'شال قطن أخميم منسوج يدوياً',         'شال خفيف منسوج على النول الخشبي التقليدي من القطن المصري.',     460.00, NULL,    12, 'قطن طبيعي',    '١٢٠ × ٨٠ سم', 4.8, 9,  24),
  ('prd_3', 'sel_3', 'cat_3', 'سوار نحاس مطروق بنقش سيوة',           'سوار يدوي من النحاس الأصفر المطروق مع نقوش هندسية سيوية.',       340.00, 420.00,  2,  'نحاس مطروق',   '٣٥ × ٢٢ سم', 4.7, 7,  15),
  ('prd_4', 'sel_1', 'cat_1', 'طقم أكواب قهوة خزفية (٤ قطع)',        'أربعة أكواب قهوة مصنوعة يدوياً من الخزف الحراري.',              890.00, 1050.00, 5,  'خزف حراري',    '٨ × ٧ سم',   5.0, 14, 16),
  ('prd_5', 'sel_2', 'cat_2', 'حقيبة كروشيه صيفية بخيوط طبيعية',     'حقيبة يد محبوكة بالكروشيه من خيوط الكتان والقطن الطبيعي.',      750.00, NULL,    4,  'كتان وقطن',    '٣٢ × ٢٦ سم', 4.6, 5,  11),
  ('prd_6', 'sel_3', 'cat_3', 'قلادة فضة عيار ٩٢٥ بحجر الفيروز',     'قلادة فضية مصاغة يدوياً مرصعة بحجر الفيروز السيناوي الطبيعي.',  950.00, NULL,    6,  'فضة ٩٢٥',      '٤٥ سم',      4.9, 18, 28);

INSERT INTO product_images (id, product_id, image_file_id, is_primary, sort_order) VALUES
  ('pimg_1', 'prd_1', 'med_pottery',  TRUE, 1),
  ('pimg_2', 'prd_2', 'med_textiles', TRUE, 1),
  ('pimg_3', 'prd_3', 'med_jewelry',  TRUE, 1),
  ('pimg_4', 'prd_4', 'med_pottery',  TRUE, 1),
  ('pimg_5', 'prd_5', 'med_textiles', TRUE, 1),
  ('pimg_6', 'prd_6', 'med_jewelry',  TRUE, 1);

-- 6. REVIEWS, CART & WISHLIST
INSERT INTO reviews (id, user_id, product_id, rating, comment) VALUES
  ('rev_1', 'usr_1', 'prd_1', 4.9, 'تغليف ممتاز وتفاصيل الخزف أجمل على الطبيعة بكثير.'),
  ('rev_2', 'usr_1', 'prd_2', 4.8, 'خامة القطن ناعمة جداً والألوان متناسقة.'),
  ('rev_4', 'usr_1', 'prd_4', 5.0, 'الأكواب تحفة فنية على سفرة القهوة.');

INSERT INTO cart_items (id, user_id, product_id, quantity) VALUES
  ('crt_1', 'usr_1', 'prd_1', 1),
  ('crt_2', 'usr_1', 'prd_3', 1);

INSERT INTO wishlist_items (user_id, product_id) VALUES
  ('usr_1', 'prd_2');

-- 7. OFFERS / COUPONS (WITH LIMITED USAGE COUNTS)
INSERT INTO offers (id, code, discount_label, discount_type, discount_value, usage_count, max_uses, active) VALUES
  ('off_1', 'SONAA10',    '١٠٪ خصم',          'percentage', 10, 34, 100, TRUE),
  ('off_2', 'FIRST20',    '٢٠٪ لأول طلب',     'percentage', 20, 18, 50,  TRUE),
  ('off_3', 'HANDMADE50', '٥٠ ج.م خصم فوري', 'fixed',      50, 20, 20,  FALSE);

-- 8. ORDERS & ORDER ITEMS
INSERT INTO orders (id, order_number, customer_id, courier_id, shipping_address, payment_method, subtotal, shipping_fee, discount_amount, total_price, platform_commission, courier_fee, courier_request_status, status) VALUES
  ('ord_1048', '#SNA-1048', 'usr_1',  'cur_1', 'المعادي، القاهرة',   'cash_on_delivery', 780.00,  0.00, 0.00, 780.00,  78.00,  50.00, 'pending',  'pending'),
  ('ord_1047', '#SNA-1047', 'usr_10', 'cur_1', 'سموحة، الإسكندرية', 'card',             1780.00, 0.00, 0.00, 1780.00, 178.00, 70.00, 'accepted', 'shipping'),
  ('ord_1044', '#SNA-1044', 'usr_11', 'cur_2', 'الدقي، الجيزة',     'cash_on_delivery', 620.00,  0.00, 0.00, 620.00,  62.00,  60.00, 'accepted', 'delivered'),
  ('ord_1041', '#SNA-1041', 'usr_1',  'cur_1', 'المعادي، القاهرة',   'card',             1400.00, 0.00, 0.00, 1400.00, 140.00, 65.00, 'accepted', 'delivered');

INSERT INTO order_items (id, order_id, product_id, seller_id, product_name, unit_price, quantity, line_total, seller_status) VALUES
  ('oi_1', 'ord_1048', 'prd_1', 'sel_1', 'مزهرية طين الفيوم المزججة',       780.00, 1, 780.00,  'pending'),
  ('oi_2', 'ord_1047', 'prd_4', 'sel_1', 'طقم أكواب قهوة خزفية (٤ قطع)',    890.00, 2, 1780.00, 'handed_to_courier'),
  ('oi_3', 'ord_1044', 'prd_3', 'sel_3', 'سوار نحاس مطروق بنقش سيوة',       310.00, 2, 620.00,  'delivered'),
  ('oi_4', 'ord_1041', 'prd_5', 'sel_2', 'حقيبة كروشيه صيفية بخيوط طبيعية', 700.00, 2, 1400.00, 'delivered');

-- 9. PLATFORM SETTLEMENTS & FULL FINANCIAL LEDGER
INSERT INTO seller_settlements (id, seller_id, period_label, orders_count, total_sales, commission_rate, commission_due, paid_amount, status, payment_method, reference_code, paid_at) VALUES
  ('stl_s1', 'sel_1', 'نوفمبر ٢٠٢٦', 14, 14580.00, 10.00, 1458.00, 1458.00, 'paid',    'تحويل بنكي',    'TXN-88412', '2026-11-25 13:30:00+02'),
  ('stl_s2', 'sel_2', 'نوفمبر ٢٠٢٦', 9,  9840.00,  10.00, 984.00,  0.00,    'unpaid',  NULL,            'INV-90214', NULL),
  ('stl_s3', 'sel_3', 'نوفمبر ٢٠٢٦', 18, 18200.00, 10.00, 1820.00, 1000.00, 'partial', 'فودافون كاش',   'VFC-44109', '2026-11-20 11:00:00+02');

INSERT INTO courier_settlements (id, courier_id, period_label, deliveries_count, total_delivery_fees, platform_rate, commission_due, paid_amount, status, payment_method, reference_code, paid_at) VALUES
  ('stl_c1', 'cur_1', 'نوفمبر ٢٠٢٦', 42, 2940.00, 15.00, 441.00, 441.00, 'paid',   'إنستاباي', 'IPA-55320', '2026-11-26 16:15:00+02'),
  ('stl_c2', 'cur_2', 'نوفمبر ٢٠٢٦', 19, 1330.00, 15.00, 200.00, 0.00,   'unpaid', NULL,       'INV-77105', NULL);

INSERT INTO financial_logs (id, reference_code, party_type, party_id, party_name, description, gross_amount, platform_share, payment_method, status) VALUES
  ('log_1', 'IPA-55320', 'courier', 'cur_1', 'أحمد سعيد',       'سداد نسبة المنصة (١٥٪) عن ٤٢ توصيلة',                  2940.00,  441.00,  'إنستاباي',    'paid'),
  ('log_2', 'TXN-88412', 'seller',  'sel_1', 'ورشة طين تونس',   'سداد عمولة المنصة (١٠٪) عن مبيعات نوفمبر',            14580.00, 1458.00, 'تحويل بنكي',  'paid'),
  ('log_3', 'VFC-44109', 'seller',  'sel_3', 'فضة سيوة',        'دفعة جزئية من عمولة المنصة (متبقي ٨٢٠ ج.م)',          18200.00, 1000.00, 'فودافون كاش', 'partial'),
  ('log_4', 'INV-90214', 'seller',  'sel_2', 'نول أخميم',       'مستحق عمولة المنصة (١٠٪) — بانتظار التحصيل',          9840.00,  984.00,  NULL,          'unpaid'),
  ('log_5', 'INV-77105', 'courier', 'cur_2', 'مصطفى كامل',      'مستحق نسبة المنصة (١٥٪) عن ١٩ توصيلة — بانتظار التحصيل', 1330.00,  200.00,  NULL,          'unpaid');

-- 10. COMPLAINTS & NOTIFICATIONS
INSERT INTO complaints (id, sender_id, sender_name, sender_role, type, order_id, order_number, message, status) VALUES
  ('cmp_1', 'usr_1', 'نور أحمد',       'عميل', 'شكوى بخصوص طلب', 'ord_1048', '#SNA-1048', 'تأخر تأكيد الطلب من الورشة لأكثر من ٢٤ ساعة.', 'open'),
  ('cmp_2', 'usr_2', 'ورشة طين تونس', 'بائع', 'استفسار مالي',   'ord_1041', '#SNA-1041', 'متى يتم تحويل مستحقات الطلب المكتمل؟',         'resolved');

INSERT INTO admin_broadcasts (id, target_audience, title, message, sent_by) VALUES
  ('snt_1', 'الجميع', 'تحديث رسوم الشحن المجاني', 'الشحن المجاني متاح الآن للطلبات فوق ١٥٠٠ ج.م.', 'usr_5');

INSERT INTO notifications (id, user_id, portal, title, message, type) VALUES
  ('ntf_1', 'usr_1',  'customer', 'تم تحديث حالة طلبك', 'طلبك #SNA-1047 قيد الشحن حالياً مع المندوب أحمد سعيد.', 'order'),
  ('ntf_2', 'usr_2',  'seller',   'طلب جديد لورشتك',    'وصلك طلب جديد #SNA-1048 بقيمة ٧٨٠ ج.م.',                'order'),
  ('ntf_3', 'usr_c1', 'courier',  'طلب توصيل جديد',     'يوجد طلب توصيل جديد #SNA-1048 من المعادي.',            'delivery');
