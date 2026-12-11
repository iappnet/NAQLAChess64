# تقرير الاختبارات الفعلية — P0 v0.1.3
**مرشح تصحيحي؛ P0 غير معتمدة.**

| الاختبار | النتيجة |
|---|---|
| Preflight Node 24.24.0 / pnpm 10.11.0 على macOS ARM64 | PASS في سجل المستخدم v0.1.2 |
| توليد القفل وفحص frozen | PASS في سجل المستخدم v0.1.2 قبل تعديل minimatch |
| تدقيق المستخدم v0.1.2 | FAIL: 1 Low، 0 Moderate/High/Critical |
| فحص YAML للقفل المصحح ومطابقة overrides | PASS |
| المقارنة البنيوية مع قفل المستخدم | PASS: تحويل مسار واحد إلى 11.0.12 وإزالة مدخلي الحزمة القديمة من packages/snapshots؛ سائر الشجرة دون تغيير |
| SHA512 لـ minimatch 11.0.12 | مطابق للمدخل الموجود في قفل المستخدم؛ لم تُنزّل الحزمة هنا |
| Node portable tests (Node 22.16.0) | 29/29 PASS |
| Syntax scripts .mjs | PASS |
| SBOM من القفل المصحح | 548 مدخل حزمة؛ ليس جردًا لتثبيت فعلي |
| pnpm frozen / live audit للقفل المصحح | NOT RUN: لا اتصال بـ npm registry ولا pnpm في بيئة الإنشاء |
| تثبيت التبعيات على Node 24 / ESLint / Vitest / Vite / Wrangler / Playwright / PostgreSQL / Cloud | NOT RUN |

أدلة v0.1.2 الأصلية محفوظة في `reports/baseline-v0.1.2/`؛ لا يوجد تقرير تدقيق ناجح مصطنع. قفل الجذر مرشح معدل بنيويًا من القفل الذي ولده المستخدم، وليس قفلًا أعيد توليده عبر pnpm. لا تعطيل لأي فحص. نفذ `pnpm run project:setup` على Node 24.24.0؛ لا تشغّل `pnpm run worker:dev` إلا بعد النجاح. لا تنتقل إلى P1.
