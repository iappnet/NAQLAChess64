# NAQLAChess64 v0.3.2 — P2 candidate

- Unified explicit Start / Pause / Resume controls for timed and untimed games. The board and engine are inactive until Start; Pause cancels inference synchronously, freezes clocks and rejects late moves. Clocks and control sit beside the board on desktop, above it on mobile.
- Stockfish 18.0.8 remains available for Standard and Chess960. Maia-3 (5M ONNX) is an optional real neural inference adapter for Standard only, with six target rating inputs; ratings are not calibrated playing strength. No fake fallback.
- Base lockfile unchanged; explicit Maia activation resolves stable exact npm versions and extends the lock under the existing strict audit/frozen-install policy. Model pinned to converted upstream revision and SHA256; build checks asset size, and worker checks model hash. Model assets loaded on demand and cached when possible. Actual Maia browser inference is NOT verified in this environment.
- P0 accepted; P1 v0.2.2 locally accepted and deployed, post-deploy cloud tests and GitHub update deferred. P2 in progress; P3–P9 not started as independent phases.

## Run
`pnpm run project:setup` then `pnpm run engine:enable-maia --confirm-maia` and `pnpm run test:maia`. Stop on failure; do not bypass strict audit. Then `pnpm run project:dev`. Stop the dev server, run `pnpm run project:verify` with Docker running. Deployment and release require actual prepared Maia assets in addition to existing quality gates. Base Stockfish-only verification may skip Maia; it does not close P2.

Physical iPhone performance/offline, actual browser tests for v0.3.2, DB, audit, cloud and Maia inference remain unverified. No paid server, no remote DB migration. Prior documentation retained in reports/baseline-v0.3.1/.
