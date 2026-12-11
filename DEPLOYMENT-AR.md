# دليل تشغيل ونشر NAQLAChess64 P0

## 1 — البيئة والأدوات
استخدم Terminal في macOS أو PowerShell في Windows؛ أوامر pnpm وwrangler مشتركة. لا ترفع ملفات `.dev.vars*` أو `.env` أو بيانات حساباتك. Docker مطلوب لاختبارات Supabase المحلية فقط. ثبّت Node.js 24.24.0 وGit، ثم من مجلد المشروع:

```sh
nvm install 24.24.0
nvm use 24.24.0
npm install --global pnpm@10.11.0
node -v
pnpm -v
pnpm run project:setup
```

الأمر `nvm use 24.24.0` خاص ببيئة NVM؛ على Windows استخدم مدير Node المناسب. Node 22.24.0 لم يعد مطابقًا بسبب Firebase 13.5.0 و@firebase/ai 3.2.0؛ الإصدار الجديد يعتمد Node 24.24.0. لا يلزم تغيير Node الافتراضي للمشاريع الأخرى. `pnpm run project:setup` ينفذ الفحص، ثم يستخدم القفل المصحح المرفق (ويولد lockfile عند غيابه)، ويتحقق منه بوضع frozen قبل تدقيق جميع مستويات الثغرات (حتى Low)، ثم التثبيت والتحقق من CLI واختبارات Node وTypeScript وESLint وVitest والبناء والتدقيق وSBOM. أي فشل يوقف المسار. لا تستخدم `--force` أو `--ignore-peer-dependencies` أو `audit --ignore` أو تعطّل فحص الأمان. لا تنسخ أي lockfile تاريخي من reports إلى الجذر. قفل الجذر مشتق من القفل المولد على جهازك في v0.1.2 مع تغيير minimatch فقط. بعد نجاح الحل، ثبّت `pnpm-lock.yaml` الجديد في Git. لتشخيص أي فشل، أرسل رسالة الخطأ و`artifacts/audit-report.json` إن وُجد وملف القفل الجديد إن وُلد، دون أسرار. تشغيل GitHub Actions يحتاج قفلًا جديدًا ومراجعًا.

**تسمية الموارد:** Cloudflare Worker وSupabase واسم Firebase Project هي `naqlachess64`. إذا كان Firebase Project ID محجوزًا عالميًا، استخدم المعرف الذي تخصصه الخدمة وسجله في FIREBASE_PROJECT_ID. Supabase project ref ليس الاسم المعروض. يبقى `staging` اسمًا منطقيًا لبيئة النشر وأوامر Wrangler وGitHub Environment فقط، ولا ينشئ Worker باسم `naqlachess64-staging`. الإنتاج محجوب بأمر pnpm في P0.

## 2 — Supabase (بيئة التطوير)
1. افتح https://supabase.com/dashboard وأنشئ مشروعًا جديدًا `naqlachess64` مستقلًا عن بلوتك؛ اختر منطقة قريبة من الجمهور المتوقع واحفظ كلمة مرور قاعدة البيانات في مدير كلمات المرور.
2. Project Settings / API Keys: خذ Project URL وPublishable key فقط (أو legacy anon key). لا تستخدم secret/service_role في المتصفح أو Worker P0.
3. Authentication → Providers → Email: فعّل التسجيل، تأكيد البريد، وحدد طول كلمة المرور 8 على الأقل. استخدم SMTP خاصًا بك للاختبار خارج قيود البريد الافتراضي. Google اختياري حتى تُكمل إعداد OAuth: أنشئ OAuth client في Google Cloud، أضف callback الذي يعرضه Supabase، ثم أضف Client ID وSecret في Supabase فقط. بعد ذلك غيّر GOOGLE_ENABLED إلى true في env.staging.vars داخل wrangler.jsonc. لا تضف Google client secret إلى Git أو Worker.
4. Authentication → URL Configuration: ضع رابط Cloudflare staging النهائي كـSite URL، وأضف الرابط نفسه مع `/` إلى Redirect URLs؛ أضف `http://127.0.0.1:8787/` و`http://localhost:8787/` للاختبار فقط. لا تستخدم wildcard واسعًا في الإنتاج. تدفق PKCE يتطلب فتح رابط البريد في المتصفح نفسه حيث بدأ التسجيل أو الاستعادة.
5. الضيف المحلي متاح دون حساب؛ الضيف السحابي اختياري. يبقى ANONYMOUS_ENABLED=false افتراضيًا. لا تفعّله على الإنترنت العام قبل إعداد حماية CAPTCHA المناسبة وربطها (خارج P0). للاختبار المغلق فقط فعّل Anonymous Sign-ins في Supabase ثم قيمة العلم. لا تستخدم نفس قاعدة بيانات بلوتك.
6. طبّق migration من السورس، لا تنسخ SQL يدويًا إلى الإنتاج:

```sh
pnpm exec supabase login
pnpm exec supabase link --project-ref YOUR_STAGING_PROJECT_REF
pnpm exec supabase db push --dry-run
pnpm exec supabase db push
```

تأكد من ظهور public.profiles وRLS. اسم الملف `20261210000100_foundation.sql`. لا تغيّر الـmigration بعد تطبيقه؛ استخدم migration جديدة لاحقًا.

## 3 — Firebase (بيئة التطوير)
1. افتح https://console.firebase.google.com وأنشئ مشروعًا `naqlachess64` (يمكن تعطيل Analytics). استخدم Project ID الفعلي إذا كان الاسم العالمي محجوزًا.
2. أضف Web App باسم `NAQLAChess64`; انسخ apiKey, projectId, messagingSenderId, appId, authDomain من إعدادات التطبيق العامة.
3. Project settings → Cloud Messaging → Web Push certificates → Generate key pair؛ انسخ المفتاح العام VAPID. تحقق من تفعيل Cloud Messaging API وFCM Registration API عند الحاجة. لا ترسل Service Account JSON أو private VAPID key.
4. التسجيل التجريبي يتم من صفحة System status بعد النشر. هذه المرحلة تستقبل اختبار FCM؛ الإرسال من أحداث المباريات وتخزين الرموز على الخادم في P6/P7.

## 4 — اختبار محلي بالمتصفح
انسخ `.dev.vars.example` إلى `.dev.vars.staging` واملأ القيم العامة، بما فيها SOURCE_URL إن توفر. في Mac: `cp .dev.vars.example .dev.vars.staging`؛ في PowerShell: `Copy-Item .dev.vars.example .dev.vars.staging`.

```sh
pnpm worker:dev
```

افتح `http://127.0.0.1:8787` (عنوان loopback يعد سياقًا آمنًا للـPWA)، جرّب اللغتين والحساب والتفضيلات. اختبار API يعمل دون تهيئة لكنه يبلغ عن عدم التهيئة. لا تستخدم `pnpm preview` للتحقق من الـAPI؛ استخدم Wrangler. وضع `pnpm dev` للتطوير السريع مع Worker منفصل على 8787، ولا يختبر PWA الإنتاجي.

## 5 — Cloudflare Workers
1. افتح https://dash.cloudflare.com → Workers & Pages. فعّل workers.dev subdomain إن لم يكن موجودًا. استخدم حسابك نفسه مع مشروع مستقل؛ لا تستخدم Pages Deploy بالتوازي مع GitHub Actions.
2. سجّل الدخول محليًا: `pnpm exec wrangler login` ثم `pnpm exec wrangler whoami`.
3. أنشئ Worker تجريبيًا بالنشر الأولي: `pnpm deploy:staging` بعد نجاح `pnpm run project:setup` (قبل إعداد القيم يعرض عدم التهيئة، لا تشارك الرابط للمستخدمين). أضف رابط workers.dev الناتج إلى Supabase Redirect URLs.
4. أضف القيم التالية واحدة واحدة عبر `pnpm exec wrangler secret put NAME --env staging`، أو من Settings → Variables and Secrets. القيم Client public وليست كلمات مرور؛ استخدم secret bindings لتفادي نشرها في المستودع. لا تُدخل service_role.

| NAME | القيمة |
|---|---|
| SUPABASE_URL | Project URL |
| SUPABASE_PUBLISHABLE_KEY | Publishable أو anon key |
| FIREBASE_API_KEY | apiKey |
| FIREBASE_PROJECT_ID | projectId |
| FIREBASE_MESSAGING_SENDER_ID | messagingSenderId |
| FIREBASE_APP_ID | appId |
| FIREBASE_AUTH_DOMAIN | authDomain (اختياري) |
| FIREBASE_VAPID_KEY | Web Push public key |
| SOURCE_URL | https://github.com/YOUR_OWNER/NAQLAChess64 (مستودع السورس المتوافق) |

5. بعد إضافة القيم `pnpm deploy:staging`. افتح `/api/health` وتأكد من version 0.1.3 وphase P0 وconfigured كلاهما true. `/api/config` يعرض القيم العامة المسموح بها فقط؛ ليس إثباتًا للاتصال. `/api/me` بدون Authorization يجب أن يعيد 401. افتح الموقع وجرب تسجيل الدخول وتحديث الاسم. لا تشغّل production في P0.
6. اختبار النشر: macOS/Linux `STAGING_URL=https://YOUR_WORKER.workers.dev node scripts/smoke.mjs`، PowerShell `$env:STAGING_URL='https://YOUR_WORKER.workers.dev'; node scripts/smoke.mjs`. هذا يفحص الوصول والإعدادات فقط وليس اتصال Auth أو FCM الحقيقي.

## 6 — GitHub Actions
1. أنشئ public repository باسم `NAQLAChess64`. تأكد من خلوه من بياناتك الخاصة. ارفع محتويات مجلد المشروع (بما فيها `.github` والـlockfile). مثال:

```sh
git init -b main
git add .
git commit -m "P0 v0.1.3 corrective candidate"
git remote add origin https://github.com/YOUR_OWNER/NAQLAChess64.git
git push -u origin main
```

إذا لم تتمكن من توليد lockfile محليًا، بعد أول رفع اذهب إلى Actions → Bootstrap dependency lock → Run workflow؛ نزّل artifact ثم ضع pnpm-lock.yaml في الجذر وراجعه وارفعه. CI يتوقف عمدًا إذا لم يوجد lockfile.
2. Settings → Actions → General: السماح بالـActions اللازمة، Default workflow permissions = Read. Settings → Branch protection/rulesets: اشترط نجاح `verify` و`database` قبل الدمج، وراجع أي تغيير في workflow. إذا لم تتوفر الحماية في خطتك، نفّذ المراجعة يدويًا قبل الدمج.
3. Actions → CI - P0 quality gate: راجع كل مهمة، ونزّل qa-build-reports. يمنع النشر إذا فشل اختبار أو audit. الخطوة الخاصة بـPlaywright تحتاج Chromium وWebKit ويجري تثبيتهما آليًا.
4. لتفعيل النشر التلقائي بعد النجاح: Settings → Environments → New environment `staging`. أضف Environment Secrets `CLOUDFLARE_API_TOKEN` (صلاحية Workers Scripts Edit على الحساب المحدد فقط)، `CLOUDFLARE_ACCOUNT_ID`، `SUPABASE_ACCESS_TOKEN`، `SUPABASE_DB_PASSWORD`. Environment Variables: `SUPABASE_PROJECT_REF` و`STAGING_URL`. في Repository Variables أضف `ENABLE_STAGING_DEPLOY=true` فقط بعد النشر الأول وإعداد الخدمات. لا تسمح بتمرير أسرار إلى PR من fork. استخدم GitHub Environment approval إن توفر. الإجراء ينشر فقط commit ناجحًا من main، وليس PR، ويتحقق من HEAD قبل النشر. احصر الرموز والصلاحيات في staging.
5. لا تفعل Workers Builds automatic deployment في Cloudflare مع هذا المسار لتفادي تكرار النشر. لا يوجد نشر تلقائي للإنتاج في P0.

## 7 — اختبار قاعدة البيانات محليًا (اختياري محليًا، إلزامي في CI)
شغّل Docker Desktop/Engine:

```sh
pnpm exec supabase start
pnpm exec supabase db reset --local
pnpm db:test
pnpm exec supabase stop --no-backup
```

**لا تستخدم db reset دون --local.** القيم المحلية من `pnpm exec supabase status`؛ لا ترفعها. راجع MANUAL-TEST-PLAN.md للاختبار الفعلي على staging.

## 8 — إرسال نتائج التجربة
أرسل رابط staging العام، نسخة من أسماء الاختبارات/حالاتها، artifacts من CI، Console errors بعد إخفاء الأسرار والرموز، وأي خطأ مع Request ID. لا ترسل بيانات الحساب أو access tokens. إذا فشل build أرسل النص الكامل لرسالة الخطأ. لا تنتقل إلى P1 إلى أن يتم إغلاق معايير P0.

## المراجع الرسمية
- https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/
- https://developers.cloudflare.com/workers/wrangler/environments/
- https://supabase.com/docs/guides/auth/auth-anonymous
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/deployment/database-migrations
- https://firebase.google.com/docs/cloud-messaging/web/get-started
- https://firebase.google.com/docs/cloud-messaging/web/receive-messages
- https://docs.github.com/actions
