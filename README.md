# Superposed

A puzzle game that teaches quantum computing with no maths. Every qubit is a glass of light: the water level is the chance of reading 1. Press gates to move the water until it matches the dashed goal line.

Play it: https://naseem9787.github.io/superposed/

## What's in it

- A 2-minute guided tutorial
- 24 puzzles in 5 rooms, each checked to be solvable in its par number of moves
- A gate guide with a bench to try every gate
- The real circuit and Qiskit code for every solution
- Qubit Duel, a two-player mode for events

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page layout and styles |
| `game.js` | Screens, tutorial, gate guide, Duel |
| `engine.js` | A small quantum simulator for 1 to 3 qubits |
| `levels.js` | The puzzles. Add one by writing a few lines |

No build step. Open `index.html` through any local web server, for example `python -m http.server`.
