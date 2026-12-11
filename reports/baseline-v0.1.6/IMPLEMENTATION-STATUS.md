# حالة تنفيذ P0 v0.1.6
| المجال | التنفيذ / الدليل |
|---|---|
| المعمارية والهوية والعقود | محفوظة كما في v0.1.3؛ Standard/Chess960 فقط |
| Cloudflare compatibility | flag مدمج؛ نجاح الإصلاح على جهاز المستخدم موثق سابقًا |
| الحساب والملف الشخصي | تحميل/حفظ مؤكد سابقًا؛ response owner validation واختبارات إضافية |
| Accessibility وPlaywright | تعديل عناصر label وrole؛ إعادة اختبار مطلوبة |
| Offline PWA | precache canonical root + فحص كل الملفات من العامل النشط؛ VM PASS، browser pending |
| Code splitting | lazy imports لـSupabase وFirebase؛ v0.1.4 main 295.76 KB؛ قياس v0.1.6 متبقي |
| Diagnostics V2 | فحص Supabase Auth settings فعلي عند تشغيله، لا يدعي اتصال DB؛ الملف الشخصي دليل DB؛ Firebase format/FCM token/permission/cache وحالة foreground حقيقية |
| Local DevOps | setup/verify/test/dev/db/deploy/release/smoke، تقرير JSON وإيقاف عند الخطأ؛ اختبار orchestration مستقل ناجح، أدوات فعلية pending |
| CI | Billing Lock منع التشغيل؛ لا ادعاء إصلاح حساب GitHub. Workflows محفوظة اختيارية؛ deployment workflow يستخدم بوابته السابقة |
| Supabase RLS | 13 حالة pgTAP؛ اختبار حسابين حقيقيين عبر script؛ NOT RUN في بيئة الإنشاء |
| التبعيات | قفل مطابق byte-for-byte للقفل المجتاز على جهاز المستخدم؛ لا تغييرات إصدارات |
| P1–P9 | لم تبدأ |

إصلاح v0.1.6: إزالة إسناد كلمة المرور الميت (ليس مسحًا آمنًا من الذاكرة)، والحفاظ على خطأ pgTAP الأصلي عند تعذر التنظيف. اختبارات portable 49/49؛ ESLint المتكامل غير منفذ هنا.
