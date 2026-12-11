# QA — P2 v0.3.1 corrective candidate

## Mac evidence for v0.3.0 (user-provided log)
Frozen installation, Stockfish 18.0.8 download, security audit (no reported advisories), 107/107 portable and full typecheck passed. ESLint failed on computer.ts:17:313 prefer-const (timer). Separate build and Playwright passed: 29 successful, 3 intentional skips, including real Stockfish Standard and Chess960 on Chromium and Mobile WebKit, and offline Stockfish on Chromium. Setup stopped before Vitest/SBOM regeneration; database gate not run.

## Packaging verification for v0.3.1
93/93 portable subset passed on Node 22.16.0; 16 Chessops-dependent tests not executed here. Nine UCI tests include early cancellation, invalid search, transport failure and existing timeout/cancellation coverage. Strict targeted typecheck and syntax checks passed. The timer is initialized before early cleanup can run, so fixing lint does not introduce a temporal dead zone. Full ESLint 10, full TS, frozen installation, audit, actual Stockfish and Playwright and database verification not executed for v0.3.1 in packaging environment. Target: 109 portable, 4 Vitest, 29 browser pass/3 intentional skips, 13 pgTAP. Lockfile, SQL migration, ESLint configuration, board UI and real-engine browser tests unchanged from v0.3.0. Maia remains unimplemented.

See reports/baseline-v0.3.0/ for previous packaging results; reports/p2/ for current evidence.
