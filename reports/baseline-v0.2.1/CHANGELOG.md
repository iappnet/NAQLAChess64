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
