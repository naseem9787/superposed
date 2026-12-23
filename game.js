// Superposed prototype: home, rooms, puzzles, tutorial, gate guide and Qubit Duel.
{
  const $ = id => document.getElementById(id);
  const TWO = QE.TWO, SYM = QE.SYMMETRIC;
  const pct = p => Math.round(p * 100);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- saved progress (this browser only) ----------
  let store = {};
  try { store = JSON.parse(localStorage.getItem('superposed-v1') || '{}') || {}; } catch (e) { store = {}; }
  store.stars = store.stars || {};
  store.seen = store.seen || {};
  try {
    const old = JSON.parse(localStorage.getItem('superposed-stars') || 'null');
    if (old) for (const k in old) store.stars[k] = Math.max(store.stars[k] || 0, old[k]);
  } catch (e) { }
  const persist = () => { try { localStorage.setItem('superposed-v1', JSON.stringify(store)); } catch (e) { } };

  // ---------- gate guide text ----------
  const GATES = {
    x: { name: 'X', short: 'flip', title: 'X: the flip', what: 'Flips the Z glass. Empty becomes full, full becomes empty.', analogy: 'Like a light switch: on becomes off, off becomes on.', tip: 'A half glass stays half: flipping a coin toss is still a coin toss. X also flips the Y glass.' },
    z: { name: 'Z', short: 'flip X', title: 'Z: the hidden flip', what: 'Flips the X glass and leaves the Z glass alone.', analogy: 'A switch for the side of the qubit you are not looking at.', tip: 'If you only watch the Z glass, Z seems to do nothing. Turn on the X glass to see it work.' },
    h: { name: 'H', short: 'swap', title: 'H: the swap', what: 'Swaps the Z and X glasses. A sure answer becomes a coin toss, and back again.', analogy: 'Turning the qubit on its side, so you check it from the other direction.', tip: 'Pressing H twice puts everything back. It is the gate that makes superposition.', tut: 'Turns a sure answer into a coin toss, and back again.', tutShort: 'coin toss' },
    y: { name: 'Y', short: 'flip both', title: 'Y: the double flip', what: 'Flips both the Z and X glasses at once.', analogy: 'Doing X and Z together.', tip: 'The Y glass itself stays the same.' },
    s: { name: 'S', short: 'quarter turn', title: 'S: the quarter turn', what: 'Turns the qubit a quarter turn. Water in the X glass moves into the Y glass.', analogy: 'A clock hand moving from 12 to 3. Four quarter turns make a full circle.', tip: 'S never touches the Z glass. If Z is full or empty, S seems to do nothing. Four presses put everything back.' },
    t: { name: 'T', short: 'eighth turn', title: 'T: the eighth turn', what: 'Half of S: an eighth of a turn. Glasses land between empty, half and full.', analogy: 'A clock hand moving half the way from 12 to 3.', tip: 'Two T presses equal one S. Eight presses make a full circle.' },
    cx: { name: 'CX', short: 'if, then flip', title: 'CX: the conditional flip', what: 'Uses two qubits. If the first (the control) reads 1, it flips the second (the target).', analogy: 'A switch that only works while another light is on.', tip: 'Tap the control first, then the target. When the control is a coin toss, CX ties the two qubits together: entanglement.', tut: 'If the first qubit reads 1, it flips the second.' },
    cz: { name: 'CZ', short: 'both-1 phase', title: 'CZ: the phase link', what: 'Uses two qubits. It changes the hidden phase only when both read 1. Order does not matter.', analogy: 'A secret handshake you only notice in the X glasses.', tip: 'On sure answers it does nothing visible. Try it on two coin tosses and watch the X glasses.' },
    swap: { name: 'SWAP', short: 'trade', title: 'SWAP: the trade', what: 'Trades two qubits completely: glasses and all.', analogy: 'Swapping two cups on a table.', tip: 'On real chips qubits only touch their neighbours, so SWAP is how you move a qubit across the chip.' }
  };
  const ORDER = ['x', 'h', 'z', 'y', 's', 't', 'cx', 'cz', 'swap'];
  const START1 = [{ label: 'Always 0', m: [] }, { label: 'Always 1', m: ['x0'] }, { label: 'Coin toss, X empty', m: ['h0'] }, { label: 'Coin toss, X full', m: ['x0', 'h0'] }];
  const START2 = [{ label: 'Both 0', m: [] }, { label: 'q0 is 1', m: ['x0'] }, { label: 'q0 coin toss', m: ['h0'] }, { label: 'Both coin tosses', m: ['h0', 'h1'] }];

  // ---------- words ----------
  function levelWord(p) {
    if (p < 0.02) return 'always 0';
    if (p > 0.98) return 'always 1';
    if (Math.abs(p - 0.5) < 0.02) return 'coin toss';
    return pct(p) + '% chance of 1';
  }
  function glassWord(p) {
    if (p < 0.02) return 'empty';
    if (p > 0.98) return 'full';
    if (Math.abs(p - 0.5) < 0.02) return 'half';
    return pct(p) + '%';
  }
  function linkWord(a) {
    if (a > 0.98) return 'always agree';
    if (a < 0.02) return 'always disagree';
    if (Math.abs(a - 0.5) < 0.02) return 'unrelated';
    return `agree ${pct(a)}% of the time`;
  }
  function goalText(k, t) {
    if (k.length === 2) {
      const w = t === 1 ? 'full' : t === 0 ? 'empty' : t === 0.5 ? 'half (coin toss)' : `at ${pct(t)}%`;
      return `q${k[1]} ${k[0]} glass ${w}`;
    }
    return `q${k[2]} and q${k[3]} ${linkWord(t)} in ${k[0]}`;
  }
  function moveWord(m) {
    const G = GATES[m.g].name;
    if (m.g === 'cx') return `${G} q${m.q[0]} to q${m.q[1]}`;
    return `${G} on q${m.q.join(' and q')}`;
  }
  function describe(a, b, cfg, n) {
    const out = [];
    for (let q = 0; q < n; q++) for (const w of cfg.windows) {
      const k = w + q, x = QE.observe(a, k), y = QE.observe(b, k);
      if (Math.abs(x - y) > 0.02) out.push(`q${q} ${w} glass ${glassWord(x)} → ${glassWord(y)}`);
    }
    if (n > 1) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (const w of cfg.links) {
      const k = w + w + i + j, x = QE.observe(a, k), y = QE.observe(b, k);
      if (Math.abs(x - y) > 0.02) out.push(`rope q${i}–q${j} in ${w}: ${linkWord(x)} → ${linkWord(y)}`);
    }
    return out.length ? out.join(' · ') : 'Nothing visible changed this time.';
  }

  // ---------- board: built once, then updated so the water moves ----------
  function bubble(glass) {
    if (calm) return;
    for (let i = 0; i < 4; i++) {
      const b = document.createElement('i');
      b.className = 'bub';
      b.style.left = (14 + Math.random() * 60) + '%';
      b.style.animationDelay = (i * 0.12) + 's';
      glass.appendChild(b);
      setTimeout(() => b.remove(), 1800);
    }
  }
  function Board(cardsEl, linksEl, cfg, n, target) {
    target = target || {};
    let html = '';
    for (let q = 0; q < n; q++) {
      html += `<button type="button" class="card" data-q="${q}" aria-label="Qubit q${q}"><span class="qn">q${q}</span><span class="wins">`;
      for (const w of cfg.windows) {
        const k = w + q, t = target[k];
        html += `<span class="win" data-k="${k}"><span class="glass"><span class="ghost"></span><span class="liq empty"><i class="wave"></i></span>${t !== undefined ? `<span class="mark" style="bottom:${(t * 100).toFixed(1)}%"></span>` : ''}</span><span class="cap"><b>${w}</b><em></em></span></span>`;
      }
      html += '</span></button>';
    }
    cardsEl.innerHTML = html;
    const keys = [];
    if (n > 1) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (const b of cfg.links) keys.push(b + b + i + j);
    if (linksEl) {
      linksEl.innerHTML = keys.map(k => {
        const t = target[k];
        return `<div class="link" data-k="${k}"><svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path class="rope" d="M14 12 Q100 12 186 12"/><circle cx="14" cy="12" r="7"/><circle cx="186" cy="12" r="7"/></svg><p><b>q${k[2]} and q${k[3]}, checked ${k[0]}</b><span class="lw"></span></p>${t !== undefined ? `<p class="lg">Goal: ${linkWord(t)}</p>` : ''}</div>`;
      }).join('');
      linksEl.hidden = !keys.length;
    }
    const wins = [...cardsEl.querySelectorAll('.win')], links = linksEl ? [...linksEl.querySelectorAll('.link')] : [], last = {};
    function update(s, fx = true) {
      for (const w of wins) {
        const k = w.dataset.k, p = QE.observe(s, k), t = target[k], liq = w.querySelector('.liq');
        liq.style.height = (p * 100).toFixed(1) + '%';
        liq.classList.toggle('empty', p < 0.01);
        w.querySelector('em').textContent = levelWord(p);
        w.classList.toggle('ok', t !== undefined && Math.abs(p - t) <= 0.02);
        if (fx && last[k] !== undefined && Math.abs(last[k] - p) > 0.05) bubble(w.querySelector('.glass'));
        last[k] = p;
      }
      for (const L of links) {
        const k = L.dataset.k, a = QE.observe(s, k), t = target[k], c = 2 * a - 1;
        const d = `M14 12 Q100 ${(12 + (1 - Math.abs(c)) * 60).toFixed(1)} 186 12`, path = L.querySelector('.rope');
        path.setAttribute('d', d);
        path.style.d = `path("${d}")`;
        path.style.stroke = c > 0.1 ? 'var(--liq)' : c < -0.1 ? 'var(--red)' : 'var(--muted)';
        path.style.strokeWidth = 2 + 3 * Math.abs(c);
        path.style.strokeDasharray = Math.abs(c) < 0.1 ? '5 7' : 'none';
        L.querySelector('.lw').textContent = linkWord(a);
        L.classList.toggle('ok', t !== undefined && Math.abs(a - t) <= 0.02);
      }
    }
    function ghost(ps) {
      for (const w of wins) {
        const g = w.querySelector('.ghost');
        if (!ps) { g.classList.remove('on'); continue; }
        g.style.height = (QE.observe(ps, w.dataset.k) * 100).toFixed(1) + '%';
        g.classList.add('on');
      }
    }
    return { update, ghost, cards: () => [...cardsEl.querySelectorAll('.card')] };
  }

  // ---------- gate guide card with a bench to try it on ----------
  function gateCard(g, host) {
    const G = GATES[g], two = !!TWO[g], n = two ? 2 : 1;
    const cfg = { windows: ['s', 't', 'y'].includes(g) ? ['Z', 'X', 'Y'] : ['Z', 'X'], links: two ? ['Z', 'X'] : [] };
    const starts = two ? START2 : START1;
    host.className = 'gcard';
    host.innerHTML = `<header class="gh"><span class="gl">${G.name}</span><div><h3>${G.title}</h3><p>${G.what}</p></div></header><p class="ana">${G.analogy}</p><div class="trybench"><div class="cards"></div><div class="links"></div></div><div class="seg" role="group" aria-label="Starting state">${starts.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${i === 0}">${s.label}</button>`).join('')}</div><div class="row"><button type="button" class="btn main" data-act="apply">Apply ${G.name}${two ? (g === 'cx' ? ', q0 controls q1' : ' to q0 and q1') : ''}</button><button type="button" class="btn" data-act="reset">Reset</button></div><p class="said" aria-live="polite">Pick a starting state, then press Apply.</p><p class="tip">${G.tip}</p>`;
    const board = Board(host.querySelector('.cards'), host.querySelector('.links'), cfg, n, {});
    let si = 0, s = QE.run(n, starts[0].m);
    board.update(s, false);
    const said = t => { host.querySelector('.said').textContent = t; };
    host.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.i !== undefined) {
        si = +b.dataset.i;
        host.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
        s = QE.run(n, starts[si].m); board.update(s);
        said(`Starting state: ${starts[si].label.toLowerCase()}. Now press Apply.`);
      } else if (b.dataset.act === 'apply') {
        const t = QE.apply(s, { g, q: two ? [0, 1] : [0] });
        said(`${G.name}: ${describe(s, t, cfg, n)}`);
        s = t; board.update(s);
      } else if (b.dataset.act === 'reset') {
        s = QE.run(n, starts[si].m); board.update(s);
        said(`Back to ${starts[si].label.toLowerCase()}.`);
      }
    });
  }
  function openGate(g) {
    const host = document.createElement('article');
    $('gateSheet').replaceChildren(host);
    gateCard(g, host);
    $('gateOver').hidden = false;
    $('closeGate').focus();
  }

  // ---------- puzzles ----------
  const TUT = { title: 'Tie the knot', n: 2, start: [], gates: ['h', 'cx'], target: { Z0: 0.5, Z1: 0.5, ZZ01: 1 }, par: 2, note: 'Your first entanglement: two coin tosses that always land the same way.' };
  const TUTROOM = { name: 'Tutorial', idea: 'Your first entanglement', windows: ['Z'], links: ['Z'] };
  const C = { r: 0, p: 0, tut: false, moves: [], hints: 0, sel: null, first: null, preview: null, done: false, board: null };
  const lvl = () => C.tut ? TUT : ROOMS[C.r].puzzles[C.p];
  const room = () => C.tut ? TUTROOM : ROOMS[C.r];
  const startState = () => QE.run(lvl().n, lvl().start);
  const stateAt = k => C.moves.slice(0, k).reduce(QE.apply, startState());
  const cur = () => stateAt(C.moves.length);
  const gateText = g => (C.tut && GATES[g].tut) || GATES[g].what;
  const gateShort = g => (C.tut && GATES[g].tutShort) || GATES[g].short;

  function load(r, p, moves, tut) {
    Object.assign(C, { r, p, tut: !!tut, moves: moves || [], hints: 0, sel: null, first: null, preview: null, done: false });
    const L = lvl(), R = room();
    if (!tut) { store.last = [r, p]; persist(); }
    $('crumb').textContent = tut ? 'Tutorial' : `Room ${r + 1}: ${R.name} · Puzzle ${p + 1} of ${R.puzzles.length}`;
    $('title').textContent = L.title;
    $('par').textContent = L.par;
    $('note').textContent = L.note;
    $('gates').innerHTML = L.gates.map(g => `<button type="button" class="gate" data-g="${g}" aria-pressed="false"><span class="gl">${GATES[g].name}</span><span class="gd">${gateShort(g)}</span></button>`).join('');
    $('gateList').innerHTML = L.gates.map(g => `<p style="margin:10px 0 0"><b class="gl">${GATES[g].name}</b>: ${gateText(g)} <button type="button" class="btn" data-try="${g}" style="min-height:36px;padding:4px 12px;margin-top:6px">Try it</button></p>`).join('');
    const fresh = tut ? [] : L.gates.filter(g => !store.seen[g]);
    $('newGate').hidden = !fresh.length;
    if (fresh.length) {
      const g = fresh[0];
      $('newGate').innerHTML = `<span class="gl">${GATES[g].name}</span><p><b>New gate: ${GATES[g].name}.</b> ${GATES[g].what}</p><button type="button" class="btn" data-try="${g}">See it in action</button>`;
      fresh.forEach(x => { store.seen[x] = 1; });
      persist();
    }
    C.board = Board($('cards'), $('links'), R, L.n, L.target);
    $('tools').hidden = tut;
    $('prev').disabled = tut || (r === 0 && p === 0);
    $('nextP').disabled = tut || (r === ROOMS.length - 1 && p === ROOMS[r].puzzles.length - 1);
    explainIdle();
    render(false);
    renderNav();
    snap();
  }
  function renderNav() {
    $('navSec').hidden = C.tut;
    $('pdots').hidden = C.tut;
    if (C.tut) return;
    const R = ROOMS[C.r], got = p => store.stars[C.r + '-' + p] || 0;
    const dots = p => [1, 2, 3].map(i => `<i class="${i <= got(p) ? 'f' : ''}"></i>`).join('');
    $('pdots').innerHTML = R.puzzles.map((P, p) => `<button type="button" data-r="${C.r}" data-p="${p}" class="${got(p) ? 'done' : ''}" aria-current="${p === C.p}" aria-label="Puzzle ${p + 1}: ${P.title}, ${got(p)} stars" title="${P.title}">${p + 1}</button>`).join('');
    $('roomSel').innerHTML = ROOMS.map((X, r) => `<option value="${r}"${r === C.r ? ' selected' : ''}>Room ${r + 1}: ${X.name}</option>`).join('');
    $('plist').innerHTML = R.puzzles.map((P, p) => `<button type="button" data-r="${C.r}" data-p="${p}" aria-current="${p === C.p}"><span>${p + 1}. ${P.title}</span><small aria-label="${got(p)} stars">${dots(p)}</small></button>`).join('');
  }
  function goPuzzle(r, p) { load(r, p); window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }
  function explain(title, body, g, warn) {
    $('exG').textContent = g ? GATES[g].name : '?';
    $('exG').classList.toggle('idle', !g);
    $('exT').textContent = title;
    $('exP').textContent = body;
    $('exMore').hidden = !g || C.tut;
    $('exMore').dataset.g = g || '';
    $('explain').classList.toggle('warn', !!warn);
  }
  function explainIdle() {
    explain('Pick a gate below', lvl().n === 1 ? 'With one qubit, a gate works as soon as you tap it.' : 'Then tap a qubit to use it. Hover a qubit first to preview the result.');
  }
  function render(fx = true) {
    const L = lvl(), s = C.preview === null ? cur() : stateAt(C.preview + 1), live = cur();
    C.board.update(s, fx);
    $('cards').classList.toggle('pickable', !!C.sel && L.n > 1);
    C.board.cards().forEach((c, q) => c.classList.toggle('picked', C.first === q));
    $('moves').textContent = C.moves.length;
    $('best').innerHTML = C.tut ? '' : dotStars(store.stars[C.r + '-' + C.p] || 0, true);
    $('goalsRow').innerHTML = Object.entries(L.target).map(([k, t]) => `<li class="${Math.abs(QE.observe(live, k) - t) <= 0.02 ? 'ok' : ''}"><i></i>${goalText(k, t)}</li>`).join('');
    [...$('gates').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.g === C.sel));
    $('undo').disabled = !C.moves.length;
    $('reset').disabled = !C.moves.length;
    drawStrip();
    $('code').textContent = qiskit(L.n, L.start, C.moves);
  }
  function dotStars(n, label) {
    return `<span class="chip" style="height:auto;min-width:0;border:0;background:none;padding:0;flex-direction:row;gap:6px">${label ? '<span style="font-weight:400;color:var(--muted)">Best</span>' : ''}<small style="margin:0">${[1, 2, 3].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}</small></span>`;
  }
  const star = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" fill="${on ? 'var(--liq)' : 'none'}" stroke="var(--liq)" stroke-width="1.6" stroke-linejoin="round"/></svg>`;

  function drawStrip() {
    const L = lvl(), st = L.start.map(QE.parse), all = st.concat(C.moves), n = L.n;
    const cw = 48, x0 = 50, W = Math.max(x0 + (all.length + 1) * cw + 30, 320), H = n * 46 + 24, y = q => 28 + q * 46;
    let g = '';
    for (let q = 0; q < n; q++) g += `<text x="12" y="${y(q) + 5}" font-size="15" font-weight="600" font-family="Space Grotesk" fill="var(--ink)">q${q}</text><line x1="${x0 - 10}" x2="${W - 10}" y1="${y(q)}" y2="${y(q)}" stroke="var(--line)" stroke-width="2"/>`;
    const box = (cx, q, txt, dim) => `<rect x="${cx - 17}" y="${y(q) - 17}" width="34" height="34" rx="8" fill="var(--card)" stroke="${dim ? 'var(--muted)' : 'var(--ink)'}" stroke-width="2"/><text x="${cx}" y="${y(q) + 5}" text-anchor="middle" font-size="${txt.length > 2 ? 10 : txt.length > 1 ? 12 : 16}" font-weight="700" font-family="Space Grotesk" fill="${dim ? 'var(--muted)' : 'var(--ink)'}">${txt}</text>`;
    all.forEach((m, i) => {
      const cx = x0 + i * cw + cw / 2 + (i >= st.length ? cw / 2 : 0), dim = i < st.length, col = dim ? 'var(--muted)' : 'var(--ink)';
      let shape = '';
      if (!TWO[m.g]) shape = box(cx, m.q[0], GATES[m.g].name, dim);
      else {
        const [a, b] = m.q;
        shape = `<rect x="${cx - 20}" y="${Math.min(y(a), y(b)) - 20}" width="40" height="${Math.abs(y(a) - y(b)) + 40}" rx="8" fill="transparent"/><line x1="${cx}" x2="${cx}" y1="${y(a)}" y2="${y(b)}" stroke="${col}" stroke-width="2"/>`;
        if (m.g === 'cx') shape += `<circle cx="${cx}" cy="${y(a)}" r="6" fill="${col}"/><circle cx="${cx}" cy="${y(b)}" r="12" fill="var(--card)" stroke="${col}" stroke-width="2"/><path d="M${cx - 12} ${y(b)}h24M${cx} ${y(b) - 12}v24" stroke="${col}" stroke-width="2"/>`;
        if (m.g === 'cz') shape += `<circle cx="${cx}" cy="${y(a)}" r="6" fill="${col}"/><circle cx="${cx}" cy="${y(b)}" r="6" fill="${col}"/>`;
        if (m.g === 'swap') shape += [a, b].map(q => `<path d="M${cx - 8} ${y(q) - 8}l16 16M${cx + 8} ${y(q) - 8}l-16 16" stroke="${col}" stroke-width="2.5"/>`).join('');
      }
      const k = i - st.length;
      g += dim ? shape : `<g class="step${C.preview === k ? ' on' : ''}" tabindex="0" data-i="${k}" role="button" aria-label="Move ${k + 1}: ${moveWord(m)}">${shape}</g>`;
    });
    const bx = x0 + st.length * cw + cw / 2;
    if (st.length) g += `<text x="${x0}" y="${H - 5}" font-size="11" fill="var(--muted)">start</text>`;
    g += `<line x1="${bx}" x2="${bx}" y1="8" y2="${H - 8}" stroke="var(--muted)" stroke-dasharray="3 4"/><text x="${bx + 6}" y="${H - 5}" font-size="11" fill="var(--muted)">${C.moves.length ? 'your moves' : 'your moves appear here'}</text>`;
    $('strip').innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Circuit">${g}</svg>`;
  }
  function qiskit(n, start, moves) {
    const line = m => `qc.${m.g}(${m.q.join(', ')})`;
    return ['from qiskit import QuantumCircuit', 'from qiskit_aer import AerSimulator', '', `qc = QuantumCircuit(${n})`,
      ...(start.length ? ['# start state of the puzzle', ...start.map(QE.parse).map(line), 'qc.barrier()'] : []),
      '# your moves', ...(moves.length ? moves.map(line) : ['# none yet']), 'qc.measure_all()', '',
      'counts = AerSimulator().run(qc, shots=1024).result().get_counts()', 'print(counts)'].join('\n');
  }

  function play(mv) {
    if (C.done) return;
    const before = cur();
    C.moves.push(mv);
    C.preview = null;
    C.board.ghost(null);
    const after = cur();
    explain(moveWord(mv), describe(before, after, room(), lvl().n), mv.g);
    render();
    snap();
    if (C.tut) tutMoved(mv);
    else if (QE.solved(after, lvl().target)) setTimeout(win, calm ? 0 : 650);
  }
  function win() {
    C.done = true;
    const L = lvl(), m = C.moves.length;
    const base = m <= L.par ? 3 : m <= L.par + 2 ? 2 : 1, got = Math.max(1, base - C.hints), k = C.r + '-' + C.p;
    store.stars[k] = Math.max(store.stars[k] || 0, got);
    persist();
    render(false);
    renderNav();
    const last = C.r === ROOMS.length - 1 && C.p === room().puzzles.length - 1;
    const roomDone = C.p === room().puzzles.length - 1;
    $('winH').textContent = last ? 'Every room repaired' : roomDone ? `${room().name} repaired` : 'Solved';
    $('winStars').className = 'bigstars';
    $('winStars').innerHTML = [1, 2, 3].map(i => star(i <= got)).join('');
    $('winText').textContent = `${m} ${m === 1 ? 'gate' : 'gates'}, par ${L.par}${C.hints ? `, ${C.hints} ${C.hints === 1 ? 'hint' : 'hints'}` : ''}. ` + (m > L.par ? `It can be done in ${L.par}: try again for 3 stars.` : 'As short as it gets.');
    $('winSol').innerHTML = C.moves.map((mv, i) => `<span>${i + 1}. ${moveWord(mv)}</span>`).join('');
    $('next').hidden = last;
    $('next').textContent = roomDone ? 'Next room' : 'Next puzzle';
    $('winOver').hidden = false;
    $(last ? 'winRun' : 'next').focus();
  }
  function step(d) {
    let r = C.r, p = C.p + d;
    if (p >= ROOMS[r].puzzles.length) { r++; p = 0; }
    if (p < 0) { r--; p = ROOMS[r] ? ROOMS[r].puzzles.length - 1 : 0; }
    if (ROOMS[r]) goPuzzle(r, p);
  }
  function onGate(g) {
    if (C.done) return;
    if (C.tut && !tutGate(g)) return;
    const L = lvl();
    C.first = null;
    C.board.ghost(null);
    if (!TWO[g] && L.n === 1) { C.sel = null; return play({ g, q: [0] }); }
    if (SYM[g] && L.n === 2) { C.sel = null; return play({ g, q: [0, 1] }); }
    C.sel = C.sel === g ? null : g;
    if (!C.sel) explainIdle();
    else explain(`${GATES[g].name}: ${gateShort(g)}`, gateText(g) + ' ' + (TWO[g] ? (g === 'cx' ? 'Tap the control qubit, then the target.' : 'Tap one qubit, then the other.') : 'Tap a qubit to use it. It stays picked, so you can tap again.'), g);
    render(false);
    if (C.tut) tutAfterGate(g);
  }
  function onCard(q) {
    if (C.done) return;
    const L = lvl();
    if (!C.sel) return explain('Pick a gate first', 'Choose one of the gates below, then tap a qubit.', null, true);
    if (C.tut && !tutCard(q)) return;
    if (!TWO[C.sel]) return play({ g: C.sel, q: [q] });
    if (C.first === null || C.first === q) {
      C.first = C.first === q ? null : q;
      explain(`${GATES[C.sel].name}: ${GATES[C.sel].short}`, C.first === null ? 'Tap the control qubit first.' : C.sel === 'cx' ? `q${q} is the control. Now tap the target, the qubit that may flip.` : `First qubit is q${q}. Now tap the second.`, C.sel);
      return render(false);
    }
    if (L.line && Math.abs(q - C.first) !== 1) {
      const f = C.first; C.first = null; render(false);
      return explain('Not neighbours', `q${Math.min(q, f)} and q${Math.max(q, f)} don't touch on this chip. Pick two qubits side by side.`, C.sel, true);
    }
    const a = C.first;
    C.first = null;
    play({ g: C.sel, q: [a, q] });
  }
  function previewFor(q) {
    if (!C.sel || C.done || lvl().n === 1) return null;
    if (!TWO[C.sel]) return QE.apply(cur(), { g: C.sel, q: [q] });
    if (C.first !== null && C.first !== q && !(lvl().line && Math.abs(q - C.first) !== 1)) return QE.apply(cur(), { g: C.sel, q: [C.first, q] });
    return null;
  }
  function hint() {
    if (C.done) return;
    const L = lvl(), path = QE.solve(cur(), L.gates, L.target, 8, !!L.line);
    if (!path || !path.length) return explain('No short path from here', 'Try Undo or Start over.', null, true);
    C.hints++;
    const m = path[0];
    explain(`Hint: ${moveWord(m)}`, `${gateText(m.g)} (${C.hints} ${C.hints === 1 ? 'hint' : 'hints'} used on this puzzle)`, m.g);
    document.querySelectorAll(`#gates .gate[data-g="${m.g}"]`).forEach(b => b.animate && !calm && b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 500, iterations: 3 }));
  }

  // ---------- tutorial ----------
  const gateEl = g => document.querySelector(`#gates .gate[data-g="${g}"]`);
  const TSTEPS = [
    { el: () => C.board.cards()[0], t: 'Meet a qubit', b: 'This card is a qubit, the quantum version of a bit. When you check it, it says 0 or 1.' },
    { el: () => document.querySelector('#cards .win[data-k="Z0"] .glass'), t: 'Read the glass', b: 'The water is the chance of getting 1. Empty means always 0. Full means always 1. Half means a coin toss. Right now both qubits are empty: always 0.' },
    { el: () => $('goalsRow'), t: 'Your goal', b: 'Dashed lines on the glasses are goals, and they are listed here too. This puzzle wants both glasses half full: two coin tosses.' },
    { el: () => $('links'), t: 'The rope', b: 'The rope shows whether the two qubits give the same answer. The goal is "always agree": two coin tosses that always match.' },
    { el: () => gateEl('h'), t: 'Pick a gate', b: 'You can\'t pour water. You press gates. Tap H: it turns a sure answer into a coin toss.', wait: { gate: 'h' } },
    { el: () => C.board.cards()[0], t: 'Use it on q0', b: 'Now tap q0. If you hover it first, a light outline shows what will happen.', wait: { move: 'h0' } },
    { el: () => $('bench'), t: 'One coin toss', b: 'q0 is half full now: a coin toss. q1 is still always 0, so the rope went slack and dashed. They are unrelated.' },
    { el: () => gateEl('cx'), t: 'Tie them together', b: 'Tap CX. It flips the second qubit whenever the first one reads 1.', wait: { gate: 'cx' } },
    { el: () => $('cards'), t: 'Control, then target', b: 'Tap q0 first (the control), then q1 (the target). q1 will copy whatever q0 does.', wait: { move: 'cx01' } },
    { el: () => $('bench'), t: 'That is entanglement', b: 'Both qubits are coin tosses, yet the rope pulled tight: they always agree. Neither has decided its answer, but they always match. This is the most famous state in quantum computing.' },
    { el: () => $('strip'), t: 'You wrote a real program', b: 'Your two moves became this circuit, and it runs on real quantum computers. The rooms teach every gate one at a time, starting with simple switches.', last: true }
  ];
  let T = -1, spotEl = null;
  function startTutorial() {
    load(0, 0, [], true);
    T = 0;
    document.body.classList.add('coaching');
    $('coach').hidden = false;
    showStep();
  }
  function endTutorial(go) {
    T = -1;
    if (spotEl) spotEl.classList.remove('spot');
    spotEl = null;
    $('coach').hidden = true;
    document.body.classList.remove('coaching');
    store.tut = 1; persist();
    if (go) { load(0, 0); history.replaceState(null, '', '#play'); route(); }
  }
  function showStep() {
    const S = TSTEPS[T];
    if (spotEl) spotEl.classList.remove('spot');
    spotEl = S.el();
    if (spotEl) {
      spotEl.classList.add('spot');
      spotEl.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    }
    $('cN').textContent = `Step ${T + 1} of ${TSTEPS.length}`;
    $('cT').textContent = S.t;
    $('cB').textContent = S.b;
    $('cNudge').hidden = true;
    $('cNext').hidden = !!S.wait;
    $('cNext').textContent = S.last ? 'Start Room 1' : 'Next';
    $('cDots').innerHTML = TSTEPS.map((_, i) => `<i class="${i <= T ? 'on' : ''}"></i>`).join('');
    if (!S.wait) $('cNext').focus({ preventScroll: true });
  }
  function nudge(t) { $('cNudge').textContent = t; $('cNudge').hidden = false; }
  function tutGate(g) {
    const S = TSTEPS[T];
    if (!S) return true;
    if (!S.wait) { nudge('Press Next to keep going.'); return false; }
    if (S.wait.gate && g !== S.wait.gate) { nudge(`Tap ${GATES[S.wait.gate].name} for now.`); return false; }
    if (S.wait.move) { nudge('Now tap a qubit, as the step says.'); return false; }
    return true;
  }
  function tutAfterGate(g) { const S = TSTEPS[T]; if (S && S.wait && S.wait.gate === g) { T++; showStep(); } }
  function tutCard(q) {
    const S = TSTEPS[T];
    if (!S || !S.wait || !S.wait.move) { nudge(S && !S.wait ? 'Press Next to keep going.' : 'Pick the gate first.'); return false; }
    const m = QE.parse(S.wait.move);
    if (C.sel !== m.g) { nudge(`Pick ${GATES[m.g].name} first.`); return false; }
    const want = C.first === null ? m.q[0] : m.q[1];
    if (q !== want) { nudge(`Tap q${want}${m.q.length > 1 ? (C.first === null ? ' first' : ' next') : ''}.`); return false; }
    return true;
  }
  function tutMoved(mv) {
    const S = TSTEPS[T];
    if (S && S.wait && S.wait.move === QE.fmt(mv)) {
      C.sel = null; render(false);
      setTimeout(() => { T++; showStep(); }, calm ? 0 : 700);
    }
  }

  // ---------- run it 1,024 times ----------
  let runFor = null;
  function sample(s, gates, noisy) {
    const pr = QE.probs(s), counts = new Array(pr.length).fill(0);
    const twoQ = gates.filter(m => TWO[m.g]).length, p = noisy ? 0.01 + 0.004 * gates.length + 0.012 * twoQ : 0;
    for (let k = 0; k < 1024; k++) {
      let r = Math.random(), i = 0;
      while (i < pr.length - 1 && r >= pr[i]) { r -= pr[i]; i++; }
      for (let q = 0; q < s.n; q++) if (Math.random() < p) i ^= 1 << q;
      counts[i]++;
    }
    return counts;
  }
  function showRun() {
    if (!runFor) return;
    const { s, gates } = runFor, counts = sample(s, gates, $('noise').checked), max = Math.max(...counts);
    $('hist').innerHTML = counts.map((c, i) => `<div class="bar"><code>${i.toString(2).padStart(s.n, '0')}</code><div><i style="width:${(c / max * 100).toFixed(1)}%"></i></div><span>${c}</span></div>`).join('');
  }
  function openRun() {
    runFor = { s: cur(), gates: lvl().start.map(QE.parse).concat(C.moves) };
    $('winOver').hidden = true;
    $('runOver').hidden = false;
    showRun();
    $('closeRun').focus();
  }

  // ---------- rooms and home ----------
  function roomStats(r) {
    const R = ROOMS[r], got = R.puzzles.map((_, p) => store.stars['' + r + '-' + p] || 0);
    return { solved: got.filter(Boolean).length, stars: got.reduce((a, b) => a + b, 0), total: R.puzzles.length, got };
  }
  function renderRooms() {
    $('roomGrid').innerHTML = `<article class="room tut"><span class="num">Start here</span><h2 style="margin:0">Tutorial: tie the knot</h2><p>Two minutes, step by step. Learn the glasses, your first gates and entanglement.</p><div class="row"><a class="btn main" href="#tutorial">${store.tut ? 'Replay the tutorial' : 'Start the tutorial'}</a></div></article>` +
      ROOMS.map((R, r) => {
        const st = roomStats(r);
        return `<article class="room"><span class="num">Room ${r + 1} · ${st.solved} of ${st.total} solved · ${st.stars} stars</span><h2 style="margin:0">${R.name}</h2><p>${R.idea}</p><div class="prog"><i style="width:${st.solved / st.total * 100}%"></i></div><div class="chips">${R.puzzles.map((P, p) => `<button type="button" class="chip" data-r="${r}" data-p="${p}" aria-label="${P.title}, ${st.got[p]} stars">${p + 1}<small>${[1, 2, 3].map(i => `<i class="${i <= st.got[p] ? 'f' : ''}"></i>`).join('')}</small></button>`).join('')}</div></article>`;
      }).join('');
    $('roomsPrev').innerHTML = ROOMS.map((R, r) => `<a class="room" href="#rooms" style="text-decoration:none;background:var(--card)"><span class="num">Room ${r + 1}</span><h3>${R.name}</h3><p>${R.idea}</p></a>`).join('');
  }

  // hero demo: H then CX, looping
  let heroBoard = null, heroTimer = null, heroStep = 0;
  const HERO = [
    { m: [], c: 'Two qubits. Both glasses empty: each always says 0.' },
    { m: ['h0'], c: 'H on q0: its glass is half full. q0 is now a coin toss.', on: 1 },
    { m: ['h0', 'cx01'], c: 'CX from q0 to q1: q1 copies q0. Both are coin tosses...', on: 2 },
    { m: ['h0', 'cx01'], c: '...and the rope is tight: they always agree. That is entanglement.' }
  ];
  function heroTick() {
    const S = HERO[heroStep];
    heroBoard.update(QE.run(2, S.m));
    $('heroCap').textContent = S.c;
    document.querySelectorAll('.stepchips span').forEach(x => x.classList.toggle('on', +x.dataset.s === S.on));
    heroStep = (heroStep + 1) % HERO.length;
  }
  function heroRun(on) {
    clearInterval(heroTimer); heroTimer = null;
    if (!on) return;
    if (!heroBoard) heroBoard = Board($('heroCards'), $('heroLinks'), { windows: ['Z', 'X'], links: ['Z'] }, 2, {});
    if (calm) { heroStep = 3; heroTick(); return; }
    heroTick();
    heroTimer = setInterval(heroTick, 2300);
  }

  // ---------- Qubit Duel ----------
  const DECK = { h: 4, cx: 3, x: 2, z: 2, s: 2, cz: 2, y: 1 };
  const DCFG = { windows: ['Z', 'X'], links: ['Z'] };
  const D = { score: [0, 0], round: 1, starter: 0, plays: 0, hands: [[], []], s: QE.zero(2), sel: null, first: null, over: false, board: null };
  const draw = () => { const bag = Object.entries(DECK).flatMap(([g, w]) => Array(w).fill(g)); return bag[Math.floor(Math.random() * bag.length)]; };
  const who = () => (D.starter + D.plays) % 2;
  const NAMES = ['Blue', 'Red'];
  function dsay(t, b, g) { $('dG').textContent = g ? GATES[g].name : '?'; $('dG').classList.toggle('idle', !g); $('dT').textContent = t; $('dP').textContent = b || ''; }
  function newRound() {
    Object.assign(D, { s: QE.zero(2), plays: 0, sel: null, first: null, over: false, hands: [[draw(), draw(), draw()], [draw(), draw(), draw()]] });
    D.board = Board($('dcards'), $('dlinks'), DCFG, 2, {});
    const last = NAMES[1 - D.starter], why = D.round === 1 ? 'A coin toss decided.' : `${last} lost the last round, so ${last} gets the final say.`;
    dsay(`${NAMES[who()]} starts, ${last} plays the last card`, `${why} Pick a card from your hand, then tap a qubit.`);
    drender(false);
  }
  function newMatch() { D.score = [0, 0]; D.round = 1; D.starter = Math.random() < 0.5 ? 0 : 1; newRound(); }
  function drender(fx = true) {
    D.board.update(D.s, fx);
    $('dcards').classList.toggle('pickable', D.sel !== null);
    D.board.cards().forEach((c, q) => c.classList.toggle('picked', D.first === q));
    const a = QE.observe(D.s, 'ZZ01');
    $('meter').style.width = (a * 100).toFixed(1) + '%';
    $('meterText').textContent = `If checked now: ${pct(a)}% chance they match, ${100 - pct(a)}% they differ.`;
    $('sA').textContent = D.score[0]; $('sB').textContent = D.score[1];
    const playing = !D.over && D.plays < 6;
    $('pA').classList.toggle('turn', playing && who() === 0);
    $('pB').classList.toggle('turn', playing && who() === 1);
    $('dround').textContent = `Round ${D.round} of 3 · card ${Math.min(D.plays + 1, 6)} of 6`;
    $('hand').innerHTML = !playing ? '' : D.hands[who()].map((g, i) => `<button type="button" class="gate" data-i="${i}" aria-pressed="${D.sel === i}"><span class="gl">${GATES[g].name}</span><span class="gd">${GATES[g].short}</span></button>`).join('');
    $('measure').hidden = D.plays < 6 || D.over;
    $('nextRound').hidden = !D.over || D.score[0] === 2 || D.score[1] === 2;
  }
  function dplay(mv) {
    const before = D.s, p = who();
    D.s = QE.apply(D.s, mv);
    D.hands[p][D.sel] = draw();
    D.sel = null; D.first = null; D.plays++;
    dsay(`${NAMES[p]} played ${moveWord(mv)}`, describe(before, D.s, DCFG, 2) + (D.plays < 6 ? ` Now ${NAMES[who()]}'s turn.` : ' All cards played. Check both qubits!'), mv.g);
    drender();
  }
  function dcard(i) {
    if (D.over || D.plays >= 6) return;
    const g = D.hands[who()][i];
    D.sel = D.sel === i ? null : i; D.first = null;
    if (D.sel !== null && SYM[g]) return dplay({ g, q: [0, 1] });
    if (D.sel === null) dsay(`${NAMES[who()]}'s turn`, 'Pick a card.');
    else dsay(`${GATES[g].name}: ${GATES[g].short}`, GATES[g].what + (g === 'cx' ? ' Tap the control, then the target.' : ' Tap a qubit.'), g);
    drender(false);
  }
  function dqubit(q) {
    if (D.sel === null || D.over) return;
    const g = D.hands[who()][D.sel];
    if (!TWO[g]) return dplay({ g, q: [q] });
    if (D.first === null || D.first === q) { D.first = D.first === q ? null : q; dsay('CX', D.first === null ? 'Tap the control qubit.' : `q${q} is the control. Now tap the target.`, 'cx'); return drender(false); }
    dplay({ g, q: [D.first, q] });
  }
  function measure() {
    const pr = QE.probs(D.s);
    let r = Math.random(), i = 0;
    while (i < 3 && r >= pr[i]) { r -= pr[i]; i++; }
    const b0 = i & 1, b1 = (i >> 1) & 1, w = b0 === b1 ? 0 : 1;
    D.s = QE.run(2, [...(b0 ? ['x0'] : []), ...(b1 ? ['x1'] : [])]);
    D.score[w]++; D.over = true; D.winner = w;
    const end = D.score[w] === 2;
    dsay(`q0 said ${b0}, q1 said ${b1}: ${w ? 'different' : 'a match'}`, `${NAMES[w]} wins the round.${end ? ` ${NAMES[w]} wins the match ${D.score[w]} to ${D.score[1 - w]}.` : ''} Checking made both glasses pick an answer.${end ? '' : ` Next round ${NAMES[1 - w]} plays the last card.`}`);
    drender();
  }

  // ---------- routing ----------
  const VIEWS = ['home', 'rooms', 'play', 'learn', 'duel'];
  let learnBuilt = false;
  function route() {
    let v = location.hash.slice(1) || 'home';
    if (v === 'tutorial') { v = 'play'; if (T < 0) startTutorial(); }
    else if (T >= 0 && v !== 'play') endTutorial(false);
    if (!VIEWS.includes(v)) v = 'home';
    VIEWS.forEach(x => { $('v-' + x).hidden = x !== v; });
    document.querySelectorAll('nav a').forEach(a => a.setAttribute('aria-current', a.dataset.v === v || (v === 'play' && a.dataset.v === 'rooms') ? 'page' : 'false'));
    heroRun(v === 'home');
    if (v === 'rooms' || v === 'home') renderRooms();
    if (v === 'learn' && !learnBuilt) {
      learnBuilt = true;
      ORDER.forEach(g => { const a = document.createElement('article'); $('gateGrid').appendChild(a); gateCard(g, a); });
    }
    if (v === 'duel' && !D.board) newMatch();
    if (v === 'play' && !C.board) { const l = store.last || [0, 0]; load(l[0], l[1]); }
    if (v !== 'play' || T < 0) window.scrollTo(0, 0);
    snap();
  }
  function snap() { window.claude?.hot?.snapshot?.(() => ({ v: location.hash, r: C.r, p: C.p, moves: C.tut ? [] : C.moves.map(QE.fmt) })); }

  // ---------- events ----------
  $('gates').addEventListener('click', e => { const b = e.target.closest('.gate'); if (b) onGate(b.dataset.g); });
  $('cards').addEventListener('click', e => { const b = e.target.closest('.card'); if (b) onCard(+b.dataset.q); });
  $('cards').addEventListener('pointerover', e => { const b = e.target.closest('.card'); if (b && C.board && C.preview === null) C.board.ghost(previewFor(+b.dataset.q)); });
  $('cards').addEventListener('pointerleave', () => C.board && C.board.ghost(null));
  $('roomGrid').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { load(+b.dataset.r, +b.dataset.p); location.hash = '#play'; } });
  document.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) openGate(b.dataset.try); });
  for (const id of ['pdots', 'plist']) $(id).addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (b) goPuzzle(+b.dataset.r, +b.dataset.p); });
  $('roomSel').onchange = e => goPuzzle(+e.target.value, 0);
  const topEl = document.querySelector('.top'), setHH = () => document.documentElement.style.setProperty('--hh', topEl.offsetHeight + 'px');
  const hhObs = new ResizeObserver(setHH); hhObs.observe(topEl); setHH();
  $('exMore').onclick = () => $('exMore').dataset.g && openGate($('exMore').dataset.g);
  $('closeGate').onclick = () => { $('gateOver').hidden = true; };
  $('undo').onclick = () => { if (!C.moves.length) return; const m = C.moves.pop(); C.done = false; C.preview = null; explain('Undone', `Took back ${moveWord(m)}.`); render(); snap(); };
  $('reset').onclick = () => { C.moves = []; C.done = false; C.preview = null; C.first = null; C.sel = null; explain('Back to the start', 'The board is as it began.'); render(); snap(); };
  $('hint').onclick = hint;
  $('run').onclick = openRun;
  $('winRun').onclick = openRun;
  $('next').onclick = () => { $('winOver').hidden = true; step(1); };
  $('stay').onclick = () => { $('winOver').hidden = true; };
  $('prev').onclick = () => step(-1);
  $('nextP').onclick = () => step(1);
  $('again').onclick = showRun;
  $('noise').onchange = showRun;
  $('closeRun').onclick = () => { $('runOver').hidden = true; };
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText($('code').textContent); $('copy').textContent = 'Copied'; } catch (e) { $('copy').textContent = 'Select the code to copy it'; } setTimeout(() => { $('copy').textContent = 'Copy code'; }, 2000); };
  $('cNext').onclick = () => { if (TSTEPS[T].last) return endTutorial(true); T++; showStep(); };
  $('cSkip').onclick = () => endTutorial(true);
  const strip = $('strip');
  const peek = e => {
    const g = e.target.closest('.step'); if (!g || C.tut) return;
    const i = +g.dataset.i, m = C.moves[i]; if (C.preview === i) return;
    C.preview = i;
    explain(`The board after move ${i + 1}`, `${moveWord(m)}: ${describe(stateAt(i), stateAt(i + 1), room(), lvl().n)}`, m.g);
    render(false);
  };
  const unpeek = () => { if (C.preview === null) return; C.preview = null; render(false); explain('Your current board', 'Hover a gate in the circuit to look back.'); };
  strip.addEventListener('mouseover', peek);
  strip.addEventListener('click', e => { const g = e.target.closest('.step'); if (g && C.preview === +g.dataset.i) unpeek(); else peek(e); });
  strip.addEventListener('mouseleave', unpeek);
  strip.addEventListener('focusin', peek);
  strip.addEventListener('keydown', e => { if (e.key === 'Escape') unpeek(); });
  $('hand').addEventListener('click', e => { const b = e.target.closest('.gate'); if (b) dcard(+b.dataset.i); });
  $('dcards').addEventListener('click', e => { const b = e.target.closest('.card'); if (b) dqubit(+b.dataset.q); });
  $('measure').onclick = measure;
  $('nextRound').onclick = () => { D.round++; D.starter = D.winner; newRound(); };
  $('newMatch').onclick = newMatch;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ['winOver', 'runOver', 'gateOver'].forEach(id => { $(id).hidden = true; }); });
  document.addEventListener('visibilitychange', () => heroRun(!document.hidden && ['', '#home'].includes(location.hash)));
  addEventListener('hashchange', route);

  function start(d) {
    d = d || {};
    const ok = ROOMS[d.r] && ROOMS[d.r].puzzles[d.p];
    if (ok && d.v === '#play') {
      let moves = [];
      try { moves = (d.moves || []).map(QE.parse); } catch (e) { moves = []; }
      load(d.r, d.p, moves);
    }
    route();
  }
  const hot = window.claude?.hot;
  hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
