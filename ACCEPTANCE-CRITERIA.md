# Stage gate P0

| ID | معيار القبول | الوضع الحالي |
|---|---|---|
| AC01 | تثبيت frozen lockfile وبناء Vite وWorker بلا أخطاء | PENDING — القفل المصحح مرفق؛ التثبيت والبناء لم ينفذا |
| AC02 | CI lint/typecheck/Vitest/E2E/DB/audit ينجح | NOT RUN |
| AC03 | API health/config ورفض الوصول بدون مصادقة | PASS محلي؛ cloud pending |
| AC04 | تسجيل بريد وتأكيد واستعادة وخروج وGoogle عند تهيئته | PENDING — staging |
| AC05 | الضيف المحلي يعمل دون Auth، والسحابي عند تهيئته في اختبار مغلق | PENDING — browser/staging |
| AC06 | مستخدم لا يقرأ/يعدل ملف مستخدم آخر، وقيود الحقول تمنع تصعيد الصلاحيات | PASS للـAPI mock؛ SQL PENDING |
| AC07 | RTL/LTR والمظهر و3 ألوان رقعة وحركة وتفضيلات محفوظة | PENDING — browser |
| AC08 | PWA install وoffline reload بعد تفعيل SW، IndexedDB backup | PENDING — browser + devices |
| AC09 | نشر Worker staging فعلي وتحقق مسارات SPA وAPI | PENDING — cloud |
| AC10 | FCM token ثم إشعار تجريبي في المقدمة والخلفية على جهاز مدعوم، ثم إلغاء التسجيل | PENDING — Firebase/device |
| AC11 | لا أسرار ضمن السورس أو config العام، ومراجعة تدقيق التبعيات | PASS allowlist + audit-policy unit tests؛ live dependency audit pending |
| AC12 | SBOM كامل من التبعيات المثبتة وlockfile وترخيص السورس | PARTIAL — lockfile inventory; installed SBOM pending |
| AC13 | عقود Standard وChess960 فقط، وعدم تقديم وظائف لعب وهمية | PASS عقد الأنواع؛ UI pending |
| AC14 | إجراءات النشر والتراجع موثقة وتنجح على staging | PENDING — cloud |
| AC15 | نشر رابط السورس المتوافق، مراجعة تراخيص كل dependency | PENDING — source repository and install |

لا يعتمد P0 إلا بعد إغلاق كل بند. الاختبار المحلي ليس بديلًا عن متصفح حقيقي أو قاعدة بيانات فعلية. الاختبارات المجهزة وغير المنفذة لا تعتبر ناجحة.

معيار تصحيحي P0.1.3: `pnpm audit:strict` يعيد صفر تنبيهات من جميع الشدات مع تقرير صالح، ورفض أي قفل غير مطابق. يجب إثبات نجاح التثبيت وESLint وWorker وSupabase CLI بعد تحديث التبعيات.
