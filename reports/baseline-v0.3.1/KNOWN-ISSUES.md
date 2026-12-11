# P2 limitations
- Maia not integrated; no claim of Chess960 support for Maia.
- v0.3.0 passed actual Stockfish browser tests, frozen install, typecheck, build and audit on Mac; lint failed on prefer-const. v0.3.1 correction needs full Mac verification. Packaging environment cannot run real Stockfish, ESLint 10 or Docker.
- Per-turn worker startup has memory/latency cost; verify Safari and physical iPhone. Six skill levels are not calibrated Elo ratings.
- Preserve previous P1 PGN mainline limitation, rare dead-position validation, physical iOS offline acceptance, and P0 exceptions in historical reports.
- P2 not ready to deploy before full verification and explicit acceptance.

الوثائق السابقة: `reports/baseline-v0.2.2/`.
