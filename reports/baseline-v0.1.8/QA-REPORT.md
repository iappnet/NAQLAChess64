# تقرير الاختبارات — P0 v0.1.8
## نتائج المستخدم السابقة
- v0.1.6: 49 portable + 4 Vitest + 11 Playwright + 13 pgTAP + 13 Cloud Acceptance. تم النشر والاختبار السحابي. اختبار iPhone الفعلي متبقٍ.
- v0.1.7: 55 portable وTypeScript وVite و11 Playwright ناجحة؛ ESLint no-control-regex فشل؛ Docker start/stop نجحا لكن فحص المنافذ رفض البيئة ولم ينفذ pgTAP. audit صفر تنبيهات. سجل المخرجات لم يكشف المفاتيح.
## v0.1.8 — نتائج الإنشاء
- Portable: 61/61، باستخدام Node 22.16.0 في بيئة إعداد الحزمة (راجع TAP). محاكاة Docker فقط.
- فحص صياغة MJS/JS، وفحص TypeScript للـWorker والعقود: انظر reports.
- القفل وملفات SQL مطابقة. لا تغييرات في التبعيات.
- لم يتوفر Node 24 أو pnpm أو Docker؛ ESLint 10 الكامل، TypeScript الكامل، Vite، Vitest، Playwright، Docker الحقيقي، pgTAP، التدقيق الحي والنشر غير منفذة هنا. لا تعتبر هذه الحزمة معتمدة حتى نجاحها على Mac.
## حدود التحقق
سبب رفض Docker السابق غير محدد في السجل (الفحص القديم لا يعيد سببًا). التغيير يقلل الخدمات إلى PostgreSQL، ويوحد الشبكة المؤقتة، ويضيف تحققًا فعليًا من هوية الحاويات والمنافذ وتشخيصًا مقيدًا. لا يقبل عناوين wildcard أو منافذ غير مؤكدة. اختبار iPhone offline متبقٍ.
