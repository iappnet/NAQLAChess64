# تقرير الاختبارات — P0 v0.1.6

## نتائج v0.1.5 على جهاز المستخدم
Node 24.24.0 وpnpm 10.11.0، Preflight وFrozen Lockfile وتثبيت 418 حزمة وتدقيق ما قبل التثبيت: PASS؛ 44/44 portable PASS، فحص TypeScript الكامل PASS. ESLint FAIL (خطآن)، لذلك لم يصل setup إلى Vitest أو Vite أو التدقيق النهائي أو SBOM. لا نتائج Playwright جديدة. نتائج v0.1.4 السابقة: 8 PASS، 1 FAIL Offline Chromium، 1 SKIP Offline WebKit.

## نتائج v0.1.6 في بيئة إنشاء الحزمة
| الاختبار | النتيجة |
|---|---|
| Node portable | 49/49 PASS — reports/portable-unit-tests.tap |
| Local DevOps DB orchestration | 5/5 PASS — أدوات Docker وpnpm/Supabase محاكية، ليست قاعدة حقيقية |
| JS/MJS syntax | PASS — reports/script-syntax.log |
| Lockfile / SQL migration | مطابقان للإصدار v0.1.5 |
| ESLint 10 / TypeScript كامل / Vitest / Vite / Playwright / pgTAP / audit حي | NOT RUN |

أزيل الإسناد غير المستخدم لكلمة المرور، دون ادعاء مسح الذاكرة الآمن. إدخال كلمة المرور المخفي وعدم تسجيلها في الملفات محفوظان. فصل معالجة فشل اختبار قاعدة البيانات عن فشل التنظيف يحافظ على الخطأين ويمنع نجاح البوابة خطأً. اختبارات المحاكاة الخمسة تعمل على POSIX (Linux/macOS)، متخطاة على Windows لخصوصية fixture. لا تغييرات على منطق Offline أو الاختبار من v0.1.5. لا تعطيل لقواعد ESLint.

البيئة: Linux، Node 22.16.0، لا pnpm/Node 24/ESLint 10، وفشل DNS لسجل npm موثق. لا ادعاء اجتياز التهيئة المتكاملة. يجب إعادة تشغيل project:setup ثم test:e2e على جهاز المستخدم. P0 غير معتمدة وP1 لم تبدأ.
