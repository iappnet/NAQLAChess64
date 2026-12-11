# P1 — Chess Rules & Board Engine v0.2.2
خط أساس P0 v0.1.11 المعتمد للانتقال، موثق في reports/baseline-v0.1.11/. جميع متطلبات البنية التحتية مستمرة. أنواع اللعب Standard وChess960 فقط.
| المحرك | نطاق P1 |
|---|---|
| Rules & Variant | Chessops، legal moves، تبييت 960، ترقية، en passant، كشف مات/ردب، تعادل claim/automatic |
| Starting Position | Scharnagl 0–959 + عشوائي، Standard مستقل |
| Board & Interaction | Chessground، touch/drag/click، قلب وثيم، أسهم/علامات، إدخال UCI بديل للوحة المفاتيح |
| Local Game State | سجل SAN/UCI/FEN، تعاقب، نتيجة، undo/replay، تصدير واستيراد PGN mainline، حفظ محلي دون حساب |
| Clock | دقائق وزيادة، pause/resume، timeout، حفظ واستعادة |
| QA | Perft، 960 starts، Python-chess differential 10,000 positions، اختبارات الوحدة والمتصفح وP0 regression |
لا تبدأ P2 قبل قبول P1. القيود في KNOWN-ISSUES.md.
