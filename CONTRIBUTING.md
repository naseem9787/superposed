# Contributing to Superposed

Thanks for helping. You don't need to know quantum physics to add puzzles: if you can play the game, you can design for it.

## The usual workflow

1. **Fork** this repo on GitHub, then clone your fork:
   ```
   git clone https://github.com/<your-username>/superposed.git
   cd superposed
   ```
2. Make a branch for your change:
   ```
   git checkout -b my-new-puzzle
   ```
3. Start a local server and open http://localhost:8000:
   ```
   python -m http.server 8000
   ```
   After editing a file, refresh the page to see the change.
4. If you touched puzzles, run the checker:
   ```
   node tools/check-levels.js
   ```
5. Commit, push and open a pull request:
   ```
   git add .
   git commit -m "Add puzzle: Opposites attract"
   git push -u origin my-new-puzzle
   ```
   GitHub then shows a **Compare & pull request** button on your fork.

The same check runs automatically on every pull request. A pull request with a red check needs fixing before it can be merged.

## Add a puzzle

Puzzles live in `levels.js`. Each room has a `puzzles` list. A puzzle looks like this:

```js
{ title: 'No Z gate', n: 1, start: [], gates: ['x', 'h'], target: { X0: 1 }, par: 2,
  note: 'Fill the X glass without using Z.' },
```

| Field | Meaning |
| --- | --- |
| `title` | Short name shown to the player |
| `n` | Number of qubits, 1 to 3 |
| `start` | Gates applied before the player starts, to scramble the board. `[]` means every glass starts empty |
| `gates` | Gates the player may use: `x`, `y`, `z`, `h`, `s`, `t`, `cx`, `cz`, `swap` |
| `target` | The goal, as the chance each glass or rope reads 1 (see below) |
| `par` | The fewest moves that solve it. Stars depend on this |
| `note` | One or two sentences shown beside the puzzle |
| `line` | Optional. `true` allows two-qubit gates only between neighbouring qubits |

### Writing moves

Moves in `start` are written as a gate plus qubit numbers:

- `h0` is H on q0
- `cx01` is CX with q0 as control and q1 as target
- `swap02` swaps q0 and q2

### Writing targets

| Key | Means | Values |
| --- | --- | --- |
| `Z0`, `X1`, `Y2` | A qubit's glass: the chance that q0's Z glass (or q1's X glass, q2's Y glass) reads 1 | `0` empty, `0.5` half, `1` full |
| `ZZ01`, `XX12` | A rope: the chance that two qubits agree when both are read that way | `1` always agree, `0` always disagree, `0.5` unrelated |

Only list what matters for the puzzle. Glasses you leave out can end up at any level.

### Getting `par` right

You don't need to work out `par` by hand. Put your best guess in, run `node tools/check-levels.js`, and read your puzzle's line:

```
2-4 No Z gate            par 2 best 2 ok  x0 h0
```

`best` is the true shortest solution found by the solver, and the moves after it are that solution. If `best` differs from `par`, set `par` to the `best` number. If `best` is `null`, the puzzle can't be solved with the gates you allowed.

A puzzle also fails if it is already solved before the player moves.

## Ideas for what to build next

- New rooms from the proposal in `docs/research.md`: the Algorithm Vault and the Noisy Basement
- A level editor, so puzzles can be made in the browser and shared as a short code
- Sound, and more animation
- Running solutions on real IBM quantum hardware through Qiskit
- Translations

## Style

- Explain with glasses, ropes and coin tosses, not equations.
- Keep notes to one or two short sentences.
- Test on a phone-sized window as well as a laptop.
