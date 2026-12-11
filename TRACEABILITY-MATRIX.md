# P2 source mapping
Stockfish protocol and configuration: packages/shared-contracts/src/chess/computer.ts; game/restore: game.ts/storage.ts; UI and cancellation: apps/web/src/LocalChess.tsx; asset preparation: scripts/prepare-stockfish.mjs; real browser tests: tests/e2e/computer.spec.ts; unit protocol tests: tests/unit/computer.node.test.ts. Maia not implemented. Prior P1 traceability retained under reports/baseline-v0.2.2.

الوثائق السابقة: `reports/baseline-v0.2.2/`.


## v0.3.2
Explicit start/pause/resume for both engines and local play. Maia Standard only; Stockfish both variants. See ACCEPTANCE-CRITERIA.md and docs/P2-TEST-AR.md.
