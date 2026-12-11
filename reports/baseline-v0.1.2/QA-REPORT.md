# تقرير الاختبارات الفعلية — P0 v0.1.2
**مرشح تصحيحي؛ P0 غير معتمدة.**

| الاختبار | النتيجة |
|---|---|
| Node portable tests على Node 22.16.0 (بما في ذلك API mock وسياسة التدقيق) | 27/27 PASS |
| اختبارات سياسة Node وحدود الإصدار وتطابق ملفات التهيئة وCI | 3/3 ضمن الـ27 |
| Syntax scripts .mjs | PASS |
| Preflight الحقيقي على Node 22.16.0 | رفض متوقع، exit 1 |
| Preflight الحقيقي على Node 24.24.0 | لم ينفذ: Node 24 غير متاح في بيئة إنشاء الحزمة |
| npm registry / lockfile جديد / live audit / SBOM كامل | BLOCKED: سجل npm غير متاح في البيئة |
| ESLint / Vitest / Vite / Wrangler / Playwright / PostgreSQL / Cloud integrations | لم تنفذ بعد؛ تحتاج إلى التبعيات والبيئة المستهدفة |

لم تتغير واجهات Firebase أو وظائف P0 أو أسماء الموارد أو سياسة التبعيات من v0.1.1. هذا التصحيح يحل تعارض شرط Node الذي ظهر في سجل المستخدم، ولا يثبت أن جميع التبعيات الأخرى قابلة للتثبيت أو أن التدقيق أصبح صفرًا. تم حفظ أدلة v0.1.1 في `reports/baseline-v0.1.1/`، وأدلة الاختبارات الحالية في `reports/`. لا تنتقل إلى P1. شغّل `pnpm run project:setup` على Node 24.24.0 ثم `pnpm run worker:dev` بعد النجاح فقط.
