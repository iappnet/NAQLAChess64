# تقرير الاختبارات — P0 v0.1.9
- v0.1.8 على Mac: setup PASS، 61 portable، 4 Vitest، 11 E2E، 1 skip، audit صفر، SBOM 548؛ Docker رفض NON_LOOPBACK_BINDING قبل pgTAP.
- v0.1.9: نتائج الاختبارات المستقلة الفعلية في reports/portable-unit-tests.tap. تشمل نقل HTTP عبر Unix socket إلى daemon تجريبي، لا Docker حقيقي.
- Node 22.16.0 في بيئة إعداد الحزمة؛ لا Node 24/pnpm/Docker، لذا ESLint الكامل وTypeScript الكامل وVite/Vitest/E2E وpgTAP والتدقيق الحي والنشر غير منفذة لهذا الإصدار هنا.
- Lockfile وSQL لم يتغيرا. SBOM يحمل جرد الإصدار السابق مع تحديث بيانات الإصدار؛ يعاد توليده على جهاز المالك.
- P0 قبول معلق؛ P1 لم تبدأ.
