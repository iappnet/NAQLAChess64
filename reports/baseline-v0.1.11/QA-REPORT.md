# تقرير الاختبارات — P0 v0.1.11
- v0.1.10 Mac: setup، 71 portable، 4 Vitest، TypeScript وESLint وVite وaudit PASS، SBOM 548. PostgreSQL healthy وعزل loopback مثبت؛ تهيئة المخطط معلقة عند container_wait. لم يبدأ pgTAP.
- v0.1.11: regression يعيد إنتاج تعليق النسخة السابقة عند حجب الترويسات، ثم ينجح مع التصحيح. نتائج فعلية مستقلة في reports/portable-unit-tests.tap وreports/wait-regression-before.tap.
- لا Docker Desktop أو Node 24/pnpm في بيئة إعداد الحزمة؛ لا إثبات جديد لنجاح ESLint 10 الكامل أو E2E أو pgTAP أو النشر.
- SQL وlockfile مطابقان للإصدار السابق. SBOM جرد سابق ببيانات الإصدار المحدثة؛ يعاد توليده على Mac.
