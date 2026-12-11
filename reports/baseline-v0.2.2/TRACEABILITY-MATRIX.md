# P1 traceability
| Requirement | Source | Tests |
|---|---|---|
| Standard/Chess960 start | packages/shared-contracts/src/chess/start.ts | chess-foundation.node.test.ts + chess-reference.py |
| Legal moves & result | packages/shared-contracts/src/chess/game.ts | chess-rules.node.test.ts + chess-reference.py |
| Clock | packages/shared-contracts/src/chess/clock.ts | chess-foundation + chess-rules |
| Save/restore | packages/shared-contracts/src/chess/storage.ts | chess-rules + chess.spec.ts |
| Play UI | apps/web/src/LocalChess.tsx, chess.css, App.tsx | chess.spec.ts + manual |
| Foundation preservation | apps/api, Supabase, Local DevOps | existing suite + project:verify + cloud acceptance |
See QA-REPORT.md for executed vs pending.
