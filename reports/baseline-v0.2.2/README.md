# NAQLAChess64 | نقلة — P1 v0.2.2 candidate
Standard Chess وChess960 فقط. لعب محلي بلا حساب أو اشتراك. React/Vite/TypeScript، Chessops، Chessground، PWA، Cloudflare/Supabase/Firebase كما في P0. ترخيص AGPL-3.0-or-later. P0 v0.1.11 مثبت بالوسم، P1 مرشح يحتاج تحققًا فعليًا قبل النشر.

## تشغيل Mac
```sh
nvm use default
pnpm run project:setup
pnpm run test:chess
pnpm run project:dev
```
افتح http://127.0.0.1:8787/#play. انقل `.dev.vars.staging` فقط محليًا من P0. لا تنشر قبل اختبارات [P1 بالعربية](docs/P1-TEST-AR.md) و`project:verify` والمرجع المستقل والقبول اليدوي. لا تغييرات على Supabase schema.

[حالة التنفيذ](IMPLEMENTATION-STATUS.md) · [القبول](ACCEPTANCE-CRITERIA.md) · [نتائج فعلية](QA-REPORT.md) · [الملاحظات](KNOWN-ISSUES.md) · [خطة الاختبارات](MANUAL-TEST-PLAN.md) · [النشر](DEPLOYMENT-AR.md) · [التراجع](ROLLBACK.md) · [خارطة الطريق](ROADMAP.md).
