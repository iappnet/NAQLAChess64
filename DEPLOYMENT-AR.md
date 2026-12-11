# نشر P2 v0.3.2
اتبع docs/P2-TEST-AR.md واستكمل التفعيل والاختبارات. احفظ package.json وpnpm-lock.yaml الناتجين ضمن السورس النهائي. لا تنقل .dev.vars.staging أو الأصول المولدة إلى Git. بعد القبول: `pnpm run project:deploy --confirm-staging` ثم smoke وcloud-test على عنوان HTTPS. لا تنفذ migration سحابية. Google Login مؤجل. GitHub update deferred until P2 acceptance.
