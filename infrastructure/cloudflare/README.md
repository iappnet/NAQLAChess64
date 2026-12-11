# Cloudflare P0
The one development Worker resource is named `naqlachess64`. Logical environment `staging` is retained for scoped variables, secrets and optional CI; `wrangler deploy --env staging` targets that resource. Production config is reserved and the pnpm production command is blocked in P0. No Pages build in parallel. `pnpm worker:dev` builds Static Assets first. Only public client config bindings are exposed; deployment credentials stay in local Wrangler login or GitHub Secrets only if CI is enabled. No DB service-role key. DO, R2, Queues are later phases. Logs contain error class/request ID only.

Local DevOps is the default: `pnpm run project:deploy --confirm-staging` after full verification. No deployment of qa. Preserve fetch_redirect_error. See DEPLOYMENT-AR.md.
