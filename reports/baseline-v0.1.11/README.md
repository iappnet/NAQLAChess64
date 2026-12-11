# NAQLAChess64 | نقلة — P0 v0.1.11
منصة الشطرنج مفتوحة المصدر، Standard Chess وChess960 فقط في V1. هذه مرحلة التأسيس، لا لعب قبل P1. **مرشح تصحيحي؛ P0 غير معتمدة حتى نجاح اختبارات الإصدار الجديد والتكامل السحابي.**

## التشغيل على Mac
- Node 24.24.0 (24.x >=24.24.0)، pnpm 10.11.0؛ لا تحدثهما. Git مجاني. Docker Engine أو Docker Desktop للاختبارات المعزولة فقط. لا VPS أو خطط سحابية مدفوعة في P0.
- حافظ على `.dev.vars.staging` الذي نجح على جهازك، وانقله محليًا فقط إلى الحزمة الجديدة. لا تنقل node_modules أو dist أو القفل السابق؛ القفل المرفق مطابق تمامًا للقفل الذي اجتاز اختبار v0.1.3.

```sh
nvm use 24.24.0
pnpm run project:setup # توقف عند أي خطأ قبل متابعة الأوامر
pnpm exec playwright install chromium webkit
pnpm run test:e2e
pnpm run project:dev
```
افتح http://127.0.0.1:8787. الاختبارات تستخدم 8788 و8790 وبيئة qa محلية منفصلة، ولا تعتمد على حساباتك. لا تنشر qa.

## Local DevOps (معتمد بدل Actions مؤقتًا)
| الأمر | الوظيفة |
|---|---|
| `pnpm run project:setup` | التثبيت frozen، التدقيق الصارم قبل وبعد، الاختبارات الأساسية، البناء وSBOM |
| `pnpm run project:test` | الوحدة + TypeScript + lint + المتصفحات وWorker الحقيقي مع upstream اختباري + pgTAP في Docker محلي |
| `pnpm run project:verify` | بوابة كاملة تشمل التدقيق والتثبيت والبناء وDB وE2E وSBOM |
| `pnpm run project:dev` | بناء وتشغيل محلي حقيقي على 8787 |
| `pnpm run project:db:test` | pgTAP في نسخة Supabase محلية معزولة |
| `pnpm run project:cloud-test --confirm-test-accounts` | اختبار حسابين اختباريين فعليين؛ مطالبات محلية بكلمات المرور مخفية |
| `pnpm run project:deploy --confirm-staging` | التحقق الكامل ثم نشر Worker staging؛ لا تعديل آلي للـDB البعيدة |
| `SITE_URL=https://YOUR_WORKER.workers.dev pnpm run project:smoke` | تحقق HTTP من الموقع المنشور وإعداداته، لا يثبت FCM أو Auth |
| `pnpm run project:release` | تحقق كامل ثم git archive من HEAD نظيف مع SHA256 وتقارير منفصلة في artifacts |

تبقى ملفات GitHub Actions اختيارية، ولا يلزم تفعيلها أو حل الفوترة للمرحلة الحالية. اترك النشر التلقائي معطلاً. لا تتجاوز الفحص الأمني عند ظهور خطأ. لا تنفذ أي أمر نشر قبل نجاح التحقق وتهيئة الحسابات.

## الوثائق
[النشر بالعربية](DEPLOYMENT-AR.md) · [التغيير](CHANGELOG.md) · [معايير القبول](ACCEPTANCE-CRITERIA.md) · [الاختبارات الفعلية](QA-REPORT.md) · [خطة الاختبار اليدوي](MANUAL-TEST-PLAN.md) · [حالة التنفيذ](IMPLEMENTATION-STATUS.md) · [التتبع](TRACEABILITY-MATRIX.md) · [التراجع](ROLLBACK.md) · [العوائق](KNOWN-ISSUES.md).

الترخيص AGPL-3.0-or-later؛ قبل إتاحة النسخة عبر الشبكة، وفر السورس الموافق وفق الترخيص. لا تنشر بيانات الحساب أو tokens أو كلمات مرور أو ملفات `.dev.vars*`.

## تصحيح v0.1.5 (مدمج)
ترجمة التشخيص كاملة، والاختبار ينتظر العامل النشط وملفات precache كافة ثم يعيد تحميل الموقع في وضع offline. النتيجة المستهدفة 11 PASS و1 SKIP سابق لـWebKit offline. لا تغييرات على القفل أو قاعدة البيانات.

## تصحيح v0.1.6
إزالة إسناد كلمة المرور غير المستخدم، وإعادة تنظيم تنظيف قاعدة الاختبار بحيث لا يخفي الخطأ الأساسي. لا تعطيل لقواعد ESLint ولا تغيير للتبعيات.

## تصحيح v0.1.8 — Security & Release Hygiene / DB QA correction
تسجيل منظم دون أسرار، تمييز اختبار رفض إعادة التوجيه في QA فقط، local_smtp، شبكة Docker مؤقتة loopback وفحص المنافذ قبل pgTAP، إخراج آمن لأوامر Supabase، دمج SOURCE_URL واستثناء .wrangler. لا تحديث للتبعيات أو SQL. شغّل project:verify ثم النشر بعد نجاحه.

إصلاح v0.1.8: استخدام stripVTControlCharacters، PostgreSQL-only QA، تحقق صريح من معرف الشبكة والمنافذ، تشخيص آمن، واشتراط نتيجة pgTAP موجبة. لا تتغير قاعدة البيانات السحابية.

## تصحيح عزل Docker (من v0.1.9)
وسيط Docker API محلي مؤقت خاص بعملية Supabase CLI على macOS/Linux يفرض HostIp=127.0.0.1 قبل إنشاء الحاوية ويتحقق من إنشاء قاعدة البيانات عبره ومن المنافذ الفعلية بعد البدء. لا تغيير عالمي لـDocker أو تجاوز للـgate. Windows غير معتمد لهذا المسار حتى اختبار named pipe آمن.

## v0.1.10 — تشخيص تشغيل قاعدة البيانات
مخرجات آمنة مباشرة، نبضة كل 15 ثانية مع آخر فئة عملية Docker، مهلة 600 ثانية للبدء و300 للاختبار و120 للإيقاف. عند المهلة يوقف مجموعة عملية CLI ويحاول تنظيف المشروع المعزول. لا يعد هذا إثباتًا لإصلاح سبب تعليق Docker الفعلي.

## v0.1.11 — تصحيح Docker ContainerWait
إرسال ترويسات استجابة Docker فورًا عبر `res.flushHeaders()` قبل بث الجسم. اختبار مقبس Unix يعيد إنتاج توقف النسخة السابقة عندما ينتظر العميل الترويسات قبل طلب start؛ ينجح بعد التصحيح. لا تغيير في فرض HostIp أو التحقق من العزل أو pgTAP أو المهلات أو التبعيات. نجاح Mac الفعلي معلق.
