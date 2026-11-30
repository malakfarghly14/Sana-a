# توثيق نظام الـ API والتقنيات المستخدمة — منصة صُنعة | SON'AA

يحتوي هذا الملف على التوثيق الشامل للواجهة البرمجية (**REST API**)، التقنيات ولغات البرمجة المستخدمة في الواجهة الأمامية والخلفية، معمارية النظام، نظام الصلاحيات، وكافة نقاط النهاية (**Endpoints**) الخاصة بالمنصة.

---

## ١. نظرة عامة على النظام والمعمارية (System Architecture)

تعتمد منصة **صُنعة (SON'AA)** على معمارية **Client–Server (SPA + REST API)** مفصولة بالكامل:

- **الواجهة الأمامية (Frontend SPA):**
  تطبيق React أحادي الصفحة مبني بـ Vite، يتواصل مع الخادم عبر طلبات HTTP/JSON باستخدام `Axios` (و`fetch` لرفع الملفات)، مع نظام احتياطي ذكي (`requestWithFallback`) يضمن استقرار الواجهة.
  - رابط الإنتاج: `https://son3a-web.vercel.app`
- **الخادم الخلفي (Backend REST API):**
  خادم **Node.js + Express** يعمل بنظام **Serverless Functions** على Vercel في الإنتاج، وبـ `node src/server.js` محليًا.
  - رابط الإنتاج: `https://son3aback.vercel.app/api`
  - التوثيق التفاعلي (Swagger UI): `/api-docs` وملف المواصفات `/api-docs.json`
- **قاعدة البيانات (Database):**
  - في الإنتاج: **Neon PostgreSQL** (السحابي) عبر مكتبة `pg`.
  - في التطوير المحلي (عند غياب `DATABASE_URL`): **SQLite** المدمج في Node (`node:sqlite`) عبر `database/sonaa.db` مع محوّل SQL تلقائي.
  - راجع توثيق الجداول الكامل في [DATABASE_SCHEMA.md](file:///w:/Sonna/database/DATABASE_SCHEMA.md).
- **تخزين الصور (Binary Media Storage):**
  يتم رفع الصور عبر `multer` (`memoryStorage`) وتخزينها ثنائيًا (`BYTEA`) داخل جدول `media_files` في قاعدة البيانات مع بصمة `SHA-256`، مع ضغط تلقائي في المتصفح للصور الكبيرة قبل الرفع.

---

## ٢. اللغات والتقنيات والمكتبات المستخدمة (Tech Stack)

### ٢.١ الواجهة الأمامية (Frontend)
| التقنية / المكتبة | الإصدار | الاستخدام |
| :--- | :--- | :--- |
| **JavaScript (ES Modules)** | ES2022+ | لغة البرمجة الأساسية للواجهة |
| **React & React DOM** | `^18.3.1` | بناء واجهة المستخدم والمكونات التفاعلية |
| **Vite** | `^7.3.8` | أداة التطوير السريع وتجميع ملفات الإنتاج (`Build`) |
| **Tailwind CSS** | `^3.4.17` | تنسيق الواجهات، نظام الألوان، والتجاوب مع الشاشات (RTL) |
| **React Router DOM** | `^6.28.0` | إدارة المسارات، التنقل، وحماية بوابات الأدوار |
| **Zustand** | `^5.0.2` | إدارة الحالة العامة (المصادقة، السلة، المفضلة، الإشعارات، لوحات التحكم) |
| **Axios** | `^1.7.9` | الاتصال بالـ API مع Interceptors لحقن الـ Token ومعالجة `401` |
| **React Hook Form + Zod** | `^7.92.0` / `^4.6.7` | التحقق من صحة النماذج والبيانات |
| **Lucide React** | `^0.468.0` | الأيقونات الموحدة للمتجر ولوحات التحكم |

### ٢.٢ الخادم الخلفي (Backend)
| التقنية / المكتبة | الإصدار | الاستخدام |
| :--- | :--- | :--- |
| **Node.js (ES Modules)** | `v22+` | بيئة تشغيل الخادم الخلفي |
| **Express.js** | `^4.21.2` | إطار عمل بناء مسارات الـ REST API والـ Middlewares |
| **PostgreSQL (`pg`)** | `^8.13.1` | الاتصال بقاعدة بيانات Neon PostgreSQL في الإنتاج |
| **Node `node:sqlite`** | مدمج | قاعدة بيانات محلية سريعة للتطوير بدون إعداد خارجي |
| **JSON Web Token (`jsonwebtoken`)** | `^9.0.2` | إنشاء والتحقق من رموز المصادقة (JWT Bearer Tokens) |
| **bcryptjs** | `^2.4.3` | تشفير كلمات المرور ومقارنتها بأمان |
| **Multer** | `^1.4.5-lts.1` | استقبال الصور المرفوعة (`multipart/form-data`) في الذاكرة |
| **CORS & dotenv** | `^2.8.5` / `^16.4.7` | تأمين النطاقات المسموحة وإدارة متغيرات البيئة |
| **Swagger UI Express** | `^5.0.1` | عرض واجهة توثيق OpenAPI 3.0 التفاعلية |
| **Zod** | `^3.24.1` | التحقق من صحة مدخلات الـ API |

### ٢.٣ الاستضافة والنشر (Hosting & Infrastructure)
- **Vercel:** استضافة الواجهة الأمامية والخادم الخلفي (Auto-deploy من فرع `main` على GitHub).
- **Neon:** استضافة قاعدة بيانات PostgreSQL السحابية.

---

## ٣. نظام المصادقة والصلاحيات (Auth & RBAC)

- **آلية المصادقة:** يتم إرسال التوكن في الهيدر لكل المسارات المحمية:
  ```http
  Authorization: Bearer <JWT_TOKEN>
  ```
- **الأدوار المدعومة (`role`):**
  1. `customer`: العميل (التسوق، السلة، المفضلة، الطلبات، التقييمات، الشكاوى، الصورة الشخصية).
  2. `seller`: البائع / صاحب الورشة (إدارة منتجاته وصورها، متابعة طلبات ورشته، الأرباح، ملف الورشة).
  3. `courier`: مندوب التوصيل (قبول/رفض الشحنات، تحديث حالة التوصيل، الأرباح، ملف المندوب).
  4. `admin`: مشرف المنصة، ويمتلك مستوى `head` (**Head Admin**) صلاحيات إضافية لإدارة فريق الأدمن.

---

## ٤. شكل الاستجابة القياسي وأكواد الحالة (Response Format)

### استجابة النجاح:
```json
{
  "success": true,
  "data": { ... }
}
```

### استجابة الخطأ:
```json
{
  "success": false,
  "message": "رسالة توضيحية بالعربية"
}
```

| الكود | المعنى |
| :--- | :--- |
| `200` | تم تنفيذ الطلب بنجاح |
| `201` | تم إنشاء المورد بنجاح (طلب، منتج، مستخدم، صورة...) |
| `400` | بيانات ناقصة أو غير صالحة |
| `401` | غير مصرح — التوكن مفقود أو منتهي الصلاحية |
| `403` | ممنوع — الدور الحالي لا يملك صلاحية الوصول لهذا المسار |
| `404` | المورد غير موجود |
| `500` | خطأ داخلي في الخادم |

---

## ٥. دليل نقاط النهاية الكامل (API Endpoints)

> **Base URL (Production):** `https://son3aback.vercel.app`  
> **Base URL (Local):** `http://localhost:5000`

### 5.0 فحص الخادم والتوثيق (`/`, `/api/health`, `/api-docs`)
| Method | Endpoint | الصلاحية | الوصف |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | عام | فحص سريع لحالة الخدمة |
| `GET` | `/api/health` | عام | التأكد من جاهزية الـ API |
| `GET` | `/api-docs` | عام | واجهة Swagger UI التفاعلية |
| `GET` | `/api-docs.json` | عام | ملف مواصفات OpenAPI 3.0 بصيغة JSON |

---

### 5.1 المصادقة والحساب (`/api/auth`)
المصدر: [auth.routes.js](file:///w:/Sonna/backend/src/routes/auth.routes.js)

| Method | Endpoint | الصلاحية | الوصف |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | عام | تسجيل حساب جديد (عميل / طلب انضمام بائع / طلب انضمام مندوب) |
| `POST` | `/api/auth/login` | عام | تسجيل الدخول وإصدار JWT Token |
| `GET` | `/api/auth/me` | مسجّل دخول | جلب بيانات المستخدم الحالي وملفه |
| `PATCH` | `/api/auth/profile` | مسجّل دخول | تحديث بيانات الحساب الأساسية |

---

### 5.2 الوسائط والصور (`/api/media`)
المصدر: [media.routes.js](file:///w:/Sonna/backend/src/routes/media.routes.js)

| Method | Endpoint | الصلاحية | الوصف |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/media/upload` | مسجّل دخول | رفع صورة (`multipart/form-data`, حقل `file`, حد أقصى 5MB) وحفظها بـ `media_files` |
| `GET` | `/api/media/:id` | عام | عرض/تحميل الصورة الثنائية مباشرة بالـ `Content-Type` الصحيح |

---

### 5.3 الكتالوج العام (`/api`)
المصدر: [catalog.routes.js](file:///w:/Sonna/backend/src/routes/catalog.routes.js)

| Method | Endpoint | الصلاحية | الوصف |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | عام | جلب جميع الحرف/التصنيفات النشطة مرتبة |
| `GET` | `/api/products` | عام | جلب المنتجات المعتمدة مع الفلترة (`category`, `sellerId`, `search`, `minPrice`, `maxPrice`, `sortBy`, `page`, `limit`) |
| `GET` | `/api/products/:id` | عام | جلب تفاصيل منتج كامل مع صوره وتقييماته |
| `POST` | `/api/products/:id/reviews` | `customer` | إضافة تقييم وتعليق على منتج + تحديث متوسط التقييم + إشعار البائع |
| `GET` | `/api/sellers` | عام | جلب قائمة الورش/البائعين المعتمدين مع عدد المنتجات والتقييم الحقيقي |
| `GET` | `/api/sellers/:id` | عام | جلب تفاصيل ورشة معينة وصور أعمالها |
| `GET` | `/api/offers` | عام | جلب العروض والكوبونات النشطة |

---

### 5.4 بوابة العميل (`/api`)
المصدر: [customer.routes.js](file:///w:/Sonna/backend/src/routes/customer.routes.js)

| Method | Endpoint | الصلاحية | الوصف |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/cart` | مسجّل دخول | جلب عناصر سلة التسوق الحالية للعميل |
| `POST` | `/api/cart` | مسجّل دخول | إضافة منتج للسلة أو زيادة كميته |
| `PATCH` | `/api/cart/:productId` | مسجّل دخول | تعديل كمية منتج داخل السلة |
| `DELETE` | `/api/cart` | مسجّل دخول | تفريغ سلة التسوق بالكامل |
| `DELETE` | `/api/cart/:productId` | مسجّل دخول | حذف منتج معين من السلة |
| `GET` | `/api/wishlist` | مسجّل دخول | جلب قائمة المفضلة |
| `POST` | `/api/wishlist/:productId` | مسجّل دخول | إضافة/إزالة منتج من المفضلة (Toggle) |
| `GET` | `/api/compare` | مسجّل دخول | جلب قائمة المقارنة |
| `POST` | `/api/compare/:productId` | مسجّل دخول | إضافة منتج للمقارنة |
| `DELETE` | `/api/compare/:productId` | مسجّل دخول | إزالة منتج من المقارنة |
| `POST` | `/api/coupons/validate` | مسجّل دخول | التحقق من صلاحية كود الخصم وحساب قيمة الخصم |
| `GET` | `/api/orders` | مسجّل دخول | جلب طلبات العميل مع صور المنتجات وتفصيل كل ورشة |
| `GET` | `/api/orders/:id` | مسجّل دخول | جلب تفاصيل طلب معين |
| `POST` | `/api/orders` | `customer` | إنشاء طلب جديد (داخل Transaction: خصم المخزون، تفريغ السلة، إشعار العميل والأدمن والبائعين) |
| `PATCH` | `/api/profile` | مسجّل دخول | تحديث بيانات العميل وصورته الشخصية (`avatarFileId`) |
| `GET` | `/api/complaints` | مسجّل دخول | جلب شكاوى العميل السابقة وردود الإدارة عليها |
| `POST` | `/api/complaints` | مسجّل دخول | إرسال شكوى جديدة مع إشعار فوري للأدمن |
| `POST` | `/api/contact` | عام | إرسال رسالة من صفحة "تواصل معنا" مع إشعار للأدمن |

---

### 5.5 الإشعارات (`/api/notifications`)
المصدر: [notifications.routes.js](file:///w:/Sonna/backend/src/routes/notifications.routes.js)

| Method | Endpoint | الصلاحية | الوصف |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/notifications` | مسجّل دخول | جلب إشعارات المستخدم حسب الـ `portal` |
| `PATCH` | `/api/notifications/:id/read` | مسجّل دخول | تعليم إشعار معين كمقروء |
| `PATCH` | `/api/notifications/read-all` | مسجّل دخول | تعليم جميع إشعارات البوابة كمقروءة |

---

### 5.6 بوابة البائع / الورشة (`/api/seller`)
المصدر: [seller.routes.js](file:///w:/Sonna/backend/src/routes/seller.routes.js) — يتطلب `role = 'seller'`

| Method | Endpoint | الوصف |
| :--- | :--- | :--- |
| `GET` | `/api/seller/overview` | ملخص أداء الورشة والمبيعات وبياناتها |
| `GET` | `/api/seller/products` | جلب جميع منتجات الورشة |
| `POST` | `/api/seller/products` | إضافة منتج جديد مع صوره (`imageFileId` / `imageFileIds`) |
| `PATCH` | `/api/seller/products/:id` | تعديل بيانات المنتج وصوره أو خصمه أو حالته |
| `DELETE` | `/api/seller/products/:id` | حذف منتج تابع للورشة |
| `GET` | `/api/seller/orders` | جلب الطلبات الواردة الخاصة بمنتجات الورشة |
| `PATCH` | `/api/seller/orders/:orderId/status` | تحديث حالة تحضير الطلب (`preparing` / `ready_for_pickup`) |
| `GET` | `/api/seller/customers` | جلب قائمة عملاء الورشة وإجمالي مشترياتهم |
| `GET` | `/api/seller/earnings` | جلب التسويات المالية والعمولات المستحقة |
| `POST` | `/api/seller/earnings/:settlementId/pay` | رفع إيصال سداد عمولة المنصة |
| `PATCH` | `/api/seller/profile` | تحديث بيانات الورشة والشعار (`logoFileId`) |

---

### 5.7 بوابة مندوب التوصيل (`/api/courier`)
المصدر: [courier.routes.js](file:///w:/Sonna/backend/src/routes/courier.routes.js) — يتطلب `role = 'courier'`

| Method | Endpoint | الوصف |
| :--- | :--- | :--- |
| `GET` | `/api/courier/overview` | ملخص الشحنة النشطة وطلبات التوصيل المعلقة |
| `GET` | `/api/courier/requests` | قائمة طلبات التوصيل المتاحة للمندوب |
| `PATCH` | `/api/courier/requests/:orderId` | قبول أو رفض طلب توصيل |
| `GET` | `/api/courier/shipments` | جميع الشحنات المسندة للمندوب |
| `PATCH` | `/api/courier/shipments/:orderId/status` | تحديث حالة الشحنة (`shipping` / `delivered`) |
| `GET` | `/api/courier/earnings` | التسويات المالية وأرباح المندوب |
| `POST` | `/api/courier/earnings/:settlementId/pay` | رفع إيصال سداد عمولة المنصة |
| `PATCH` | `/api/courier/profile` | تحديث بيانات المندوب وصورته الشخصية (`avatarFileId`) |

---

### 5.8 بوابة الأدمن والمدير الرئيسي (`/api/admin`)
المصدر: [admin.routes.js](file:///w:/Sonna/backend/src/routes/admin.routes.js) — يتطلب `role = 'admin'`

| Method | Endpoint | الصلاحية | الوصف |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/overview` | Admin | إحصائيات المنصة الشاملة (العملاء، الورش، المناديب، الطلبات، المبيعات، الشكاوى) |
| `GET` | `/api/admin/applications` | Admin | طلبات انضمام البائعين والمناديب قيد المراجعة |
| `PATCH` | `/api/admin/applications/:type/:id` | Admin | قبول أو رفض طلب انضمام (`seller` أو `courier`) |
| `GET` | `/api/admin/customers` | Admin | قائمة العملاء وإحصائياتهم |
| `PATCH` | `/api/admin/customers/:id/block` | Admin | حظر أو فك حظر عميل |
| `GET` | `/api/admin/sellers` | Admin | قائمة البائعين وحالاتهم |
| `PATCH` | `/api/admin/sellers/:id/status` | Admin | تغيير حالة ورشة (`approved` / `blocked` / `pending`) |
| `GET` | `/api/admin/couriers` | Admin | قائمة المناديب وحالاتهم |
| `PATCH` | `/api/admin/couriers/:id/status` | Admin | تغيير حالة مندوب |
| `GET` | `/api/admin/orders` | Admin | متابعة كافة طلبات المنصة |
| `PATCH` | `/api/admin/orders/:id/status` | Admin | تعديل حالة أي طلب |
| `GET` | `/api/admin/offers` | Admin | جلب كافة الكوبونات والعروض |
| `POST` | `/api/admin/offers` | Admin | إنشاء كوبون خصم جديد |
| `PATCH` | `/api/admin/offers/:id/toggle` | Admin | تفعيل أو تعطيل كوبون |
| `DELETE` | `/api/admin/offers/:id` | Admin | حذف كوبون |
| `GET` | `/api/admin/earnings` | Admin | تقارير الأرباح والتسويات المالية للبائعين والمناديب |
| `PATCH` | `/api/admin/settlements/sellers/:id/pay` | Admin | تأكيد سداد تسوية بائع |
| `PATCH` | `/api/admin/settlements/couriers/:id/pay` | Admin | تأكيد سداد تسوية مندوب |
| `GET` | `/api/admin/complaints` | Admin | جلب جميع شكاوى العملاء |
| `PATCH` | `/api/admin/complaints/:id` | Admin | تحديث حالة الشكوى والرد عليها مع إرسال إشعار للعميل |
| `GET` | `/api/admin/broadcasts` | Admin | سجل الإشعارات الجماعية المرسلة |
| `POST` | `/api/admin/broadcasts` | Admin | إرسال إشعار جماعي للعملاء أو البائعين أو المناديب أو الجميع |
| `GET` | `/api/admin/team` | **Head Admin** | عرض فريق المشرفين |
| `POST` | `/api/admin/team` | **Head Admin** | إضافة مشرف جديد |
| `PATCH` | `/api/admin/team/:id/toggle` | **Head Admin** | تفعيل أو تعطيل حساب مشرف |
| `DELETE` | `/api/admin/team/:id` | **Head Admin** | حذف حساب مشرف |

---

## ٦. التشغيل المحلي (Local Development)

```bash
# ١. تشغيل الخادم الخلفي (Backend)
cd backend
npm install
npm run dev      # يعمل على http://localhost:5000 ويوثق Swagger على /api-docs

# ٢. تشغيل الواجهة الأمامية (Frontend)
cd ..
npm install
npm run dev      # يعمل على http://localhost:5173
```
