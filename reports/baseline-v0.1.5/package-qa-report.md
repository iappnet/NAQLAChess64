# تقرير الاختبارات الفعلية — P0 v0.1.5

## نتائج جهاز المستخدم للإصدار السابق v0.1.4 (11 ديسمبر 2026)
- Preflight، frozen lockfile، تثبيت 418 حزمة، تدقيق قبل التثبيت: PASS؛ 554 تبعية، صفر تنبيهات. Portable: 40/40 PASS.
- TypeScript: FAIL TS2740 بسبب 12 مفتاح ترجمة عربية مفقودًا؛ لم يصل setup إلى lint أو Vitest أو التدقيق النهائي أو SBOM.
- Vite build منفصل PASS؛ 295.76 KB للجزء الرئيسي بدل 615.63 KB؛ إجمالي JS 621.71 KB غير مضغوط عبر ثلاثة أجزاء. Worker المحلي وGET /api/me و/api/diagnostics HTTP 200.
- Playwright: 8 PASS، 1 FAIL Chromium offline، 1 SKIP WebKit offline. نجحت اختبارات اللغة والمظهر وruntime مع upstream محاكى. سجل TypeError أثناء اختبار redirect متوقع في هذا الاختبار.
- Trace: انتهى waitForFunction قبل اكتمال جلب ملفات precache؛ بدأ reload عند 5783.919ms وفشل بعد نحو 3.6ms، واستمر طلب CSS من العامل حتى 5798.353ms. السبب المرجح/المدعوم بقوة انتظار predicate غير المتزامن، لا دليل على أن قطع الشبكة حدث بعد جاهزية العامل. إعادة اختبار حقيقي مطلوبة.

## نتائج v0.1.5 داخل بيئة إعداد الحزمة
| الاختبار | النتيجة |
|---|---|
| Node portable | 44/44 PASS — reports/portable-unit-tests.tap |
| TypeScript strict — messages.ts, offline.ts | PASS — reports/targeted-typecheck.log؛ لا يعني اجتياز المشروع بالكامل |
| JS/MJS syntax | PASS — reports/script-syntax.log |
| lockfile / migration | مطابقان لـv0.1.4 دون تعديل |
| Service Worker simulated | PASS: readiness true لجميع الملفات وfalse عند غياب ملف، مع اختبارات التخزين السابقة |
| Browser E2E | NOT RUN؛ 12 حالة معرفة (11 مستهدفة، 1 skip سابق WebKit offline) |
| تثبيت/تدقيق حي/ESLint/Vitest/Vite/Wrangler/pgTAP/Cloud | NOT RUN |

بيئة الإنشاء: Node 22.16.0، لا pnpm أو Node 24، Chromium المحلي رفض التنقل إلى localhost بسبب ERR_BLOCKED_BY_ADMINISTRATOR. لا ادعاء تشغيل المتصفح الكامل. نتائج v0.1.4 محفوظة تاريخيًا في reports/baseline-v0.1.4، ونتائج الاختبارات السابقة لا تنسب للإصدار الجديد. لا اعتماد P0 قبل الاختبار المحلي والسحابي، ولا P1.
