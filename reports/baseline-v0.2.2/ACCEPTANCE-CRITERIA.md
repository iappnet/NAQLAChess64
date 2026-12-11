# قبول P1 — v0.2.2
| ID | المعيار | الدليل المطلوب |
|---|---|---|
| P1-01 | Standard وChess960 فقط | اختبار variant allowlist وFEN/PGN |
| P1-02 | قواعد قانونية، ترقية، أخذ بالتجاوز، كش ومات وردب، تبييت النوعين | chess-rules.node.test.ts + Perft + oracle |
| P1-03 | 960 وضعية مرقمة فريدة؛ الفيلان متعاكسا اللون والملك بين القلعتين | 960 generator test وpython-chess (ناجحان في v0.2.0؛ إعادة تحقق للمرشح) |
| P1-04 | واجهة رقعة حقيقية drag/touch/click، RTL/LTR، ثيم، قلب، أسهم | Playwright + اختبار يدوي |
| P1-05 | SAN/UCI/FEN/PGN mainline، رفض مدخلات غير قانونية | round-trip tests؛ PGN المعقد غير مدعوم في هذا المرشح |
| P1-06 | ساعة محلية وإضافة وpause/resume وtimeout | اختبارات الساعة المستقلة + قواعد + E2E يدوي |
| P1-07 | التراجع والاستعراض وحفظ المباراة وفتحها دون شبكة | اختبارات storage + browser + physical iPhone |
| P1-08 | Reference Perft (standard depth 4, Kiwipete depth 3) + 10,000 وضعية + 960 starts | test:chess وtest:chess-reference |
| P1-09 | لا انحدار P0؛ جميع بوابات التدقيق والبناء وDocker وCloud Acceptance | project:verify وcloud-test وsmoke |
| P1-10 | قبول المستخدم بعد التحقق الواقعي، وإغلاق أي ملاحظات قبل P2 | نتائج فعلية |
| P1-11 | اختيار استكمال/بدء، توقيت عربي وإنجليزي، إعادة المباراة، أدوات متقدمة مطوية | اختبارات v0.2.2 على Chromium وWebKit + اختبار يدوي بمباراة قديمة |
