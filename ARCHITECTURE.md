# المعمارية الكاملة للمشروع (Project Architecture) — منصة صُنعة | SON'AA

هذا الملف يشرح المعمارية الكاملة لمشروع **صُنعة (SON'AA)** — سوق الحرف اليدوية المصرية متعدد البائعين (**Multi-Vendor Marketplace**) — من الواجهة الأمامية (**Frontend**) إلى الخادم الخلفي (**Backend**) وقاعدة البيانات (**Database**) وتدفق البيانات بين جميع البوابات.

> ملفات التوثيق المكمّلة:
> - توثيق الـ API والتقنيات: [API_DOCUMENTATION.md](file:///w:/Sonna/backend/API_DOCUMENTATION.md)
> - توثيق قاعدة البيانات والجداول: [DATABASE_SCHEMA.md](file:///w:/Sonna/database/DATABASE_SCHEMA.md)

---

## ١. النظرة المعمارية العامة (High-Level Architecture)

تعتمد المنصة على معمارية **Decoupled Client–Server Architecture** مقسّمة إلى ثلاث طبقات رئيسية:

```mermaid
flowchart LR
  User["المتصفح / المستخدم"] --> FE["Frontend SPA\n(React 18 + Vite + Tailwind)\nson3a-web.vercel.app"]
  FE -->|"REST API (JSON + JWT)\nAxios & fetch"| BE["Backend API\n(Node.js + Express Serverless)\nson3aback.vercel.app"]
  BE -->|"PostgreSQL (pg)"| Neon["Neon PostgreSQL\n(Production DB + BYTEA Media)"]
  BE -->|"SQLite (node:sqlite)\nعند غياب DATABASE_URL"| LocalDB["database/sonaa.db\n(Local Dev DB)"]
```

### مبدأ الفصل بين الطبقات:
1. **طبقة العرض (Presentation Layer — `src/pages`, `src/components`, `src/layouts`):** مسؤولة عن واجهة المستخدم، التجاوب (`RTL`)، الحركات والانتقالات، وحماية مسارات كل دور.
2. **طبقة إدارة الحالة (State Layer — `src/store`):** مخازن **Zustand** تدير حالة السلة، المفضلة، المقارنة، المصادقة، الإشعارات، ولوحات التحكم.
3. **طبقة الاتصال بالخدمات (Services Layer — `src/services`):** تتواصل مع الخادم عبر `api.js` (Axios + Interceptors) أو `fetch` لرفع الصور، وتوحّد شكل البيانات (Normalization).
4. **طبقة الخادم والمنطق (Backend API Layer — `backend/src`):** Express Router مقسّم حسب البوابات، مع Middlewares للتحقق من JWT والصلاحيات (`RBAC`) ومعالجة الأخطاء، وTransactions ذرية للطلبات.
5. **طبقة البيانات والوسائط (Data & Media Layer — `database/` & `media_files`):** جداول علائقية كاملة + تخزين الصور ثنائيًا (`BYTEA`) داخل القاعدة.

---

## ٢. هيكل المجلدات الرئيسي (Project Structure)

```text
w:\Sonna
├── index.html                  # نقطة الدخول HTML + تحميل خطوط Alexandria و IBM Plex Sans Arabic
├── package.json                # اعتماديات الواجهة الأمامية (React, Vite, Tailwind, Zustand, Axios)
├── vercel.json                 # إعدادات نشر الواجهة الأمامية على Vercel (Vite SPA Rewrites)
├── ARCHITECTURE.md             # هذا الملف (شرح المعمارية الكاملة)
│
├── src/                        # كود الواجهة الأمامية (Frontend)
│   ├── App.jsx                 # الجذر: Router + TopLoadingBar + RouteErrorBoundary + Suspense + ToastViewport
│   ├── main.jsx                # تهيئة الثيم (applyTheme) وتشغيل React
│   ├── config/                 # إعدادات ثابتة (routes.js, brand.js, site.js, theme.js, fonts.js, navigation.js)
│   ├── content/ar.js           # جميع النصوص والترجمات العربية المركزية
│   ├── styles/index.css        # Tailwind + Keyframes الأنيميشن المخصصة
│   ├── layouts/                # القوالب الحاضنة وحماية الصلاحيات (Customer, Seller, Courier, Admin)
│   ├── routes/                 # تعريف المسارات الكسولة (Lazy Routes) لكل بوابة
│   ├── pages/                  # جميع الصفحات مقسّمة حسب البوابة
│   ├── components/             # المكونات القابلة لإعادة الاستخدام (ui, layout, sections)
│   ├── store/                  # مخازن الحالة (Zustand Stores)
│   ├── services/               # طبقة الـ API (Axios / fetch) وتوحيد البيانات
│   ├── mocks/                  # بيانات احتياطية للتشغيل في حالة عدم توفر السيرفر
│   └── utils/                  # دوال مساعدة (تنسيق الأسعار، الثيم، التباين، إلخ)
│
├── backend/                    # كود الخادم الخلفي (REST API)
│   ├── package.json            # اعتماديات الباك إند (Express, pg, JWT, bcryptjs, Multer, Swagger)
│   ├── vercel.json             # إعدادات نشر الباك إند على Vercel Serverless
│   ├── api/index.js            # نقطة دخول Vercel Serverless (تصدّر Express App)
│   ├── swagger/openapi.json    # مواصفات OpenAPI 3.0
│   └── src/
│       ├── server.js           # تطبيق Express الرئيسي + CORS + ربط المسارات + Swagger UI
│       ├── config/db.js        # محول مزدوج: Neon PostgreSQL (pg) أو SQLite محلي (node:sqlite)
│       ├── config/initSqliteDb.js # تهيئة وزراعة SQLite المحلي تلقائيًا
│       ├── middleware/         # auth.js (JWT + requireRole + requireHeadAdmin) & errorHandler.js
│       ├── routes/             # مسارات الـ API مقسّمة حسب البوابة
│       ├── utils/notify.js     # دالة createNotification لإرسال الإشعارات داخل/خارج Transactions
│       └── scripts/seedDemoData.js # سكربت زراعة بيانات تجريبية إضافية
│
└── database/                   # قاعدة البيانات والتوثيق
    ├── schema.sql              # تعريف جميع الجداول والعلاقات (PostgreSQL)
    ├── seed.sql                # البيانات الأولية
    ├── DATABASE_SCHEMA.md      # التوثيق الكامل للجداول والحقول
    └── sonaa.db                # قاعدة SQLite المحلية للتطوير
```

---

## ٣. معمارية الواجهة الأمامية (Frontend Architecture)

### ٣.١ نقطة الدخول والحماية والتحميل (`App.jsx` & Layouts)
1. **توجيه المسارات (Routing):** في [App.jsx](file:///w:/Sonna/src/App.jsx) يتم تجميع 5 مجموعات مسارات من `src/routes/`:
   - [customerRoutes.jsx](file:///w:/Sonna/src/routes/customerRoutes.jsx)
   - [artisansRoutes.jsx](file:///w:/Sonna/src/routes/artisansRoutes.jsx)
   - [sellerRoutes.jsx](file:///w:/Sonna/src/routes/sellerRoutes.jsx)
   - [courierRoutes.jsx](file:///w:/Sonna/src/routes/courierRoutes.jsx)
   - [adminRoutes.jsx](file:///w:/Sonna/src/routes/adminRoutes.jsx)
2. **التحميل الكسول وتجربة التنقل (Code Splitting & Transitions):**
   - جميع الصفحات محمّلة بـ `React.lazy` لتقليل حجم الحزمة الأولية.
   - [TopLoadingBar.jsx](file:///w:/Sonna/src/components/ui/TopLoadingBar.jsx) يعرض شريط تقدم علوي مع كل تنقل.
   - [PageTransition.jsx](file:///w:/Sonna/src/components/ui/PageTransition.jsx) و[PageFallback.jsx](file:///w:/Sonna/src/components/ui/PageFallback.jsx) داخل القوالب يحافظان على ثبات الهيدر والفوتر أثناء تحميل أي صفحة.
   - [RouteErrorBoundary.jsx](file:///w:/Sonna/src/components/ui/RouteErrorBoundary.jsx) يعالج أخطاء تحميل الـ chunks القديمة بعد أي نشر جديد بعمل إعادة تحميل تلقائية لمرة واحدة.
3. **حماية البوابات في الواجهة (Frontend Route Guards):**
   - [SellerLayout.jsx](file:///w:/Sonna/src/layouts/SellerLayout.jsx): يمنع الدخول إلا إذا كان `isAuthenticated && user?.role === 'seller'`.
   - [CourierLayout.jsx](file:///w:/Sonna/src/layouts/CourierLayout.jsx): يمنع الدخول إلا إذا كان `isAuthenticated && user?.role === 'courier'`.
   - [AdminLayout.jsx](file:///w:/Sonna/src/layouts/AdminLayout.jsx): يمنع الدخول إلا إذا كان `isAuthenticated && user?.role === 'admin'`.
   - أي مستخدم غير مخوّل يتم تحويله فورًا إلى `/partner-login`.

---

### ٣.٢ جميع صفحات الواجهة الأمامية (All Frontend Pages)

#### أ) متجر العملاء (Customer Storefront — `CustomerLayout`)
| الصفحة | المسار (`Route`) | الملف | الوظيفة |
| :--- | :--- | :--- | :--- |
| **الرئيسية** | `/store` | [Home.jsx](file:///w:/Sonna/src/pages/Home.jsx) | الهيرو، مميزات المنصة، الحرف، أفضل المنتجات الحقيقية، العروض، قصة الحرفي، بانر الهدايا |
| **كل المنتجات** | `/products` | [Products.jsx](file:///w:/Sonna/src/pages/Products.jsx) | تصفح المنتجات مع الفلترة الجانبية (حرفة، سعر، متوفر)، البحث، الترتيب، والترقيم |
| **تفاصيل المنتج** | `/products/:id` | [ProductDetails.jsx](file:///w:/Sonna/src/pages/ProductDetails.jsx) | معرض الصور، الوصف، اختيار الكمية، الإضافة للسلة/المقارنة، التقييمات والتعليقات، منتجات مشابهة |
| **صفحة الحرفة / القسم** | `/category/:slug` | [Category.jsx](file:///w:/Sonna/src/pages/Category.jsx) | عرض منتجات تصنيف معين |
| **الصنّاع والورش** | `/workshops` | [Artisans.jsx](file:///w:/Sonna/src/pages/Artisans.jsx) | دليل الورش المعتمدة مع البحث والفلترة بالمحافظة وCTA الانضمام للزوار |
| **صفحة الورشة** | `/workshops/:id` | [ArtisanDetails.jsx](file:///w:/Sonna/src/pages/ArtisanDetails.jsx) | ملف الورشة، بياناتها، التقييم، وجميع منتجاتها |
| **العروض والكوبونات** | `/offers` | [Offers.jsx](file:///w:/Sonna/src/pages/Offers.jsx) | أكواد الخصم القابلة للنسخ + المنتجات المخفضة |
| **سلة التسوق** | `/cart` | [Cart.jsx](file:///w:/Sonna/src/pages/Cart.jsx) | تجميع المنتجات حسب كل ورشة، تعديل الكميات، الحذف، شريط الشحن المجاني |
| **إتمام الطلب** | `/checkout` | [Checkout.jsx](file:///w:/Sonna/src/pages/Checkout.jsx) | بيانات الشحن، اختيار وسيلة الدفع، تطبيق كوبون، إرسال الطلب وتفريغ السلة |
| **المفضلة** | `/wishlist` | [Wishlist.jsx](file:///w:/Sonna/src/pages/Wishlist.jsx) | قائمة المنتجات المحفوظة |
| **المقارنة** | `/compare` | [Compare.jsx](file:///w:/Sonna/src/pages/Compare.jsx) | جدول مقارنة تفصيلي بين المنتجات المختارة |
| **طلباتي وحسابي** | `/orders` | [Orders.jsx](file:///w:/Sonna/src/pages/Orders.jsx) | بيانات العميل + تغيير الصورة الشخصية + متابعة الطلبات وتفاصيلها حسب الحالة |
| **شكاواي** | `/complaints` | [Complaints.jsx](file:///w:/Sonna/src/pages/Complaints.jsx) | إرسال شكوى للإدارة ومتابعة حالتها وردود الأدمن عليها |
| **تواصل معنا** | `/contact` | [Contact.jsx](file:///w:/Sonna/src/pages/Contact.jsx) | بيانات التواصل (مراد عياده — أسيوط) + نموذج إرسال رسالة/استفسار |
| **تسجيل الدخول / حساب جديد** | `/login`, `/register` | [Auth.jsx](file:///w:/Sonna/src/pages/Auth.jsx) | دخول وتسجيل العملاء + الدخول السريع بالحساب التجريبي |
| **توثيق Swagger** | `/swagger`, `/api-docs` | [SwaggerDocs.jsx](file:///w:/Sonna/src/pages/SwaggerDocs.jsx) | عارض توثيق الـ API داخل الموقع |

#### ب) بوابة الصنّاع والشركاء (`ArtisansLayout`)
| الصفحة | المسار (`Route`) | الملف | الوظيفة |
| :--- | :--- | :--- | :--- |
| **بوابة الصنّاع (Landing)** | `/`, `/artisans` | [ArtisansLanding.jsx](file:///w:/Sonna/src/pages/artisans/ArtisansLanding.jsx) | التعريف بالمنصة، العمولات، قصص النجاح، ونموذج طلب انضمام بائع أو مندوب |
| **دخول الشركاء** | `/partner-login` | [PartnerLogin.jsx](file:///w:/Sonna/src/pages/PartnerLogin.jsx) | دخول البائعين والمناديب والأدمن + أزرار الدخول السريع للحسابات التجريبية |
| **عن صُنعة** | `/about` | [About.jsx](file:///w:/Sonna/src/pages/About.jsx) | صفحة تعريفية عن رؤية المنصة |

#### ج) لوحة تحكم البائع (`SellerLayout` — `/seller/*`)
الموجّه الرئيسي: [SellerDashboard.jsx](file:///w:/Sonna/src/pages/SellerDashboard.jsx)
| الصفحة | المسار | الملف | الوظيفة |
| :--- | :--- | :--- | :--- |
| **نظرة عامة** | `/seller` | [SellerOverview.jsx](file:///w:/Sonna/src/pages/seller/SellerOverview.jsx) | إحصائيات المبيعات والطلبات والمنتجات |
| **منتجاتي والعروض** | `/seller/products` | [SellerProducts.jsx](file:///w:/Sonna/src/pages/seller/SellerProducts.jsx) | إضافة/تعديل/حذف المنتجات، رفع صور متعددة، تطبيق خصم |
| **الطلبات الواردة** | `/seller/orders` | [SellerOrders.jsx](file:///w:/Sonna/src/pages/seller/SellerOrders.jsx) | استلام الطلبات وتحديث حالة التحضير (`preparing` / `ready_for_pickup`) |
| **الأرباح والعمولات** | `/seller/earnings` | [SellerEarnings.jsx](file:///w:/Sonna/src/pages/seller/SellerEarnings.jsx) | كشف المستحقات ورفع إيصال سداد عمولة المنصة |
| **العملاء** | `/seller/customers` | [SellerCustomers.jsx](file:///w:/Sonna/src/pages/seller/SellerCustomers.jsx) | عملاء الورشة وإحصائيات طلباتهم |
| **ملف الورشة** | `/seller/profile` | [SellerProfile.jsx](file:///w:/Sonna/src/pages/seller/SellerProfile.jsx) | تعديل بيانات الورشة ورفع وحفظ شعار الورشة |

#### د) لوحة تحكم المندوب (`CourierLayout` — `/courier/*`)
الموجّه الرئيسي: [CourierDashboard.jsx](file:///w:/Sonna/src/pages/CourierDashboard.jsx)
| الصفحة | المسار | الملف | الوظيفة |
| :--- | :--- | :--- | :--- |
| **الرئيسية وطلبات التوصيل** | `/courier` | [CourierHome.jsx](file:///w:/Sonna/src/pages/courier/CourierHome.jsx) | الشحنة النشطة + قبول/رفض طلبات التوصيل الجديدة |
| **الشحنات** | `/courier/shipments` | [CourierShipments.jsx](file:///w:/Sonna/src/pages/courier/CourierShipments.jsx) | متابعة وتحديث حالة الشحنة (`shipping` -> `delivered`) |
| **الأرباح والتسويات** | `/courier/earnings` | [CourierEarnings.jsx](file:///w:/Sonna/src/pages/courier/CourierEarnings.jsx) | أرباح التوصيل وسداد عمولة المنصة |
| **ملف المندوب** | `/courier/profile` | [CourierProfile.jsx](file:///w:/Sonna/src/pages/courier/CourierProfile.jsx) | تعديل البيانات ورفع الصورة الشخصية |

#### هـ) لوحة تحكم الأدمن (`AdminLayout` — `/admin/*`)
الموجّه الرئيسي: [AdminDashboard.jsx](file:///w:/Sonna/src/pages/AdminDashboard.jsx)
| الصفحة | المسار | الملف | الوظيفة |
| :--- | :--- | :--- | :--- |
| **نظرة عامة** | `/admin` | [AdminOverview.jsx](file:///w:/Sonna/src/pages/admin/AdminOverview.jsx) | مؤشرات المنصة الشاملة |
| **الأرباح والسجلات** | `/admin/earnings` | [AdminEarnings.jsx](file:///w:/Sonna/src/pages/admin/AdminEarnings.jsx) | السجل المالي وتأكيد تسويات البائعين والمناديب |
| **طلبات التسجيل** | `/admin/applications` | [AdminApplications.jsx](file:///w:/Sonna/src/pages/admin/AdminApplications.jsx) | مراجعة وقبول/رفض طلبات الورش والمناديب الجدد |
| **العملاء** | `/admin/customers` | [AdminCustomers.jsx](file:///w:/Sonna/src/pages/admin/AdminCustomers.jsx) | إدارة العملاء وحظر/فك حظر الحسابات |
| **البائعون والورش** | `/admin/sellers` | [AdminSellers.jsx](file:///w:/Sonna/src/pages/admin/AdminSellers.jsx) | إدارة الورش وتغيير حالات الاعتماد |
| **المندوبون** | `/admin/couriers` | [AdminCouriers.jsx](file:///w:/Sonna/src/pages/admin/AdminCouriers.jsx) | إدارة المناديب وحالاتهم |
| **إدارة الطلبات** | `/admin/orders` | [AdminOrders.jsx](file:///w:/Sonna/src/pages/admin/AdminOrders.jsx) | متابعة وتحديث حالة جميع الطلبات |
| **العروض والكوبونات** | `/admin/offers` | [AdminOffers.jsx](file:///w:/Sonna/src/pages/admin/AdminOffers.jsx) | إنشاء وتفعيل وحذف أكواد الخصم |
| **الشكاوى والدعم** | `/admin/complaints` | [AdminComplaints.jsx](file:///w:/Sonna/src/pages/admin/AdminComplaints.jsx) | قراءة شكاوى العملاء والرد عليها مع إرسال إشعار للعميل |
| **إرسال إشعارات** | `/admin/notifications` | [AdminNotifications.jsx](file:///w:/Sonna/src/pages/admin/AdminNotifications.jsx) | إرسال إشعارات جماعية موجهة (`العملاء`/`البائعون`/`المناديب`/`الجميع`) |
| **ملف الأدمن** | `/admin/profile` | [AdminProfile.jsx](file:///w:/Sonna/src/pages/admin/AdminProfile.jsx) | ملف المشرف وإدارة فريق الأدمن (للـ Head Admin) |

---

### ٣.٣ مخازن الحالة والخدمات (Stores & Services)

| المخزن (Zustand Store) | الملف | المسؤولية |
| :--- | :--- | :--- |
| `useAuthStore` | [authStore.js](file:///w:/Sonna/src/store/authStore.js) | حفظ المستخدم والتوكن، تسجيل الدخول/الخروج، ومزامنة السلة والمفضلة عند تغيير الجلسة |
| `useCartStore` | [cartStore.js](file:///w:/Sonna/src/store/cartStore.js) | عناصر السلة، تقييد الكمية بالمخزون، جلب تفاصيل المنتجات، وتفريغ السلة محليًا وعلى السيرفر |
| `useWishlistStore` | [wishlistStore.js](file:///w:/Sonna/src/store/wishlistStore.js) | إدارة المفضلة ومزامنتها مع الخادم |
| `useCompareStore` | [compareStore.js](file:///w:/Sonna/src/store/compareStore.js) | إدارة قائمة المقارنة |
| `useNotificationStore` | [notificationStore.js](file:///w:/Sonna/src/store/notificationStore.js) | جلب وقراءة الإشعارات لكل بوابة (`customer`, `seller`, `courier`, `admin`) |
| `useSellerStore` | [sellerStore.js](file:///w:/Sonna/src/store/sellerStore.js) | بيانات لوحة تحكم البائع (المنتجات، الطلبات، التسويات، ملف الورشة) |
| `useCourierStore` | [courierStore.js](file:///w:/Sonna/src/store/courierStore.js) | بيانات لوحة تحكم المندوب (الطلبات المتاحة، الشحنات، التسويات، الملف) |
| `useAdminStore` | [adminStore.js](file:///w:/Sonna/src/store/adminStore.js) | بيانات لوحة الأدمن الشاملة وإدارة الشكاوى والطلبات والفريق |
| `useToastStore` | [toastStore.js](file:///w:/Sonna/src/store/toastStore.js) | إشعارات الواجهة السريعة (Toasts) |

---

## ٤. معمارية الخادم الخلفي (Backend Architecture)

### ٤.١ دورة حياة الطلب داخل الخادم (Request Lifecycle)
1. **CORS & Body Parsing ([server.js](file:///w:/Sonna/backend/src/server.js)):** السماح التلقائي لنطاقات `son3a*.vercel.app` و`localhost`، وقراءة JSON حتى `5mb`.
2. **Authentication & RBAC ([auth.js](file:///w:/Sonna/backend/src/middleware/auth.js)):**
   - `authenticate`: يتحقق من `Authorization: Bearer <token>` ويفك الـ JWT ويحقن `req.user`.
   - `requireRole(...roles)`: يرفض بـ `403` إذا لم يطابق دور المستخدم.
   - `requireHeadAdmin`: يتحقق من وجود سجل في `admin_profiles` بمستوى `admin_level = 'head'`.
3. **Database Abstraction ([db.js](file:///w:/Sonna/backend/src/config/db.js)):**
   - يوفّر دالتي `query(sql, params)` و`withTransaction(fn)` موحّدتين تعملان على **PostgreSQL** في الإنتاج وعلى **SQLite** محليًا (مع محوّل تلقائي لـ `$1`, `ILIKE`, `NOW()`, `::int` إلى SQLite).
4. **Error Handling ([errorHandler.js](file:///w:/Sonna/backend/src/middleware/errorHandler.js)):** يلتقط أي خطأ من المسارات ويرد بصيغة JSON موحدة `{ success: false, message }`.

---

## ٥. أهم تدفقات العمل في المنصة (Core System Flows)

### ٥.١ تدفق الطلب من الشراء حتى التسليم (Order Lifecycle)
```mermaid
sequenceDiagram
  actor C as العميل
  participant API as Backend API (Transaction)
  actor S as البائع (الورشة)
  actor K as المندوب

  C->>API: POST /api/orders
  API->>API: خصم المخزون + حساب الخصم والعمولة + تفريغ السلة
  API-->>C: إشعار استلام الطلب
  API-->>S: إشعار طلب جديد للورشة
  S->>API: PATCH /api/seller/orders/:id/status (preparing -> ready_for_pickup)
  K->>API: PATCH /api/courier/requests/:id (accept)
  K->>API: PATCH /api/courier/shipments/:id/status (shipping -> delivered)
  API-->>C: تحديث الحالة وإشعارات المتابعة
```

### ٥.٢ تدفق رفع الصور وحفظها (Binary Media Flow)
1. المستخدم يختار صورة في الواجهة (منتج، شعار ورشة، صورة مندوب، أو صورة عميل).
2. دالة `uploadImage` في [mediaService.js](file:///w:/Sonna/src/services/mediaService.js) تضغط الصورة تلقائيًا في المتصفح إلى `.webp` إذا تجاوزت `1.5 MB`، ثم ترفعها عبر `fetch` إلى `POST /api/media/upload`.
3. الخادم يحفظ الملف كبيانات ثنائية `BYTEA` في جدول `media_files` ويرجع `id` (مثل `med_...`).
4. الواجهة تربط هذا الـ `id` بالكيان المطلوب (`product_images`, `sellers.logo_file_id`, `couriers.avatar_file_id`, `users.avatar_file_id`).
5. عند العرض، يُستدعى `GET /api/media/:id` الذي يرجع البايتات مباشرةً مع `Content-Type` المناسب.

### ٥.٣ تدفق الشكاوى والإشعارات (Complaints & Notifications Flow)
1. العميل يرفع شكوى من `/complaints` (`POST /api/complaints`) -> يتم حفظها بحالة `open` وإرسال إشعار فوري لبوابة `admin`.
2. الأدمن يفتح `/admin/complaints` ويكتب الرد -> `PATCH /api/admin/complaints/:id` يحفظ `admin_reply` ويغيّر الحالة إلى `resolved` ويرسل إشعارًا مباشرًا للعميل (`portal: 'customer'`) يحتوي على رد الإدارة.

---

## ٦. النشر والتشغيل (Deployment Topology)

- **الواجهة الأمامية:** مستضافة على **Vercel** (`https://son3a-web.vercel.app`) من الجذر `./` (Vite).
- **الخادم الخلفي:** مستضاف على **Vercel Serverless** (`https://son3aback.vercel.app`) من مجلد `backend/`.
- **قاعدة البيانات:** **Neon PostgreSQL** مرتبطة عبر متغير البيئة `DATABASE_URL` في Vercel.
- **النشر المستمر (CI/CD):** أي Push إلى فرع `main` على GitHub (`morad3ayada/Son3a`) يُطلق Build & Deploy تلقائيًا للفرونت إند والباك إند.
