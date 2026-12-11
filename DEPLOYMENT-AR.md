# دليل تشغيل ونشر NAQLAChess64 — P0 v0.1.11

## 1 — تحديث الإصدار الحالي بأمان
الاسم المعتمد `naqlachess64` للخدمات، و`NAQLAChess64` للمستودع. `staging` اسم منطقي فقط. GitHub Actions معطل مؤقتًا بقرار المالك، لا يلزم شراء أي خطة. قفل التبعيات لم يتغير؛ لا تستبدله ولا تستخدم audit fix. لا تعطل engine-strict أو Security Gate. لا تحتاج إلى إنشاء Supabase أو Firebase مرة أخرى.

1. احتفظ بمجلد v0.1.10 كاملًا (مع .git وملف الإعدادات المحلي) كنسخة رجوع. فك v0.1.11 في مجلد جديد.
2. انسخ `.dev.vars.staging` فقط من المشروع القديم إلى المجلد الجديد؛ لا تنقل `node_modules` أو dist أو caches. إذا كنت تريد المحافظة على مستودع Git المحلي فادمج محتويات الحزمة في نسخة عمل المستودع، مع استثناء `.git` وملفات الإعدادات المحلية. تحقق باستخدام `git status` و`git check-ignore .dev.vars.staging` قبل أي رفع. لا ترفع ملفات الأسرار أو تقارير فيها بيانات شخصية. لا تستخدم `git push --force`.
3. داخل المجلد الجديد:

```sh
nvm use 24.24.0
pnpm run project:setup
pnpm exec playwright install chromium webkit
pnpm run test:e2e
```

تتوقف التهيئة عند أي خطأ. تقارير Playwright في `playwright-report` و`test-results` و`artifacts/playwright.json`. يعمل Playwright على Worker منفصل 8788 وfixture upstream على 8790، دون استخدام `.dev.vars.staging`. لا تضع أسرارًا في `.dev.vars.qa` أو `.dev.vars` العامة، ولا تنشر QA. إذا كان المنفذ محجوزًا أوقف العملية التي تستخدمه فقط بعد التأكد منها.

4. التشغيل:

```sh
pnpm run project:dev
```

أعد فتح http://127.0.0.1:8787 أونلاين، ثم reload ليتم تحديث Service Worker. جرّب Settings باللغتين، offline reload، الحساب وحفظ الاسم والإشعارات. إذا لزم مسح بيانات الموقع، افعل ذلك في متصفح اختباري مع العلم أنه يمسح الجلسة والتفضيلات. لا تمسح بيانات Supabase.

## 2 — Supabase (بيئة التطوير)
1. افتح https://supabase.com/dashboard وأنشئ مشروعًا جديدًا `naqlachess64` مستقلًا عن بلوتك؛ اختر منطقة قريبة من الجمهور المتوقع واحفظ كلمة مرور قاعدة البيانات في مدير كلمات المرور.
2. Project Settings / API Keys: خذ Project URL وPublishable key فقط (أو legacy anon key). لا تستخدم secret/service_role في المتصفح أو Worker P0.
3. Authentication → Providers → Email: فعّل التسجيل، تأكيد البريد، وحدد طول كلمة المرور 8 على الأقل. استخدم SMTP خاصًا بك للاختبار خارج قيود البريد الافتراضي. Google اختياري حتى تُكمل إعداد OAuth: أنشئ OAuth client في Google Cloud، أضف callback الذي يعرضه Supabase، ثم أضف Client ID وSecret في Supabase فقط. بعد ذلك غيّر GOOGLE_ENABLED إلى true في env.staging.vars داخل wrangler.jsonc. لا تضف Google client secret إلى Git أو Worker.
4. Authentication → URL Configuration: ضع رابط Cloudflare staging النهائي كـSite URL، وأضف الرابط نفسه مع `/` إلى Redirect URLs؛ أضف `http://127.0.0.1:8787/` و`http://localhost:8787/` للاختبار فقط. لا تستخدم wildcard واسعًا في الإنتاج. تدفق PKCE يتطلب فتح رابط البريد في المتصفح نفسه حيث بدأ التسجيل أو الاستعادة.
5. الضيف المحلي متاح دون حساب؛ الضيف السحابي اختياري. يبقى ANONYMOUS_ENABLED=false افتراضيًا. لا تفعّله على الإنترنت العام قبل إعداد حماية CAPTCHA المناسبة وربطها (خارج P0). للاختبار المغلق فقط فعّل Anonymous Sign-ins في Supabase ثم قيمة العلم. لا تستخدم نفس قاعدة بيانات بلوتك.
6. للمشروع الجديد فقط، طبّق migration من السورس. إذا نجح تطبيق v0.1.3 لا تعِد إنشاء الجداول؛ الـmigration لم يتغير في v0.1.11.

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
إذا كان لديك ملف ناجح من v0.1.3 فانقله محليًا دون تعديله. للمشروع الجديد فقط انسخ `.dev.vars.example` إلى `.dev.vars.staging` واملأ القيم العامة، بما فيها SOURCE_URL. لا تستبدل ملفًا موجودًا.

```sh
pnpm run project:dev
```

افتح `http://127.0.0.1:8787` (عنوان loopback يعد سياقًا آمنًا للـPWA)، جرّب اللغتين والحساب والتفضيلات. اختبار API يعمل دون تهيئة لكنه يبلغ عن عدم التهيئة. لا تستخدم `pnpm preview` للتحقق من الـAPI؛ استخدم Wrangler. وضع `pnpm dev` للتطوير السريع مع Worker منفصل على 8787، ولا يختبر PWA الإنتاجي.

## 5 — الاختبارات المحلية الكاملة (بديل GitHub Actions)
ثبّت وشغّل Docker Engine أو Docker Desktop إن لم يكن موجودًا (على Mac يمكن استخدام Docker Desktop ضمن شروط استخدامه المجاني الشخصي أو بديل محلي مثل Colima). لا يحتاج Docker Hub أو Supabase إلى خطة مدفوعة في الاختبار المحلي. تأكد من `docker info`، ثم:

```sh
pnpm run project:verify
```

المسار يراجع القفل frozen ويجري التدقيق قبل التثبيت، ثم التثبيت، portable، TypeScript، ESLint، Vitest، بناء المتصفح وWorker، Playwright، قاعدة محلية معزولة وpgTAP، التدقيق مجددًا وSBOM. يبدأ مشروع Supabase محليًا من نسخة مؤقتة من config/migrations/tests/seed باسم مستقل ويوقفه بعد الاختبار. إذا كانت منافذ Supabase الافتراضية مستخدمة يتوقف؛ لا يحذف مشروعًا آخر. **لا ينفذ db reset على المشروع المرتبط أو السحابي.** يحتاج تنزيل Docker images في أول مرة. النتائج في `artifacts/local-devops-verify.json`. لا يعتبر اختبار SQL المحلي إثباتًا لعزل الحسابات على قاعدة السحابة.

### حماية بيئة قاعدة الاختبار
- `project:db:test` ينشئ شبكة bridge باسم فريد مع `com.docker.network.bridge.host_binding_ipv4=127.0.0.1` ويستخدم `supabase db start --network-id` (PostgreSQL فقط؛ لا حاجة إلى Studio أو Mailpit أو API لاختبارات SQL). لا يغير إعدادات Docker العامة ولا يستخدم شبكة مشروع آخر. يدعم Docker محليًا عبر Unix socket فقط؛ يرفض endpoint بعيدًا. يوصى Docker 28+ (لإصلاح وصول L2 إلى منافذ loopback في الإصدارات القديمة).
- يفحص عضوية الشبكة الفعلية ومعرفها، واسم حاوية قاعدة البيانات، ووسوم المشروع، وربط المنافذ الفعلي بعد بدء قاعدة البيانات وقبل pgTAP. يظهر رمز السبب الآمن عند الرفض (مثل NON_LOOPBACK_BINDING أو NETWORK_MISMATCH). يجب أن يعيد pgTAP عددًا موجبًا وResult: PASS؛ لا يسمح باجتياز اختبار لم ينفذ. إذا ظهر 0.0.0.0 أو عنوان غير loopback يتوقف الاختبار ويحاول إيقاف المشروع وتنظيف الشبكة. التحقق الفعلي على Docker Desktop مطلوب؛ لا تعد هذه الآلية جدارًا ناريًا أو عزلاً عن مستخدمين آخرين على نفس الجهاز.
- مخرجات Supabase المحلية تلتقط في الذاكرة وتعرض رسائل محددة وعدادات فقط؛ لا تظهر مفاتيح أو URL اتصال أو مخرجات خام في التقارير. لا تشغل supabase start مباشرة إذا أردت هذا المسار الآمن. إذا فشل التنظيف احتفظ بمسار العمل المؤقت الذي يطبعه السكربت، ثم تحقق منه قبل تشغيل `pnpm exec supabase stop --no-backup --workdir <WORKDIR>` وإزالة الشبكة الخاصة فقط؛ لا تستخدم prune أو --all.
- تحذير inbucket أزيل في config.toml (local_smtp)، وCLI المثبت يبقى 2.122.1.

## 6 — اختبار حسابين على Supabase
استخدم حسابين اختباريين مؤكدين ومختلفين فقط. يمكن استخدام بريد عضو الفريق وفق قيود SMTP الافتراضية، أو إنشاء حسابات اختبار مؤكدة يدويًا للاختبار المحدد للعزل (ليس لإثبات تدفق تأكيد البريد). لا تستخدم بيانات مستخدم حقيقي آخر. شغّل الموقع المحلي على 8787 في Terminal أول ثم في Terminal ثان:

```sh
pnpm run project:cloud-test --confirm-test-accounts
```

سيعرض السكربت النطاق والمشروع المطلوبين، ويطلب كتابة TEST ثم إدخال البريد وكلمة المرور لكل حساب. لا يكتب الرموز وكلمات المرور في الملفات. يتحقق من القراءة والتعديل لكل هوية، ويرفض cross-account عبر Supabase REST، ويختبر كتابة الاسم عبر Worker ويعيد الاسم الأصلي. تحقق يدويًا من الاسم عند انقطاع الشبكة أثناء الاستعادة. النتيجة `artifacts/cloud-acceptance.json`. بعد النشر يمكن استخدام `SITE_URL=https://YOUR_WORKER.workers.dev pnpm run project:cloud-test --confirm-test-accounts`. استعادة كلمة المرور وGoogle Login والإشعارات تحتاج اختبارًا يدويًا مستقلاً؛ اتبع MANUAL-TEST-PLAN.md. لا تستبدل publishable key بمفتاح service_role.

## 7 — Cloudflare Workers، النشر اليدوي بعد اجتياز بوابة الجودة
- لا تشغّل production أو qa. اترك GitHub Actions معطلاً، ولا تفعل Workers Builds التلقائي. إذا لم تسجل الدخول: `pnpm exec wrangler login` ثم `pnpm exec wrangler whoami`.
- راجع `wrangler.jsonc`، فيه `fetch_redirect_error` الذي ثبت نجاحه على جهازك. اسم Worker staging هو `naqlachess64`.
- انشر بعد التحقق:

```sh
pnpm run project:deploy --confirm-staging
```

الأمر يعيد بوابة الجودة الكاملة قبل النشر؛ لا يطبق migration بعيدة أو يرفع `.dev.vars.staging` تلقائيًا. قاعدة بيانات المشروع الحالي مطبقة مسبقًا. للمشاريع الجديدة راجع خطوة migration أعلاه صراحةً. سجل رابط HTTPS الناتج من Wrangler. عند النشر الأول قد تظهر الخدمات غير مهيأة؛ لا تشارك الرابط للجمهور قبل التهيئة.

- من Cloudflare Workers & Pages → naqlachess64 → Settings → Variables and Secrets أضف القيم العامة التي تستخدمها محليًا: SUPABASE_URL، SUPABASE_PUBLISHABLE_KEY، FIREBASE_API_KEY، FIREBASE_PROJECT_ID، FIREBASE_MESSAGING_SENDER_ID، FIREBASE_APP_ID، FIREBASE_AUTH_DOMAIN، FIREBASE_VAPID_KEY. `SOURCE_URL` متغير عام موجود في `env.staging.vars`؛ لا تضفه كسر. استخدم Secret bindings أو `pnpm exec wrangler secret put NAME --env staging` لكل قيمة؛ لا تستخدم كلمات مرور أو service_role. اترك GOOGLE_ENABLED وANONYMOUS_ENABLED false في vars حتى تهيئة Google وموافقة الاختبار المغلق للضيف. لا ترفع هذه الأعلام كسِرّ إذا كانت في vars.
- Supabase Authentication → URL Configuration: اجعل Site URL رابط HTTPS المنشور، وأضف الرابط نفسه مع `/` إلى Redirect URLs مع إبقاء المحلي أثناء الاختبار. اختبر تأكيد البريد من المتصفح نفسه بسبب PKCE.

```sh
SITE_URL=https://YOUR_WORKER.workers.dev pnpm run project:smoke
```

Smoke يفحص health/version/config ورفض الطلب غير المصرح ومحتوى FCM worker وPWA assets. لا يثبت إرسال إشعار أو RLS. اختبر التسجيل والملف الشخصي وFCM والأجهزة الفعلية على HTTPS.

## 8 — GitHub (تخزين السورس فقط في فترة التطوير)
لا تفعّل Actions، لا تغير الخطة ولا تدفع اشتراكًا. احتفظ بالـworkflows اختياريًا. الفشل السابق Billing Lock قبل بدء المهمتين، وليس نتيجة اختبار CI. لا يلزم actions.lock لتشغيلنا المحلي. قبل رفع النسخة الجديدة تحقق من عدم وجود أسرار ضمن Git ثم commit وpush إلى المستودع الموجود. لا تنشئ مستودعًا ثانيًا. لا ترفع `artifacts/` أو `playwright-report/` أو test-results أو `.dev.vars*`.

```sh
git status
git check-ignore .dev.vars.staging
git add .
git diff --cached --stat
git commit -m "P0 v0.1.11 corrective update"
git push origin main
```

عند إعادة تفعيل Actions مستقبلاً راجع قيد الفوترة ومصادر actions وثبّت SHA وactions.lock بعد توفر الأداة. يبقى النشر التلقائي مقيدًا بالمتغير ENABLE_STAGING_DEPLOY وبنجاح CI. لا تضع كلمات المرور في ملفات yaml.

## 9 — حزمة محلية وتقارير
`pnpm run project:release` يتطلب Git HEAD نظيفًا ومراجعًا، وينفذ بوابة الجودة ثم يصنع ZIP من الملفات الملتزم بها مع SHA256. تقارير QA في artifacts منفصلة وليست داخل git archive. لا يعني نجاحه اعتماد P0 السحابي. أرسل النتائج دون ملفات إعدادات أو رموز أو كلمات مرور. وثائق القبول تبين المتبقي.

## المراجع الرسمية
- https://developers.cloudflare.com/workers/runtime-apis/fetch/
- https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/
- https://developers.cloudflare.com/workers/configuration/secrets/
- https://supabase.com/docs/guides/local-development/cli/getting-started
- https://supabase.com/docs/guides/deployment/database-migrations
- https://firebase.google.com/docs/cloud-messaging/web/get-started
- https://firebase.google.com/docs/cloud-messaging/web/receive-messages

- https://supabase.com/docs/guides/local-development
- https://docs.docker.com/engine/network/port-publishing/

## عزل منفذ PostgreSQL (من v0.1.9)
يستخدم `project:db:test` وسيط Docker API مؤقتًا على Unix socket خاص بصلاحية 0600، داخل مجلد مؤقت 0700، ويضبط DOCKER_HOST لعمليات Supabase فقط. يفرض ربط IPv4 loopback في طلب إنشاء الحاوية، ويرفض host networking والنشر الآلي وغياب إثبات مرور الإنشاء بالوسيط. ثم يفحص Docker inspect للمنافذ الفعلية. لا تعديل لإعدادات Docker العامة. macOS/Linux فقط لهذا المسار. لا تستخدم CLI start مباشرة؛ لا تعطل الحماية. إذا ظهر فشل، أرسل artifacts/local-devops-db.json والسجل الآمن.

## v0.1.10 — تشخيص تعليق قاعدة البيانات
شغّل `docker info` ثم `pnpm run project:db:test`. يطبع السكربت اسم مشروع QA ومجلده المؤقت، ومخرجات محددة آمنة مباشرة، ونبضة كل 15 ثانية مع آخر فئة عملية Docker. لا تظهر مفاتيح أو أجسام طلبات. المهلات: بدء 600 ثانية، pgTAP 300، إيقاف 120. عند انتهاء المهلة أو المقاطعة أثناء CLI يحاول تنظيف بيئة QA فقط. لا تحذف حاويات أو شبكات مشاريع أخرى. أرسل السجل الآمن و`artifacts/local-devops-db.json` عند الفشل. لا تنشر قبل PASS كامل.

## v0.1.11 — تصحيح انتظار Docker
أوقف الاختبار السابق إن بقي معلقًا. نظّف حاوية مشروع QA المحدد وشبكته فقط بعد التحقق من الاسم؛ لا تمس Qdrant أو أي صور أو وحدات تخزين. تأكد أن المنفذ 54322 أصبح متاحًا. بعد فك الحزمة ونقل `.dev.vars.staging` وحده، نفّذ project:setup ثم project:db:test. عند النجاح يجب ظهور فحص loopback وpgTAP 13/13 والإيقاف. إذا فشل أرسل السجل الآمن وتقرير JSON. لا نشر قبل اجتياز project:verify.
