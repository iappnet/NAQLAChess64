# مصفوفة تتبع متطلبات P0

| المتطلب | المسار | الاختبار / القبول |
|---|---|---|
| F01 | package.json, pnpm-workspace.yaml, tsconfig.json | AC01/02 |
| F02 | apps/web/public/icon.*, apps/web/src/style.css | M01/03 |
| F03 | packages/localization, design-system, preferences.ts | M01/02, E2E |
| F04 | App.tsx | E2E, M01/04 |
| F05 | build-sw.mjs, sw-runtime.js, local-db.ts, manifest | E2E offline, M11/12 |
| F06 | apps/api/src/index.ts, shared-contracts, openapi.yaml | portable tests, HTTP smoke, M15 |
| F07 | App.tsx, services.ts | M04–M09 |
| F08 | supabase/migrations, supabase/tests | portable tests, pgTAP, M10 |
| F09 | wrangler.jsonc, smoke.mjs | M15/17 |
| F10 | push.ts, fcm-sw.ts | portable config test, M13/14 |
| F11 | .github/workflows | AC01/02, M17 |
| F12 | API, _headers, diagnostics | portable tests, M15/16 |
| F13 | LICENSE, SBOM.json, sbom.mjs, THIRD-PARTY-NOTICES.md | AC12/15, M18 |
| F14 | VARIANTS, home preview | portable variant test, E2E |
