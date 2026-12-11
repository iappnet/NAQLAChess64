# إصلاح التبعيات v0.1.1
المصدر: تقرير pnpm audit المرفق من المستخدم وقفل الإصدار السابق. 84 تنبيهًا فريدًا، 98 حالة ضمن المسارات، 14 اسم حزمة. العدّ حسب metadata: 4 حرجة، 61 عالية، 26 متوسطة، 7 منخفضة. `reports/security-baseline.json` يربط كل تنبيه بحد الإصلاح ورابطه. ليست هذه نتيجة تدقيق الإصدار الجديد.

| المجموعة | المعالجة |
|---|---|
| playwright | @playwright/test 1.65.0 |
| wrangler / miniflare | Wrangler 4.172.1؛ تحديث upstream أولًا، وتقييد overrides للنسخ القديمة المتأثرة من undici وws وsharp وzod |
| tar | Supabase CLI 2.122.1، Tailwind 4.3.5، override للنسخ المتأثرة 8.0.2 في المسارين المحددين |
| vitest / @vitest/mocker / tinypool | Vitest 4.1.12 (يتضمن إصلاح mocker المستهدف؛ v4 أزال Tinypool)، override احتياطي للإصدار القديم عند وجوده |
| @supabase/auth-js | تحديث @supabase/supabase-js إلى 2.120.0؛ تحقق من القفل الفعلي |
| @grpc/grpc-js | Firebase JS SDK 13.5.0 + override إذا بقي Firestore يطلب النسخة المصابة؛ لا يتم استخدام Firestore في التطبيق |
| minimatch | typescript-eslint 8.75.0 وESLint 10.16.0؛ override محدد لمسار typescript-estree |
| i18next | i18next 26.4.3 وreact-i18next 17.1.13 |

الإصدارات المباشرة محددة، والـoverrides ليست دليلًا على سلامة أو توافق التبعيات قبل حلها. احتفظنا بـVite 6.4.6 وReact 19.1.1 لعدم ظهور تنبيهات لهما في التقرير ولتقليل التغييرات؛ audit الجديد قد يكشف غير ذلك. لم نستخدم `@firebase/messaging` الداخلي مباشرة، لأنه غير مخصص للاستخدام المباشر وفق وثائق npm. لا نستخدم audit ignore أو تعطيل ESLint أو إجبار peer dependencies. بوابة التدقيق الصارمة تفحص جميع الشدات، وتعتبر فشل الخدمة/JSON غير صالح/graph فارغًا فشلًا لا نجاحًا.

المراجع للتحقق من الإصدارات والتوافق المعلن:
- https://github.com/cloudflare/workers-sdk/releases
- https://v4.vitest.dev/guide/migration
- https://typescript-eslint.io/users/dependency-versions/
- https://firebase.google.com/support/release-notes/js
- https://www.npmjs.com/package/firebase
- https://www.npmjs.com/package/@firebase/messaging
- https://www.npmjs.com/package/react-i18next
- https://github.com/orgs/supabase/discussions/52779
- https://www.npmjs.com/package/supabase?activeTab=versions

لا اعتماد أمني حتى نجاح `pnpm run project:setup` و`pnpm audit:strict` على القفل الجديد، وفحص CLI وnative modules والبناء. لا يوجد قفل جديد مُنشأ يدويًا أو تقرير نجاح مصطنع.

## تصحيح توافق Node v0.1.2
سجل المستخدم: Firebase 13.5.0 يتطلب @firebase/ai 3.2.0 الذي يعلن Node >=24.12.0. اعتمدنا Node 24.24.0 (إصدار أمني بتاريخ 9 ديسمبر 2026) بدلاً من خفض Firebase أو تعطيل engine-strict. لا تغيير في إصدارات المكتبات أو overrides في هذا التصحيح. https://nodejs.org/en/blog/release/v24.24.0/

## v0.1.3
تقرير المستخدم v0.1.2 أظهر GHSA-3924-r96c-gp9w فقط (Low، CVE-2026-141514)، الإصدار 11.0.8. رفعنا override إلى 11.0.12، الذي أوصى به التقرير وكان موجودًا فعلًا في القفل. استخدمنا integrity الأصلي وأزلنا مدخل 11.0.8 غير المستخدم بعد تحويل المسار الوحيد. لم نغير بقية الشجرة. التحقق البنيوي ليس تدقيقًا حيًا؛ يجب تشغيل frozen وaudit مجددًا. https://github.com/advisories/GHSA-3924-r96c-gp9w

## v0.1.4
قفل الجذر مطابق byte-for-byte للقفل الفعلي الذي أرسله المستخدم بعد نجاح v0.1.3 (SHA256: 21b486e886f46a1eb5e83c632c7ff93111c8aee0dbdde818ef7357d1443ee6ec). لا تغييرات direct أو overrides. تدقيق baseline في reports/baseline-v0.1.3. يجب إعادة التدقيق لأن قاعدة advisories تتغير بمرور الوقت. Local DevOps لا يتجاوز التدقيق قبل وبعد التثبيت.
