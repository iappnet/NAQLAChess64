# v0.3.1 — UCI timer lint correction
- Initialize the timeout as a const before any early cleanup path, preventing temporal-dead-zone failures. Preserve cancellation, timeout, worker termination and move validation.
- Add invalid-search, pre-aborted and synchronous-transport-failure regressions.
- No dependency or SQL changes.

# v0.3.0 — P2 Stockfish candidate
- Add real Stockfish 18 Lite single-thread Web Worker UCI integration, bounded levels, human color selection, local game persistence, cancellation on replacement/replay/leave, strict move legality, explicit retry on failure.
- Prepare same-origin JS/WASM from pinned package before build; preserve P1 and P0.
- Fix numeric bidi on time controls.
- Maia remains unimplemented; no random fallback.

الوثائق السابقة: `reports/baseline-v0.2.2/`.
