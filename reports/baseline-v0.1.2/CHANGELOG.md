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
