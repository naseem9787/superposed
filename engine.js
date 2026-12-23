// Superposed engine: a tiny statevector simulator for 1 to 3 qubits.
// Qubit k is bit k of the basis index (little endian, as in Qiskit).
(function (root) {
  const R = Math.SQRT1_2;
  // 2x2 complex matrices as [a, b, c, d], each entry [re, im]
  const MAT = {
    x: [[0, 0], [1, 0], [1, 0], [0, 0]],
    y: [[0, 0], [0, -1], [0, 1], [0, 0]],
    z: [[1, 0], [0, 0], [0, 0], [-1, 0]],
    h: [[R, 0], [R, 0], [R, 0], [-R, 0]],
    s: [[1, 0], [0, 0], [0, 0], [0, 1]],
    t: [[1, 0], [0, 0], [0, 0], [R, R]]
  };
  const TWO = { cx: 1, cz: 1, swap: 1 };
  const SYMMETRIC = { cz: 1, swap: 1 };

  function zero(n) {
    const re = new Float64Array(1 << n), im = new Float64Array(1 << n);
    re[0] = 1;
    return { n, re, im };
  }
  function clone(s) {
    return { n: s.n, re: Float64Array.from(s.re), im: Float64Array.from(s.im) };
  }
  function one(s, m, q) {
    const b = 1 << q, re = s.re, im = s.im;
    for (let i = 0; i < re.length; i++) {
      if (i & b) continue;
      const j = i | b, ar = re[i], ai = im[i], br = re[j], bi = im[j];
      re[i] = m[0][0] * ar - m[0][1] * ai + m[1][0] * br - m[1][1] * bi;
      im[i] = m[0][0] * ai + m[0][1] * ar + m[1][0] * bi + m[1][1] * br;
      re[j] = m[2][0] * ar - m[2][1] * ai + m[3][0] * br - m[3][1] * bi;
      im[j] = m[2][0] * ai + m[2][1] * ar + m[3][0] * bi + m[3][1] * br;
    }
  }
  function swapAmp(s, i, j) {
    let t = s.re[i]; s.re[i] = s.re[j]; s.re[j] = t;
    t = s.im[i]; s.im[i] = s.im[j]; s.im[j] = t;
  }
  // Move: { g: 'h', q: [0] } or { g: 'cx', q: [control, target] }
  function apply(state, mv) {
    const s = clone(state), [a, b] = mv.q;
    if (MAT[mv.g]) one(s, MAT[mv.g], a);
    else if (mv.g === 'cx') {
      const cb = 1 << a, tb = 1 << b;
      for (let i = 0; i < s.re.length; i++) if (i & cb && !(i & tb)) swapAmp(s, i, i | tb);
    } else if (mv.g === 'cz') {
      const m = (1 << a) | (1 << b);
      for (let i = 0; i < s.re.length; i++) if ((i & m) === m) { s.re[i] = -s.re[i]; s.im[i] = -s.im[i]; }
    } else if (mv.g === 'swap') {
      const ab = 1 << a, bb = 1 << b;
      for (let i = 0; i < s.re.length; i++) if (i & ab && !(i & bb)) swapAmp(s, i, i ^ ab ^ bb);
    } else throw new Error('Unknown gate ' + mv.g);
    return s;
  }
  // 'h0', 'x1', 'cx01' (control 0, target 1), 'cz12', 'swap02'
  function parse(str) {
    const m = /^([a-z]+?)(\d)(\d)?$/.exec(str);
    if (!m) throw new Error('Bad move ' + str);
    return { g: m[1], q: m[3] === undefined ? [+m[2]] : [+m[2], +m[3]] };
  }
  const fmt = mv => mv.g + mv.q.join('');
  function run(n, list) {
    return list.reduce((s, m) => apply(s, typeof m === 'string' ? parse(m) : m), zero(n));
  }
  // Expectation of a Pauli string such as { 0: 'Z', 1: 'Z' }
  function expect(s, P) {
    let flip = 0;
    for (const q in P) if (P[q] !== 'Z') flip |= 1 << q;
    let sum = 0;
    for (let i = 0; i < s.re.length; i++) {
      let pr = 1, pi = 0; // phase picked up by |i>
      for (const q in P) {
        const bit = (i >> q) & 1;
        if (P[q] === 'Z' && bit) { pr = -pr; pi = -pi; }
        if (P[q] === 'Y') { // Y|0> = i|1>, Y|1> = -i|0>
          const sg = bit ? -1 : 1, nr = -pi * sg, ni = pr * sg;
          pr = nr; pi = ni;
        }
      }
      const j = i ^ flip;
      // conj(psi_j) * phase * psi_i
      const ar = pr * s.re[i] - pi * s.im[i], ai = pr * s.im[i] + pi * s.re[i];
      sum += s.re[j] * ar + s.im[j] * ai;
    }
    return sum;
  }
  // 'Z0' -> chance the Z glass of q0 reads 1; 'ZZ01' -> chance q0 and q1 agree in Z
  function observe(s, key) {
    if (key.length === 2) return (1 - expect(s, { [key[1]]: key[0] })) / 2;
    return (1 + expect(s, { [key[2]]: key[0], [key[3]]: key[1] })) / 2;
  }
  function solved(s, target, tol = 0.02) {
    for (const k in target) if (Math.abs(observe(s, k) - target[k]) > tol) return false;
    return true;
  }
  function probs(s) {
    return Array.from(s.re, (r, i) => r * r + s.im[i] * s.im[i]);
  }
  // State id up to global phase, for search
  function key(s) {
    let k = 0;
    while (k < s.re.length && Math.hypot(s.re[k], s.im[k]) < 1e-9) k++;
    const m = Math.hypot(s.re[k], s.im[k]), cr = s.re[k] / m, ci = -s.im[k] / m;
    let out = '';
    for (let i = 0; i < s.re.length; i++) {
      const r = s.re[i] * cr - s.im[i] * ci, im = s.re[i] * ci + s.im[i] * cr;
      out += Math.round(r * 1e4) + ',' + Math.round(im * 1e4) + ';';
    }
    return out.replace(/-0,/g, '0,').replace(/-0;/g, '0;');
  }
  function movesFor(n, gates, line) {
    const out = [];
    for (const g of gates) {
      if (!TWO[g]) for (let q = 0; q < n; q++) out.push({ g, q: [q] });
      else for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        if (a === b || (SYMMETRIC[g] && b < a) || (line && Math.abs(a - b) !== 1)) continue;
        out.push({ g, q: [a, b] });
      }
    }
    return out;
  }
  // Shortest list of moves from state s to target, or null
  function solve(s, gates, target, maxDepth = 8, line = false) {
    if (solved(s, target)) return [];
    const moves = movesFor(s.n, gates, line), seen = new Set([key(s)]);
    let layer = [{ s, path: [] }];
    for (let d = 1; d <= maxDepth; d++) {
      const next = [];
      for (const node of layer) for (const mv of moves) {
        const t = apply(node.s, mv), k = key(t);
        if (seen.has(k)) continue;
        seen.add(k);
        const path = node.path.concat([mv]);
        if (solved(t, target)) return path;
        next.push({ s: t, path });
      }
      if (!next.length || seen.size > 200000) return null;
      layer = next;
    }
    return null;
  }
  const api = { zero, clone, apply, parse, fmt, run, expect, observe, solved, probs, key, movesFor, solve, TWO, SYMMETRIC };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QE = api;
})(this);
