# توثيق جداول وحقول قاعدة البيانات الكامل — منصة صُنعة | SON'AA

يحتوي هذا الملف على **كافة الجداول (22 جدولاً)** و**جميع الحقول (Fields / Columns)** وأنواع البيانات والقيود والعلاقات الخاصة بقاعدة بيانات المنصة كما هي معرفة في [schema.sql](file:///w:/Sonna/database/schema.sql).

---

## ٠. تخزين الصور والملفات ثنائياً داخل قاعدة البيانات (`BYTEA`)

### 0.1 جدول `media_files` (الصور والملفات المخزنة بالقاعدة)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | المعرّف الفريد للملف / الصورة |
| `file_name` | `VARCHAR(255)` | `NOT NULL` | اسم الملف الأصلي |
| `mime_type` | `VARCHAR(80)` | `NOT NULL` | نوع الملف (`image/jpeg`, `image/png`, `image/webp`, `image/svg+xml`) |
| `file_size_bytes` | `INTEGER` | `NOT NULL`, `CHECK (file_size_bytes > 0)` | حجم الصورة بالبايت |
| `file_data` | `BYTEA` | `NOT NULL` | البيانات الثنائية الفعلية للصورة مخزنة داخل قاعدة البيانات |
| `checksum_sha256` | `VARCHAR(64)` | — | بصمة التحقق لمنع التكرار |
| `uploaded_by` | `VARCHAR(40)` | — | معرّف المستخدم الذي رفع الصورة |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الرفع |

---

## ١. المستخدمون والصلاحيات والعناوين

### 1.1 جدول `users` (المستخدمون)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | المعرّف الفريد للمستخدم |
| `name` | `VARCHAR(120)` | `NOT NULL` | الاسم الكامل |
| `email` | `VARCHAR(160)` | `NOT NULL UNIQUE` | البريد الإلكتروني |
| `phone` | `VARCHAR(30)` | — | رقم الهاتف |
| `password_hash` | `TEXT` | `NOT NULL` | كلمة المرور المشفّرة |
| `role` | `VARCHAR(20)` | `NOT NULL`, `IN ('customer', 'seller', 'courier', 'admin')` | نوع الحساب |
| `avatar_file_id` | `VARCHAR(40)` | `REFERENCES media_files(id) ON DELETE SET NULL` | معرّف الصورة الشخصية المخزنة بـ `media_files` |
| `city` | `VARCHAR(120)` | — | المدينة / المنطقة |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'active'`, `IN ('active', 'pending', 'blocked', 'suspended')` | حالة الحساب |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإنشاء |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ آخر تحديث |

### 1.2 جدول `admin_profiles` (ملفات الأدمن والصلاحيات)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `user_id` | `VARCHAR(40)` | `PRIMARY KEY`, `REFERENCES users(id) ON DELETE CASCADE` | معرّف المستخدم الأدمن |
| `admin_level` | `VARCHAR(16)` | `NOT NULL DEFAULT 'admin'`, `IN ('head', 'admin')` | مستوى الصلاحية (`head` للمدير الرئيسي فقط) |
| `role_label` | `VARCHAR(120)` | `NOT NULL DEFAULT 'أدمن منصة'` | المسمى الوظيفي |
| `created_by` | `VARCHAR(40)` | `REFERENCES users(id) ON DELETE SET NULL` | معرّف الـ Head Admin الذي أنشأ الحساب |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإضافة |

### 1.3 جدول `user_addresses` (عناوين الشحن)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف العنوان |
| `user_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | معرّف العميل |
| `label` | `VARCHAR(60)` | `NOT NULL DEFAULT 'المنزل'` | تصنيف العنوان (المنزل، العمل...) |
| `governorate` | `VARCHAR(80)` | `NOT NULL` | المحافظة |
| `city` | `VARCHAR(80)` | `NOT NULL` | المدينة / الحي |
| `street_address` | `TEXT` | `NOT NULL` | اسم الشارع والتفاصيل |
| `building_no` | `VARCHAR(30)` | — | رقم العقار |
| `floor_no` | `VARCHAR(20)` | — | رقم الطابق |
| `apartment_no` | `VARCHAR(20)` | — | رقم الشقة |
| `notes` | `TEXT` | — | علامات مميزة أو ملاحظات |
| `is_default` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | هل هو العنوان الافتراضي |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإضافة |

---

## ٢. الورش والبائعون وطلبات التسجيل

### 2.1 جدول `sellers` (الورش والحرفيون)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الورشة |
| `user_id` | `VARCHAR(40)` | `UNIQUE`, `REFERENCES users(id) ON DELETE SET NULL` | حساب المستخدم المرتبط |
| `store_name` | `VARCHAR(140)` | `NOT NULL` | اسم الورشة / المتجر |
| `owner_name` | `VARCHAR(120)` | `NOT NULL` | اسم صاحب الورشة |
| `email` | `VARCHAR(160)` | `NOT NULL UNIQUE` | البريد الإلكتروني للورشة |
| `phone` | `VARCHAR(30)` | `NOT NULL` | رقم هاتف التواصل |
| `city` | `VARCHAR(120)` | `NOT NULL` | المدينة / المحافظة |
| `specialty` | `VARCHAR(120)` | `NOT NULL` | التخصص الحرفي |
| `description` | `TEXT` | — | نبذة ووصف الورشة |
| `logo_file_id` | `VARCHAR(40)` | `REFERENCES media_files(id) ON DELETE SET NULL` | معرّف شعار الورشة المخزن بـ `media_files` |
| `cover_file_id` | `VARCHAR(40)` | `REFERENCES media_files(id) ON DELETE SET NULL` | معرّف صورة الغلاف المخزنة بـ `media_files` |
| `commission_rate` | `NUMERIC(5,2)` | `NOT NULL DEFAULT 10.00` | نسبة عمولة المنصة (%) |
| `rating` | `NUMERIC(3,2)` | `NOT NULL DEFAULT 0.00` | متوسط التقييم |
| `products_count` | `INTEGER` | `NOT NULL DEFAULT 0` | عدد المنتجات |
| `total_sales` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | إجمالي المبيعات |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'pending'`, `IN ('pending', 'approved', 'blocked')` | حالة الاعتماد |
| `submitted_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ تقديم الطلب |
| `approved_at` | `TIMESTAMPTZ` | — | تاريخ الموافقة والتفعيل |

### 2.2 جدول `seller_sample_images` (صور أعمال الورشة المرفقة)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الصورة |
| `seller_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES sellers(id) ON DELETE CASCADE` | معرّف الورشة |
| `image_file_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES media_files(id) ON DELETE CASCADE` | معرّف صورة العمل الحرفي المخزنة بـ `media_files` |
| `caption` | `VARCHAR(160)` | — | وصف مختصر للصورة |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` | ترتيب العرض |

---

## ٣. المندوبون ووثائق التحقق

### 3.1 جدول `couriers` (مندوبو التوصيل)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف المندوب |
| `user_id` | `VARCHAR(40)` | `UNIQUE`, `REFERENCES users(id) ON DELETE SET NULL` | حساب المستخدم المرتبط |
| `name` | `VARCHAR(120)` | `NOT NULL` | اسم المندوب |
| `email` | `VARCHAR(160)` | `NOT NULL UNIQUE` | البريد الإلكتروني |
| `phone` | `VARCHAR(30)` | `NOT NULL` | رقم الهاتف |
| `city` | `VARCHAR(120)` | `NOT NULL` | نطاق / منطقة التوصيل |
| `vehicle_type` | `VARCHAR(80)` | `NOT NULL` | نوع وسيلة التوصيل |
| `national_id` | `VARCHAR(30)` | — | الرقم القومي |
| `avatar_file_id` | `VARCHAR(40)` | `REFERENCES media_files(id) ON DELETE SET NULL` | معرّف الصورة الشخصية للمندوب بـ `media_files` |
| `vehicle_image_file_id` | `VARCHAR(40)` | `REFERENCES media_files(id) ON DELETE SET NULL` | معرّف صورة وسيلة التوصيل بـ `media_files` |
| `national_id_file_id` | `VARCHAR(40)` | `REFERENCES media_files(id) ON DELETE SET NULL` | معرّف صورة البطاقة الشخصية بـ `media_files` |
| `platform_fee_rate` | `NUMERIC(5,2)` | `NOT NULL DEFAULT 15.00` | نسبة المنصة من التوصيل (%) |
| `rating` | `NUMERIC(3,2)` | `NOT NULL DEFAULT 5.00` | تقييم المندوب |
| `trips_count` | `INTEGER` | `NOT NULL DEFAULT 0` | عدد التوصيلات المكتملة |
| `is_available` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | هل المندوب متاح لاستلام طلبات |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'pending'`, `IN ('pending', 'approved', 'blocked')` | حالة الاعتماد |
| `submitted_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ تقديم الطلب |
| `approved_at` | `TIMESTAMPTZ` | — | تاريخ الموافقة |

---

## ٤. الفئات والمنتجات والتقييمات

### 4.1 جدول `categories` (التصنيفات والفئات)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الفئة |
| `parent_id` | `VARCHAR(40)` | `REFERENCES categories(id) ON DELETE SET NULL` | الفئة الأب (للتصنيفات الفرعية) |
| `name` | `VARCHAR(100)` | `NOT NULL` | اسم الفئة |
| `slug` | `VARCHAR(100)` | `NOT NULL UNIQUE` | المعرّف النصي للرابط |
| `description` | `TEXT` | — | وصف الفئة |
| `image_file_id` | `VARCHAR(40)` | `REFERENCES media_files(id) ON DELETE SET NULL` | معرّف صورة الفئة المخزنة بـ `media_files` |
| `product_count` | `INTEGER` | `NOT NULL DEFAULT 0` | عدد المنتجات |
| `display_order` | `INTEGER` | `NOT NULL DEFAULT 0` | ترتيب الظهور |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | حالة التفعيل |

### 4.2 جدول `products` (المنتجات الحرفية)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف المنتج |
| `seller_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES sellers(id) ON DELETE CASCADE` | معرّف الورشة المالكة |
| `category_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES categories(id) ON DELETE RESTRICT` | معرّف الفئة |
| `name` | `VARCHAR(180)` | `NOT NULL` | اسم المنتج |
| `description` | `TEXT` | — | وصف المنتج |
| `price` | `NUMERIC(10,2)` | `NOT NULL`, `CHECK (price >= 0)` | السعر الحالي |
| `original_price` | `NUMERIC(10,2)` | `CHECK (original_price IS NULL OR original_price >= price)` | السعر قبل الخصم |
| `stock` | `INTEGER` | `NOT NULL DEFAULT 0`, `CHECK (stock >= 0)` | الكمية المتاحة بالمخزون |
| `material` | `VARCHAR(100)` | — | الخامة الأساسية |
| `dimensions` | `VARCHAR(100)` | — | المقاسات والأبعاد |
| `rating` | `NUMERIC(3,2)` | `NOT NULL DEFAULT 0.00` | متوسط التقييم |
| `reviews_count` | `INTEGER` | `NOT NULL DEFAULT 0` | عدد التقييمات |
| `units_sold` | `INTEGER` | `NOT NULL DEFAULT 0` | عدد القطع المباعة (للأكثر مبيعاً) |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'active'`, `IN ('active', 'inactive', 'archived')` | حالة العرض |
| `approval_status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'approved'`, `IN ('pending', 'approved', 'rejected')` | حالة موافقة الإدارة |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإضافة |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ آخر تحديث |

### 4.3 جدول `product_images` (صور المنتجات)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الصورة |
| `product_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES products(id) ON DELETE CASCADE` | معرّف المنتج |
| `image_file_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES media_files(id) ON DELETE CASCADE` | معرّف صورة المنتج المخزنة بـ `media_files` |
| `is_primary` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | هل هي الصورة الرئيسية |
| `sort_order` | `INTEGER` | `NOT NULL DEFAULT 0` | ترتيب الصورة |

### 4.4 جدول `reviews` (التقييمات والمراجعات)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف التقييم |
| `user_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | معرّف العميل المقيّم |
| `product_id` | `VARCHAR(40)` | `REFERENCES products(id) ON DELETE CASCADE` | معرّف المنتج (إن وجد) |
| `seller_id` | `VARCHAR(40)` | `REFERENCES sellers(id) ON DELETE CASCADE` | معرّف الورشة (إن وجد) |
| `rating` | `NUMERIC(2,1)` | `NOT NULL`, `CHECK (rating >= 1 AND rating <= 5)` | التقييم من ١ إلى ٥ |
| `comment` | `TEXT` | `NOT NULL` | نص المراجعة |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ التقييم |

---

## ٥. التسوق، المفضلة، المقارنة، وأكواد الخصم

### 5.1 جدول `cart_items` (عناصر سلة المشتريات)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف العنصر بالسلة |
| `user_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | معرّف العميل |
| `product_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES products(id) ON DELETE CASCADE` | معرّف المنتج |
| `quantity` | `INTEGER` | `NOT NULL DEFAULT 1`, `CHECK (quantity > 0)` | الكمية |
| `added_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإضافة |

### 5.2 جدول `wishlist_items` (المفضلة)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `user_id` | `VARCHAR(40)` | `PRIMARY KEY (part)`, `REFERENCES users(id) ON DELETE CASCADE` | معرّف العميل |
| `product_id` | `VARCHAR(40)` | `PRIMARY KEY (part)`, `REFERENCES products(id) ON DELETE CASCADE` | معرّف المنتج |
| `added_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الحفظ |

### 5.3 جدول `compare_items` (قائمة المقارنة)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `user_id` | `VARCHAR(40)` | `PRIMARY KEY (part)`, `REFERENCES users(id) ON DELETE CASCADE` | معرّف العميل |
| `product_id` | `VARCHAR(40)` | `PRIMARY KEY (part)`, `REFERENCES products(id) ON DELETE CASCADE` | معرّف المنتج |
| `added_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإضافة للمقارنة |

### 5.4 جدول `offers` (العروض وأكواد الخصم)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الكوبون |
| `code` | `VARCHAR(40)` | `NOT NULL UNIQUE` | كود الخصم |
| `discount_label` | `VARCHAR(140)` | `NOT NULL` | وصف الخصم للعرض |
| `discount_type` | `VARCHAR(20)` | `NOT NULL DEFAULT 'percentage'`, `IN ('percentage', 'fixed')` | نوع الخصم (نسبة أو مبلغ ثابت) |
| `discount_value` | `NUMERIC(10,2)` | `NOT NULL DEFAULT 0` | قيمة الخصم |
| `min_order_amount` | `NUMERIC(10,2)` | `NOT NULL DEFAULT 0` | الحد الأدنى للطلب |
| `usage_count` | `INTEGER` | `NOT NULL DEFAULT 0`, `CHECK (usage_count >= 0)` | عدد مرات الاستخدام الفعلي |
| `max_uses` | `INTEGER` | `CHECK (max_uses IS NULL OR max_uses > 0)` | الحد الأقصى للاستخدام (`NULL` = مفتوح) |
| `active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | حالة التفعيل |
| `starts_at` | `TIMESTAMPTZ` | — | تاريخ بداية العرض |
| `expires_at` | `TIMESTAMPTZ` | — | تاريخ انتهاء العرض |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإنشاء |

### 5.5 جدول `coupon_usages` (سجل استخدام الكوبونات)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف عملية الاستخدام |
| `offer_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES offers(id) ON DELETE CASCADE` | معرّف الكوبون |
| `user_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES users(id) ON DELETE CASCADE` | معرّف العميل المستخدم |
| `order_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES orders(id) ON DELETE CASCADE` | معرّف الطلب |
| `discount_saved` | `NUMERIC(10,2)` | `NOT NULL DEFAULT 0` | قيمة الخصم المطبّق |
| `used_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | وقت الاستخدام |

---

## ٦. الطلبات والتوصيل وتتبع الحالات

### 6.1 جدول `orders` (الطلبات)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | المعرّف الفريد للطلب |
| `order_number` | `VARCHAR(30)` | `NOT NULL UNIQUE` | رقم الطلب (`#SNA-...`) |
| `customer_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES users(id) ON DELETE RESTRICT` | معرّف العميل |
| `courier_id` | `VARCHAR(40)` | `REFERENCES couriers(id) ON DELETE SET NULL` | معرّف المندوب المعيّن |
| `offer_id` | `VARCHAR(40)` | `REFERENCES offers(id) ON DELETE SET NULL` | معرّف الكوبون المستخدم |
| `coupon_code` | `VARCHAR(40)` | — | نص كود الخصم المستخدم |
| `shipping_address` | `TEXT` | `NOT NULL` | عنوان التوصيل |
| `customer_phone` | `VARCHAR(30)` | — | هاتف العميل للتوصيل |
| `payment_method` | `VARCHAR(30)` | `NOT NULL`, `IN ('cash_on_delivery', 'card', 'wallet', 'instapay')` | وسيلة الدفع |
| `subtotal` | `NUMERIC(12,2)` | `NOT NULL` | المجموع الفرعي للمنتجات |
| `shipping_fee` | `NUMERIC(10,2)` | `NOT NULL DEFAULT 0.00` | رسوم الشحن |
| `discount_amount` | `NUMERIC(10,2)` | `NOT NULL DEFAULT 0.00` | قيمة الخصم |
| `total_price` | `NUMERIC(12,2)` | `NOT NULL` | الإجمالي النهائي |
| `platform_commission` | `NUMERIC(10,2)` | `NOT NULL DEFAULT 0.00` | عمولة المنصة |
| `courier_fee` | `NUMERIC(10,2)` | `NOT NULL DEFAULT 0.00` | أرباح/أجرة المندوب |
| `courier_request_status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'pending'`, `IN ('pending', 'accepted', 'rejected')` | قرار المندوب (معلق / موافق / مرفوض) |
| `status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'pending'`, `IN ('pending', 'approved', 'preparing', 'ready_for_pickup', 'shipping', 'delivered', 'cancelled')` | حالة الطلب الحالية |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ إنشاء الطلب |
| `delivered_at` | `TIMESTAMPTZ` | — | تاريخ التسليم |

### 6.2 جدول `order_items` (تفاصيل منتجات الطلب)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف البند |
| `order_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES orders(id) ON DELETE CASCADE` | معرّف الطلب |
| `product_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES products(id) ON DELETE RESTRICT` | معرّف المنتج |
| `seller_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES sellers(id) ON DELETE RESTRICT` | معرّف الورشة |
| `product_name` | `VARCHAR(180)` | `NOT NULL` | اسم المنتج وقت الطلب |
| `unit_price` | `NUMERIC(10,2)` | `NOT NULL` | سعر الوحدة وقت الطلب |
| `quantity` | `INTEGER` | `NOT NULL`, `CHECK (quantity > 0)` | الكمية |
| `line_total` | `NUMERIC(12,2)` | `NOT NULL` | إجمالي البند |
| `seller_status` | `VARCHAR(30)` | `NOT NULL DEFAULT 'pending'`, `IN ('pending', 'preparing', 'ready_for_pickup', 'handed_to_courier', 'delivered', 'cancelled')` | حالة تجهيز الورشة لهذا البند |

### 6.3 جدول `order_status_history` (سجل تغييرات حالة الطلب)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف السجل |
| `order_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES orders(id) ON DELETE CASCADE` | معرّف الطلب |
| `status` | `VARCHAR(30)` | `NOT NULL` | الحالة المسجلة |
| `note` | `TEXT` | — | ملاحظة التحديث |
| `changed_by` | `VARCHAR(40)` | `REFERENCES users(id) ON DELETE SET NULL` | من قام بالتحديث |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | وقت التحديث |

---

## ٧. الأرباح، التسويات، والسجلات المالية

### 7.1 جدول `seller_settlements` (تحصيل نسبة المنصة من الورش)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف التسوية |
| `seller_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES sellers(id) ON DELETE CASCADE` | معرّف الورشة |
| `period_label` | `VARCHAR(60)` | `NOT NULL` | الفترة المحاسبية (مثال: نوفمبر ٢٠٢٦) |
| `orders_count` | `INTEGER` | `NOT NULL DEFAULT 0` | عدد الطلبات |
| `total_sales` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | إجمالي المبيعات |
| `commission_rate` | `NUMERIC(5,2)` | `NOT NULL DEFAULT 10.00` | نسبة المنصة (%) |
| `commission_due` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | المبلغ المستحق للمنصة |
| `paid_amount` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | المبلغ المدفوع فعلياً |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'unpaid'`, `IN ('paid', 'partial', 'unpaid')` | حالة السداد |
| `payment_method` | `VARCHAR(60)` | — | وسيلة الدفع |
| `reference_code` | `VARCHAR(50)` | — | رقم المرجع / الإيصال |
| `paid_at` | `TIMESTAMPTZ` | — | تاريخ السداد |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإنشاء |

### 7.2 جدول `courier_settlements` (تحصيل نسبة المنصة من المندوبين)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف التسوية |
| `courier_id` | `VARCHAR(40)` | `NOT NULL`, `REFERENCES couriers(id) ON DELETE CASCADE` | معرّف المندوب |
| `period_label` | `VARCHAR(60)` | `NOT NULL` | الفترة المحاسبية |
| `deliveries_count` | `INTEGER` | `NOT NULL DEFAULT 0` | عدد التوصيلات |
| `total_delivery_fees` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | إجمالي رسوم التوصيل |
| `platform_rate` | `NUMERIC(5,2)` | `NOT NULL DEFAULT 15.00` | نسبة المنصة (%) |
| `commission_due` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | المستحق للمنصة |
| `paid_amount` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | المدفوع فعلياً |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'unpaid'`, `IN ('paid', 'partial', 'unpaid')` | حالة السداد |
| `payment_method` | `VARCHAR(60)` | — | وسيلة الدفع |
| `reference_code` | `VARCHAR(50)` | — | رقم المرجع / الإيصال |
| `paid_at` | `TIMESTAMPTZ` | — | تاريخ السداد |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإنشاء |

### 7.3 جدول `financial_logs` (سجل العمليات المالية الكامل)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف القيد المالي |
| `reference_code` | `VARCHAR(50)` | `NOT NULL` | رقم المرجع |
| `party_type` | `VARCHAR(20)` | `NOT NULL`, `IN ('seller', 'courier', 'order')` | نوع الطرف |
| `party_id` | `VARCHAR(40)` | `NOT NULL` | معرّف الطرف |
| `party_name` | `VARCHAR(140)` | `NOT NULL` | اسم الورشة أو المندوب |
| `description` | `TEXT` | `NOT NULL` | بيان العملية |
| `gross_amount` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | المبلغ الإجمالي |
| `platform_share` | `NUMERIC(12,2)` | `NOT NULL DEFAULT 0.00` | حصة المنصة |
| `payment_method` | `VARCHAR(60)` | — | وسيلة الدفع |
| `status` | `VARCHAR(20)` | `NOT NULL`, `IN ('paid', 'partial', 'unpaid')` | حالة التحصيل |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ ووقت القيد |

---

## ٨. الشكاوى، الإشعارات، والرسائل

### 8.1 جدول `complaints` (الشكاوى والدعم الفني)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الشكوى |
| `sender_id` | `VARCHAR(40)` | `REFERENCES users(id) ON DELETE SET NULL` | معرّف المرسل |
| `sender_name` | `VARCHAR(120)` | `NOT NULL` | اسم المرسل |
| `sender_role` | `VARCHAR(20)` | `NOT NULL`, `IN ('عميل', 'بائع', 'مندوب')` | صفة المرسل |
| `type` | `VARCHAR(80)` | `NOT NULL` | نوع الشكوى أو الاستفسار |
| `order_id` | `VARCHAR(40)` | `REFERENCES orders(id) ON DELETE SET NULL` | معرّف الطلب المرتبط |
| `order_number` | `VARCHAR(30)` | — | رقم الطلب المرتبط |
| `message` | `TEXT` | `NOT NULL` | نص الشكوى |
| `admin_reply` | `TEXT` | — | رد الإدارة |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'open'`, `IN ('open', 'in_progress', 'resolved')` | حالة الشكوى |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإرسال |
| `resolved_at` | `TIMESTAMPTZ` | — | تاريخ الحل |

### 8.2 جدول `notifications` (الإشعارات الفردية)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الإشعار |
| `user_id` | `VARCHAR(40)` | `REFERENCES users(id) ON DELETE CASCADE` | معرّف المستلم |
| `portal` | `VARCHAR(20)` | `NOT NULL`, `IN ('customer', 'seller', 'courier', 'admin')` | البوابة الموجه إليها |
| `title` | `VARCHAR(160)` | `NOT NULL` | عنوان الإشعار |
| `message` | `TEXT` | `NOT NULL` | محتوى الإشعار |
| `type` | `VARCHAR(30)` | `NOT NULL DEFAULT 'info'` | نوع التنبيه (`order`, `delivery`, `info`...) |
| `link_url` | `TEXT` | — | رابط الانتقال المباشر |
| `is_read` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | هل تمت القراءة |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإشعار |

### 8.3 جدول `admin_broadcasts` (إشعارات البث الجماعي من الأدمن)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الإشعار الجماعي |
| `target_audience` | `VARCHAR(40)` | `NOT NULL` | الفئة المستهدفة (`الجميع`، `العملاء`، `البائعون`، `المندوبون`) |
| `title` | `VARCHAR(160)` | `NOT NULL` | عنوان الإشعار |
| `message` | `TEXT` | `NOT NULL` | نص الرسالة |
| `sent_by` | `VARCHAR(40)` | `REFERENCES users(id) ON DELETE SET NULL` | معرّف الأدمن المرسل |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | وقت الإرسال |

### 8.4 جدول `contact_messages` (رسائل تواصل معنا)
| اسم الحقل | نوع البيانات | القيود / القيمة الافتراضية | الوصف |
| :--- | :--- | :--- | :--- |
| `id` | `VARCHAR(40)` | `PRIMARY KEY` | معرّف الرسالة |
| `name` | `VARCHAR(120)` | `NOT NULL` | اسم المرسل |
| `email` | `VARCHAR(160)` | `NOT NULL` | البريد الإلكتروني |
| `phone` | `VARCHAR(30)` | — | رقم الهاتف |
| `subject` | `VARCHAR(160)` | — | موضوع الرسالة |
| `message` | `TEXT` | `NOT NULL` | نص الرسالة |
| `status` | `VARCHAR(20)` | `NOT NULL DEFAULT 'new'`, `IN ('new', 'read', 'replied')` | حالة الرسالة |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | تاريخ الإرسال |
