# SON'AA | صُنعة — Backend REST API & Swagger UI

خادم خلفي متكامل مبني بـ **Node.js + Express + PostgreSQL + Swagger (OpenAPI 3.0)** يغطي جميع بوابات المنصة:
- بوابة العميل (المصادقة، الكتالوج، السلة، المفضلة، الكوبونات، الطلبات، التقييمات)
- تخزين الصور ثنائياً داخل قاعدة البيانات (`BYTEA` في `media_files`)
- بوابة البائع / الورشة
- بوابة المندوب (قبول/رفض طلبات التوصيل، الشحنات، الأرباح)
- لوحة الأدمن و **Head Admin** (إدارة المستخدمين، الطلبات، الكوبونات المحدودة، الأرباح والتسويات المالية، الشكاوى، الإشعارات، وفريق الأدمن)

## التشغيل السريع

```bash
cd backend
npm install
cp .env.example .env
# تأكد من تشغيل schema.sql و seed.sql على PostgreSQL أولاً
npm run dev
```

## توثيق Swagger التفاعلي
بعد تشغيل الخادم، افتح في المتصفح:
- واجهة Swagger UI التفاعلية: `http://localhost:5000/api-docs`
- ملف OpenAPI JSON المباشر: `http://localhost:5000/api-docs.json` (أو [openapi.json](file:///w:/Sonna/backend/swagger/openapi.json))
