# v0.1.10 Mac evidence — 2026-12-11
- Node 24.24.0, pnpm 10.11.0, Docker 29.10.1. Setup PASS: 71 portable, full typecheck, ESLint, 4 Vitest, Vite, audit zero advisories, SBOM 548.
- Disk available 280 GiB. Previous isolated database removed; port 54322 freed before test.
- New isolated database healthy; Docker port mapping and lsof both show 127.0.0.1:54322.
- Start stalls at Initialising schema; heartbeat unchanged through 165 s: container_wait, requests=46, responses=45, upgrades=1. pgTAP not started.
- v0.1.11 reproduces buffered wait-header deadlock independently; Mac end-to-end proof pending.
