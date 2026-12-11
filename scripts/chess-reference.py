"""Independent differential test. Run with python-chess==1.999 (chess==1.11.2).
All 960 starts plus 10,000 deterministic legal positions, 5,000 per variant.
Failure is nonzero; no successful report is produced on a mismatch.
"""
import json, random, subprocess, pathlib, sys
try:
    import chess
except ImportError:
    sys.exit('Install python-chess==1.999 in an isolated venv; see docs/P1-TEST-AR.md')
ROOT = pathlib.Path(__file__).resolve().parent.parent
rng = random.Random(20261211)
p = subprocess.Popen(['node', '--experimental-strip-types', 'scripts/chess-reference.mjs'], cwd=ROOT, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)
count = 0
starts = 0
report = {'seed': 20261211, 'pythonChess': chess.__version__, 'outcome': 'FAIL', 'randomPositions': 0, 'chess960Starts': 0}
def compare(board, variant):
    fen = board.shredder_fen() if variant == 'chess960' else board.fen()
    p.stdin.write(json.dumps({'fen': fen, 'variant': variant}) + '\n'); p.stdin.flush()
    line = p.stdout.readline()
    if not line: raise RuntimeError('Node bridge exited')
    actual = json.loads(line)
    expected = sorted(m.uci() for m in board.legal_moves)
    if actual.get('moves') != expected or actual.get('check') != board.is_check() or actual.get('mate') != board.is_checkmate() or actual.get('stalemate') != board.is_stalemate():
        raise AssertionError(json.dumps({'variant': variant, 'fen': fen, 'expected': expected, 'actual': actual}))
    # Canonical X-FEN/Shredder-FEN castling spelling may differ, but position semantics must agree.
    check = chess.Board(actual['fen'], chess960=variant=='chess960')
    if check.shredder_fen() != board.shredder_fen(): raise AssertionError('FEN mismatch: '+fen+' -> '+actual['fen'])
try:
    for i in range(960):
        compare(chess.Board.from_chess960_pos(i),'chess960'); starts+=1
    for variant in ('standard','chess960'):
        make = lambda: chess.Board() if variant=='standard' else chess.Board.from_chess960_pos(rng.randrange(960))
        board = make()
        for i in range(5000):
            compare(board,variant); count+=1
            moves=list(board.legal_moves)
            if not moves or board.halfmove_clock>=150 or board.fullmove_number>100: board=make()
            else: board.push(rng.choice(moves))
            if (i+1)%1000==0: print(f'{variant}: {i+1}/5000',flush=True)
    report['outcome']='PASS'
finally:
    p.stdin.close(); p.wait(timeout=15)
    report.update(randomPositions=count,chess960Starts=starts)
    out=ROOT/'artifacts';out.mkdir(exist_ok=True);(out/'chess-reference.json').write_text(json.dumps(report,indent=2)+'\n')
print('Reference comparison PASS:',count,'positions and',starts,'Chess960 starts')
