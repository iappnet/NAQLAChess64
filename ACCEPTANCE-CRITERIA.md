# Stage gate P0 — v0.1.11
PASS (baseline) يشمل نتائج المستخدم حتى v0.1.6؛ الجدول التاريخي في reports/baseline-v0.1.6. تعاد اختبارات v0.1.11. v0.1.8: setup وESLint و61 portable و4 Vitest و11 E2E نجحت على Mac؛ فشل Docker NON_LOOPBACK_BINDING؛ لا اعتماد نهائي. لا يعتبر mock أو فحص صياغة إثباتًا للنشر.

| ID | المعيار | الحالة |
|---|---|---|
| AC01 | frozen install / Vite / Worker | v0.1.6 PASS؛ v0.1.11 pending |
| AC02 | Local DevOps: TypeScript, ESLint, Vitest, E2E, pgTAP, audit, SBOM | 72 portable PASS (بيئة إعداد الحزمة)؛ v0.1.6 متكامل PASS؛ v0.1.11 pending |
| AC03 | health/config/auth protection + real runtime | v0.1.6 Worker E2E وCloud Acceptance PASS؛ v0.1.9 E2E PASS؛ v0.1.11 E2E pending |
| AC04 | تسجيل بريد وتأكيد ودخول وخروج واستعادة وGoogle بعد تهيئته | v0.1.6 تسجيل/تأكيد/دخول PASS؛ الاستعادة وGoogle متبقية |
| AC05 | ضيف محلي دون Auth، سحابي عند تهيئة اختبار مغلق | v0.1.6 E2E PASS؛ إعادة الاختبار مطلوبة |
| AC06 | عزل القراءة/الكتابة بين حسابين وحماية الحقول | v0.1.6 pgTAP 13/13 وCloud Acceptance 13/13؛ v0.1.11 pending |
| AC07 | RTL/LTR والتفضيلات والرقعة وAccessibility | v0.1.6 E2E PASS؛ إعادة الاختبار مطلوبة |
| AC08 | PWA تثبيت/offline وIndexedDB | v0.1.6 Chromium PASS؛ iPhone فعلي pending |
| AC09 | نشر Worker staging فعلي | v0.1.6 PASS؛ v0.1.11 pending |
| AC10 | FCM تسجيل وإشعار أمامي وخلفي وإلغاء | FCM محليًا مثبت سابقًا؛ المنشور pending |
| AC11 | صفر ثغرات مكتشفة في التدقيق الحالي، لا أسرار | v0.1.6 صفر تنبيهات؛ قفل مطابق؛ live audit pending |
| AC12 | SBOM مثبت ومراجعة التراخيص | 548 مكونًا من SBOM v0.1.6؛ إعادة توليد ومراجعة مطلوبة |
| AC13 | Standard/Chess960 فقط، لا لعب وهمي | portable PASS؛ E2E baseline PASS |
| AC14 | نشر/تراجع موثقان، gate يوقف النشر عند الفشل | v0.1.6 نشر PASS؛ rollback pending |
| AC15 | رابط السورس الموافق والتراخيص | رفع السورس الموافق ومراجعة التراخيص pending |
| AC16 | Logging: QA expected INFO، real ERROR، timeout WARN، لا أسرار | portable PASS؛ Wrangler E2E pending |
| AC17 | loopback network + actual port verification + cleanup | mock PASS؛ v0.1.10 Mac loopback مثبت لحاوية الاختبار، دورة التشغيل والاختبار v0.1.11 pending |
| AC18 | local_smtp وإخراج DB آمن | تعديل local_smtp ثبت على Mac؛ redaction mock PASS؛ إعادة DB مطلوبة |
| AC19 | release config and lock integrity | portable/hash PASS؛ full gate pending |
| AC20 | مخرجات آمنة مباشرة، مهلة CLI، Upgrade Unix | اختبارات مستقلة PASS؛ Docker Desktop actual pending |

| AC21 | Docker ContainerWait: acknowledgment before exit body | regression reproduced before fix and PASS after fix؛ Mac actual pending |

لا يلزم GitHub Actions أثناء التطوير، ولا تخفيف لمعيار الجودة. لا اعتماد P0 حتى إغلاق البنود بالنتائج الفعلية.
