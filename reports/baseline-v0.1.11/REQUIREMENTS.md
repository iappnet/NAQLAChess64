# متطلبات P0 — خط أساس v0.1.6
الاسم NAQLAChess64، AGPL-3.0-or-later، Standard/Chess960، عالمي AR/EN، Web + PWA، React/Vite/TypeScript، Zustand، i18next، Tailwind، نمط مكونات shadcn (ملكية السورس)، Cloudflare Workers Static Assets، Supabase Auth/Postgres/RLS، Firebase FCM، Local DevOps مع دعم GitHub Actions الاختياري. التصميم الملكي الأخضر والعاجي والذهبي؛ واجهة مرنة وتخصيص المظهر. لا لعب أو محركات AI أو بطولات في P0. كل ما هو مؤجل إلى P1–P9 يظل ضمن نطاق V1 المعتمد.

| ID | المتطلب |
|---|---|
| F01 | Monorepo بإصدارات مثبتة مباشرة وlockfile قابل للتوليد؛ تشغيل وبناء ونشر موثق |
| F02 | هوية NAQLAChess64 وشعار SVG وأيقونات PWA وواجهة متجاوبة |
| F03 | AR RTL وEN LTR ومظهر فاتح/داكن/نظام، تفضيلات الحركة والرقعة |
| F04 | تنقل فعلي: الرئيسية والحساب والإعدادات والتشخيص |
| F05 | PWA: manifest، cache shell، offline fallback، IndexedDB لتفضيلات الجهاز |
| F06 | API بإصدار وعقود وتحقق من الطلبات والهوية والتعامل مع الأعطال |
| F07 | ضيف محلي، مصادقة بريد/كلمة مرور وتأكيد واستعادة، Google بعد تهيئته، ضيف سحابي اختياري مغلق افتراضيًا |
| F08 | ملف شخصي وتحديثه عبر API، SQL migration وسياسات RLS |
| F09 | Cloudflare staging/production configs مع فصل البيئة؛ نشر P0 في staging فقط |
| F10 | Firebase FCM: تسجيل المتصفح، الحصول على test token، استقبال الإشعار وإلغاء التسجيل |
| F11 | Local DevOps للبناء والتحقق والتدقيق وE2E وDB، نشر staging بعد نجاح بوابة الجودة وموافقة المستخدم؛ GitHub Actions اختياري ومعطل في التطوير |
| F12 | تشخيص صحي صادق، سجلات غير حساسة، حماية الرؤوس، تحديد معايير القبول |
| F13 | AGPL، إشعار التبعيات، SBOM أولي مع مولد SBOM للتبعيات الفعلية |
| F14 | عقود الأنواع مقتصرة على Standard/Chess960 وإعداد قابل للتوسعة، دون ادعاء محرك لعب |
