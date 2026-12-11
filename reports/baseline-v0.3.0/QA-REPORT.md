# QA — P2 v0.3.0 candidate
P1 v0.2.2 Mac log: 100 portable, 4 Vitest, typecheck/lint/build PASS, 24 E2E PASS and 2 intentional skips, 551 SBOM. User screenshots show clocks and new-game workflow. No P1 full verify or cloud deployment yet in latest log.
P2 local verification: 91/91 portable subset on Node22.16.0, excludes 16 chessops-dependent tests. Seven UCI protocol/configuration tests use mocked worker transport; they are not actual Stockfish play. Strict targeted TypeScript for computer.ts PASS. Lock delta only stockfish@18.0.8. Full frozen install/audit/typecheck/lint/real engine/E2E/Docker/cloud NOT RUN. Maia NOT IMPLEMENTED.

الوثائق السابقة: `reports/baseline-v0.2.2/`.
