// Superposed puzzle set. Targets: 'Z0' = chance q0's Z glass reads 1,
// 'ZZ01' = chance q0 and q1 agree when both are read in Z.
// par is the shortest solution, checked by test.js.
(function (root) {
  const ROOMS = [
    {
      name: 'Switchboard', idea: 'Classical bits and logic',
      windows: ['Z'], links: ['Z'],
      puzzles: [
        { title: 'Flip the switch', n: 1, start: [], gates: ['x'], target: { Z0: 1 }, par: 1,
          note: 'A qubit read in Z gives 0 or 1. An empty glass always reads 0, a full one always reads 1. X flips it.' },
        { title: 'Both lights on', n: 2, start: [], gates: ['x'], target: { Z0: 1, Z1: 1 }, par: 2,
          note: 'Two qubits, two glasses. Fill both.' },
        { title: 'Copy the switch', n: 2, start: ['x0'], gates: ['cx'], target: { Z0: 1, Z1: 1 }, par: 1,
          note: 'CX has a control and a target. It flips the target only when the control reads 1. Tap the control first.' },
        { title: 'Move the light', n: 2, start: ['x0'], gates: ['cx'], target: { Z0: 0, Z1: 1 }, par: 2,
          note: 'Only CX is allowed. Move the full glass from q0 to q1.' },
        { title: 'Three in a row', n: 3, start: ['x0'], gates: ['cx'], target: { Z0: 1, Z1: 1, Z2: 1 }, par: 2,
          note: 'Copy one full glass along a row of three.' }
      ]
    },
    {
      name: 'Superposition Lab', idea: 'Superposition and two ways to read a qubit',
      windows: ['Z', 'X'], links: [],
      puzzles: [
        { title: 'Half full', n: 1, start: [], gates: ['h'], target: { Z0: 0.5 }, par: 1,
          note: 'Each qubit now has two glasses: Z and X. You can read a qubit either way, never both. H swaps the two glasses. A half glass means a coin toss.' },
        { title: 'The other glass', n: 1, start: ['h0'], gates: ['z'], target: { X0: 1 }, par: 1,
          note: 'Z flips the X glass and leaves the Z glass alone.' },
        { title: 'Round trip', n: 1, start: ['h0', 'z0'], gates: ['h'], target: { Z0: 1 }, par: 1,
          note: 'A full X glass is not lost. Swap it back into Z.' },
        { title: 'No Z gate', n: 1, start: [], gates: ['x', 'h'], target: { X0: 1 }, par: 2,
          note: 'Fill the X glass without using Z.' },
        { title: 'No X gate', n: 1, start: ['x0', 'h0'], gates: ['z', 'h'], target: { Z0: 0, X0: 0.5 }, par: 2,
          note: 'Empty the Z glass without using X.' },
        { title: 'Two at once', n: 2, start: [], gates: ['x', 'z', 'h'], target: { X0: 1, Z1: 1 }, par: 3,
          note: 'Set up both qubits.' }
      ]
    },
    {
      name: 'Phase Garden', idea: 'Phase and the third glass, Y',
      windows: ['Z', 'X', 'Y'], links: [],
      puzzles: [
        { title: 'A third glass', n: 1, start: ['h0'], gates: ['s'], target: { X0: 0.5, Y0: 0 }, par: 1,
          note: 'The Y glass shows phase, which Z and X miss. S turns the qubit a quarter turn: what was in X moves to Y.' },
        { title: 'Four quarters', n: 1, start: ['h0', 's0'], gates: ['s'], target: { X0: 0, Y0: 0.5 }, par: 3,
          note: 'Only S is allowed. Bring the X glass back to empty.' },
        { title: 'Eighth turns', n: 1, start: ['h0'], gates: ['t', 'z'], target: { Y0: 1 }, par: 3,
          note: 'T is half of S: an eighth of a turn. Z is a half turn. Fill the Y glass.' },
        { title: 'In between', n: 1, start: [], gates: ['h', 't'], target: { X0: 0.146, Y0: 0.146 }, par: 2,
          note: 'Not every state is full, empty or half. Match both marks.' },
        { title: 'X without X', n: 1, start: [], gates: ['h', 's'], target: { Z0: 1 }, par: 4,
          note: 'Fill the Z glass using only H and S.' }
      ]
    },
    {
      name: 'Entanglement Bridge', idea: 'Correlation and Bell states',
      windows: ['Z', 'X'], links: ['Z', 'X'],
      puzzles: [
        { title: 'Tie the knot', n: 2, start: [], gates: ['h', 'cx'], target: { Z0: 0.5, Z1: 0.5, ZZ01: 1, XX01: 1 }, par: 2,
          note: 'Cords show whether two qubits agree when both are read the same way. Make each qubit a coin toss that always matches the other. That is entanglement.' },
        { title: 'Opposites', n: 2, start: [], gates: ['h', 'cx', 'x'], target: { Z0: 0.5, ZZ01: 0, XX01: 1 }, par: 3,
          note: 'Now make them always disagree in Z, while still agreeing in X.' },
        { title: 'Untie it', n: 2, start: ['h0', 'cx01'], gates: ['h', 'cx'], target: { Z0: 0, Z1: 0 }, par: 2,
          note: 'Every gate can be undone. Bring both glasses back to empty.' },
        { title: 'A different knot', n: 2, start: [], gates: ['h', 'cz'], target: { Z0: 0.5, ZZ01: 1, XX01: 1 }, par: 4,
          note: 'CZ is symmetric: it flips the phase only when both qubits read 1. Tie the same knot with it.' },
        { title: 'Total opposites', n: 2, start: [], gates: ['h', 'cx', 'x', 'z'], target: { ZZ01: 0, XX01: 0 }, par: 4,
          note: 'Make them disagree however they are read.' }
      ]
    },
    {
      name: 'Three-Qubit Tower', idea: 'Three-way entanglement and moving qubits',
      windows: ['Z', 'X'], links: ['Z'],
      puzzles: [
        { title: 'Pass it along', n: 3, start: ['x0'], gates: ['swap'], line: true, target: { Z0: 0, Z2: 1 }, par: 2,
          note: 'SWAP trades two qubits. On real chips a qubit only touches its neighbours, so q0 and q2 cannot swap directly.' },
        { title: 'Three as one', n: 3, start: [], gates: ['h', 'cx'], target: { Z0: 0.5, ZZ01: 1, ZZ12: 1 }, par: 3,
          note: 'Tie all three together: random alone, always matching.' },
        { title: 'The odd one out', n: 3, start: [], gates: ['h', 'cx', 'x'], target: { Z0: 0.5, ZZ01: 1, ZZ12: 0 }, par: 4,
          note: 'Tie all three, but make q2 always disagree with the others.' }
      ]
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = ROOMS;
  else root.ROOMS = ROOMS;
})(this);
