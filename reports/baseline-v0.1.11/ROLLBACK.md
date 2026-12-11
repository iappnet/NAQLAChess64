# التراجع الآمن
- احتفظ بآخر commit وlockfile ناجحين وartifact build. سجّل deployment ID من Cloudflare ونسخة migration الحالية.
- عند فشل Local DevOps أو CI الاختياري لا نشر. عند فشل smoke بعد النشر استخدم `pnpm exec wrangler rollback --env staging` أو Workers → Deployments → Rollback إلى آخر إصدار ناجح. تحقق من health/SPA وAuth. لا توجد نسخة سابقة في أول نشر؛ يمكن تعطيل الوصول إلى staging حتى الإصلاح.
- قاعدة البيانات: لا تستخدم `db reset` على cloud ولا تحذف جدول profiles؛ التراجع عن التطبيق لا يرجع migration. احتفظ بالنسخة الاحتياطية من Supabase قبل تغييرات DB، واستعمل migration تصحيحية بعد المراجعة. التراجع عن P0 في مشروع اختباري منفصل فقط يمكن أن يتم باستعادة backup؛ لا تحذف بيانات قائمة دون موافقة.
- أوقف `ENABLE_STAGING_DEPLOY` عند التحقيق. راجع Actions والـWorker logs وأرسل Request ID.
- SW يستخدم cache version حسب hash؛ عند rollback يتم تثبيت shell السابق مرة أخرى عند تحديث المتصفح. عند الحاجة امسح site data في حساب تجريبي فقط؛ هذا قد يحذف تفضيلات وجلسة الجهاز.
