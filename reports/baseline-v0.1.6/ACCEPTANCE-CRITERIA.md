# Stage gate P0 — v0.1.6
PASS (baseline) يعني نتيجة مثبتة لدى المستخدم في v0.1.3 فقط؛ تعاد اختبارات الإصدار الجديد. لا يعتبر mock أو فحص صياغة إثباتًا للنشر.

| ID | المعيار | الحالة |
|---|---|---|
| AC01 | frozen install / Vite / Worker | v0.1.3 PASS؛ v0.1.6 NOT RUN |
| AC02 | Local DevOps: TypeScript, ESLint, Vitest, E2E, pgTAP, audit, SBOM | 49 portable PASS؛ v0.1.5 TypeScript PASS وESLint FAIL؛ المتكامل v0.1.6 NOT RUN |
| AC03 | health/config/auth protection + real runtime | baseline PASS؛ core portable PASS؛ Wrangler E2E الجديد NOT RUN |
| AC04 | تسجيل بريد وتأكيد ودخول وخروج واستعادة وGoogle بعد تهيئته | baseline تسجيل وتأكيد ودخول PASS؛ الاستعادة وGoogle واختبار الخروج الجديد متبقية |
| AC05 | ضيف محلي دون Auth، سحابي عند تهيئة اختبار مغلق | baseline E2E PASS؛ تكرار مطلوب |
| AC06 | عزل القراءة/الكتابة بين حسابين وحماية الحقول | سياسات baseline مثبتة؛ pgTAP 13 وcloud-acceptance NOT RUN |
| AC07 | RTL/LTR والتفضيلات والرقعة وAccessibility | v0.1.4 RTL/LTR والمظهر PASS؛ ترجمة التشخيص v0.1.6 تحتاج اختبار المتصفح |
| AC08 | PWA تثبيت/offline وIndexedDB | v0.1.4 Chromium FAIL؛ v0.1.6 فحص الجاهزية في SW VM PASS، متصفح وأجهزة NOT RUN |
| AC09 | نشر Worker staging فعلي | PENDING |
| AC10 | FCM تسجيل وإشعار أمامي وخلفي وإلغاء | baseline استقبال على Mac PASS؛ v0.1.6 والموقع المنشور PENDING |
| AC11 | صفر ثغرات مكتشفة في التدقيق الحالي، لا أسرار | v0.1.5 audit قبل التثبيت صفر؛ نفس القفل؛ live re-audit pending |
| AC12 | SBOM مثبت ومراجعة التراخيص | baseline موجود؛ تجديد SBOM والمراجعة مطلوبة |
| AC13 | Standard/Chess960 فقط، لا لعب وهمي | portable PASS؛ baseline browser PASS |
| AC14 | نشر/تراجع موثقان، gate يوقف النشر عند الفشل | اختبارات gate محاكية PASS؛ نشر/تراجع فعلي NOT RUN |
| AC15 | رابط السورس الموافق والتراخيص | المستودع موجود؛ نشر v0.1.6 ومراجعة التراخيص قبل الإتاحة العامة متبقيان |

لا يلزم GitHub Actions أثناء التطوير، ولا تخفيف لمعيار الجودة. لا اعتماد P0 حتى إغلاق البنود بالنتائج الفعلية.
