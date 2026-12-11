# v0.1.11 — 2026-12-11
- Fix confirmed Docker proxy response-header buffering defect: flush acknowledgement immediately before piping response body, preserving normal streaming and wait/start ordering.
- Regression over Unix socket: v0.1.10 implementation times out waiting for headers; corrected implementation completes wait/start/exit cycle.
- v0.1.10 Mac setup passed (71 portable, 4 Vitest, TypeScript, ESLint, audit, Vite, SBOM); live database healthy and bound to loopback, but initialization stalled at container_wait. New Mac end-to-end run required. No lockfile/SQL change.

# v0.1.10 — 2026-12-11
- Fix silent/unbounded local Supabase CLI execution with safe line-by-line output, 15-second heartbeat, bounded stage timeouts and process-group cancellation. Keep loopback transport and post-start checks; actual hang cause still requires Mac evidence.
- Add safe Docker API operation counters and failure reason in local QA reports; regression tests exercise actual Unix upgrade framing, stdout fragmentation, secret withholding, and timeout.
- v0.1.9 Mac setup, 67 portable, 4 Vitest, 11 E2E, lint and audit passed; DB startup hang not resolved on hardware. No lockfile/SQL change.

# v0.1.9 — 2026-12-11
- v0.1.8 نجح فعليًا في setup وESLint و61 portable و4 Vitest و11 E2E؛ رفض Docker NON_LOOPBACK_BINDING.
- فرض HostIp=127.0.0.1 قبل الإنشاء من خلال وسيط Unix خاص بعملية CLI، مع التحقق بعد التشغيل، ورفض غياب دليل المرور بالوسيط. لا تغيير SQL/lockfile.
- اختبارات نقل HTTP على Unix socket ومحاكاة دورة CLI؛ Docker الحقيقي معلق.

# v0.1.8 — 2026-12-11
- إصلاح ESLint عبر stripVTControlCharacters دون تعطيل القاعدة.
- PostgreSQL-only QA مع شبكة موحدة، اكتشاف الحاوية الفعلية وعضوية الشبكة، وتشخيص الرفض دون أسرار.
- رفض اجتياز pgTAP عندما لا ينفذ اختبارات فعلية، والمحافظة على التنظيف والقفل وSQL.
- 6 اختبارات إضافية؛ نتائج Docker الحقيقي معلقة.

# v0.1.7 — P0 structured logging & local QA security
- Structured events with fixed schema and severity; only dedicated QA fixture rejection logs INFO; real network failures remain ERROR, timeouts WARN; no token, exception message or query string. HTTP behavior unchanged.
- local_smtp replaces inbucket, staging SOURCE_URL retained, .wrangler excluded globally from ESLint.
- Local Supabase tests use a unique loopback Docker bridge and verify actual published bindings before pgTAP; fail closed, cleanup isolated project/network, suppress raw credential-bearing CLI output.
- Optional CI uses same local DB gate; release refuses tracked common credentials and generated artifacts. No dependency/lock or migration changes.
- 55 portable PASS on Linux Node 22.16.0; targeted Worker TypeScript 5.8.3 and JS syntax PASS. Actual Node 24 setup, ESLint, Playwright, Docker network, pgTAP, audit and deployment pending on Mac.

# v0.1.6 — P0 Local DevOps lint correction
- Remove unused password assignment; hidden input and no credential persistence preserved.
- Preserve primary DB test error and cleanup error; cleanup still runs after failed pgTAP, failed cleanup blocks release, failed startup retains workdir.
- Five process-level regression tests using simulated Docker and Supabase CLI (POSIX); 49/49 portable PASS in Linux Node 22.16.0.
- No dependencies, lockfile, migration, application behavior or offline E2E changes other than release metadata. Full ESLint and browser verification pending.

# v0.1.5 — P0 localization and PWA readiness correction
- 12 Arabic diagnostics translations; standalone typed dictionaries and parity regression tests.
- Active service worker verifies every current precache entry via MessageChannel. No readiness claim from obsolete cache or root only.
- E2E waits for resolved boolean using expect.poll/page.evaluate; checks actual offline navigation response comes from service worker and verifies reloaded preferences. No skip added for Chromium.
- Two additional browser cases for bilingual diagnostics; 12 defined, 11 expected to execute, 1 existing WebKit offline skip.
- No dependency, lockfile or migration changes. Local DevOps unchanged; GitHub Actions optional.
- Portable 44/44, targeted strict TypeScript PASS; full setup/E2E pending. P0 not approved.

# v0.1.4 — P0 corrective update / Local DevOps
- Cloudflare fetch_redirect_error: إصلاح مثبت في v0.1.3 لدى المستخدم ومندمج الآن.
- Accessibility: أسماء حقول مستقلة عن نص الخيارات، وتصحيح محددات Playwright وإضافة استعادة التفضيلات.
- PWA: precache canonical `/`، رفض redirect، version hash يشمل runtime، عدم تخزين API أو callbacks.
- تقسيم Firebase وSupabase عبر dynamic import، بدون تغيير التبعيات.
- System Diagnostics V2: فحص حي لـSupabase Auth settings، حالة الملف الشخصي، فحص صيغة Firebase، حالة تسجيل/إذن الإشعارات، حالة cache، أخطاء آمنة.
- Local DevOps وأوامر الاختبار والنشر اليدوي؛ GitHub Actions اختياري، Billing Lock ليس خطأ سورس.
- اختبارات Worker runtime مع upstream معزول، pgTAP ثنائي الحساب، اختبار حسابين فعليين اختياري محليًا ضمن القبول.
- قفل مطابق byte-for-byte للقفل المجتاز على جهاز المستخدم، لا تحديث تبعيات.
- لا P1.

# v0.1.3 — P0 minimatch security correction
- GHSA-3924-r96c-gp9w: رفع override المحدد من 11.0.8 إلى 11.0.12.
- تضمين القفل المصحح المبني على قفل المستخدم v0.1.2 دون إعادة حل باقي التبعيات.
- المحافظة على Node 24.24.0 وpnpm 10.11.0 وسياسة التدقيق الصارمة.
- لا اعتماد حتى نجاح التدقيق الحي والتثبيت والبناء.

# v0.1.2 — P0 runtime compatibility correction

- توحيد Node 24.24.0 في package.json وملفات NVM وCI وPreflight بسبب شرط Firebase AI.
- تسمية أمر التهيئة `pnpm run project:setup` منعًا للتعارض مع pnpm.
- الإبقاء على pnpm 10.11.0 وفحص engines وpeer dependencies والتدقيق الأمني دون تجاوز.
- لا تغيير على نطاق P0 أو أسماء الموارد أو الإصدارات المباشرة للمكتبات.
- التحقق الكامل على Node 24 وحل القفل والتدقيق والنشر ما زال مطلوبًا.

# v0.1.1 — P0 corrective candidate

- إصلاح ESLint في Firebase Push وShared Contracts دون تعطيل القواعد.
- تحديث التبعيات وسياسات التحقق من جميع الثغرات، مع منع النشر عند الفشل.
- توحيد اسم الموارد إلى naqlachess64، وإضافة preflight والبناء التلقائي.
- حالة الاعتماد: مفتوحة حتى نجاح القفل الجديد والبناء والتدقيق السحابي.

# v0.1.0 — P0 candidate
تأسيس السورس والهوية والتطبيق ثنائي اللغة، عقود الأنواع، API، Supabase migration/auth، PWA وFCM الأولي، إجراءات GitHub. 17 اختبار Node و5 smoke محلية ناجحة. البناء الكامل والسحابة والـlockfile غير مثبتة؛ راجع QA-REPORT. لا لعب في P0، ولا اعتماد للمرحلة حتى إغلاق Stage Gate.
