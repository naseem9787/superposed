// Checks the simulator and every puzzle.
// Run from the repo folder: node tools/check-levels.js
// Each puzzle must start unsolved and its best solution must be exactly its par.
const path = require('path');
const root = path.join(__dirname, '..');
const QE = require(path.join(root, 'engine.js'));
const ROOMS = require(path.join(root, 'levels.js'));

let fail = 0;
const near = (a, b) => Math.abs(a - b) < 1e-9;
const check = (ok, name) => { if (!ok) { fail++; console.log('FAIL engine: ' + name); } };

const bell = QE.run(2, ['h0', 'cx01']);
check(near(QE.observe(bell, 'ZZ01'), 1) && near(QE.observe(bell, 'XX01'), 1) && near(QE.observe(bell, 'Z0'), 0.5), 'Bell state');
check(near(QE.observe(QE.run(1, ['h0', 's0']), 'Y0'), 0), 'H then S reads Y = 0');
check(near(QE.observe(QE.run(1, ['x0', 'h0']), 'X0'), 1), 'X then H reads X = 1');
check(near(QE.probs(QE.run(2, ['x1']))[2], 1), 'little-endian order, as in Qiskit');
check(near(QE.observe(QE.run(3, ['x0', 'swap02']), 'Z2'), 1), 'SWAP');

ROOMS.forEach((r, ri) => r.puzzles.forEach((p, pi) => {
  const s = QE.run(p.n, p.start);
  const sol = QE.solve(s, p.gates, p.target, 10, !!p.line);
  const len = sol ? sol.length : null;
  const ok = len === p.par && !QE.solved(s, p.target);
  if (!ok) fail++;
  console.log(`${ri + 1}-${pi + 1} ${p.title.padEnd(20)} par ${p.par} best ${len} ${ok ? 'ok' : 'FAIL'}  ${sol ? sol.map(QE.fmt).join(' ') : ''}`);
}));

console.log(fail ? `${fail} failing` : 'All puzzles ok');
process.exit(fail ? 1 : 0);
