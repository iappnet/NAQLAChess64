# v0.2.2 — P1 local game usability
- Saved games are offered explicitly on entry; new games default to 5+0. Choosing a fresh game replaces the single local save only after the user chooses it.
- Time presets and text drafts accept Arabic-Indic, Eastern Arabic and Western digits; blank/invalid inputs never silently become zero. New-game and restart actions are explicit, with in-page confirmation when progress would be replaced.
- Restart restores the original starting position, clears move history, end state and annotations, and resets both clocks to the original time control.
- FEN, PGN, keyboard UCI and keyboard annotation tools are collapsed by default. Core board play remains visible.
- Three new portable tests and two additional E2E scenarios per browser. No locked dependency, game rules, persistence schema, migration or infrastructure change.

# v0.2.1 — P1 clock and accessible variant selection
- Five-minute fresh local games; saved untimed games stay untimed. Setup fields reflect the initial clock; explicit active time control and clock state.
- Accessible variant label via aria-labelledby; browser regressions for time controls and saved games.
- No changes to chess rules, cloud configuration, SQL or locked dependencies.

# Changelog
## v0.2.0 (P1 candidate)
- Local Standard Chess / Chess960 (Scharnagl numbering), Chessops rules and Chessground board.
- Clock, move history, replay, undo, local save, FEN/SAN/UCI and mainline PGN.
- Bilingual UI, board themes, arrows, highlights and keyboard UCI.
- Regression, Perft and independent reference comparison tests. See QA-REPORT.md for actual evidence.
- P0 v0.1.11 frozen and archived in reports/baseline-v0.1.11; no SQL or hosting changes.
