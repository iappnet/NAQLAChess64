# P2 rollback
Do not deploy until acceptance. Preserve v0.2.2 stable source/tag and known Cloudflare version ID after publishing P1. Restore that exact version using wrangler rollback --env staging; verify health version, smoke from P1 directory, cloud acceptance. No remote DB migrations introduced by P2. Computer saves use optional field in schema 1; P1 will treat them as local two-player saves.

الوثائق السابقة: `reports/baseline-v0.2.2/`.
