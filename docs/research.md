# Hello Quantum research and club game proposal

Dec 22, 2026 · @Naseem

> This is the original research and proposal, written before the prototype. The prototype in this repo differs in places: it is plain JavaScript with no build step, ropes are blue and dashed instead of green and red, and it has 24 puzzles in 5 rooms so far. The architecture diagram from the original doc is described in text below.

## Summary

We propose building **Superposed**, a browser puzzle game in which players repair a quantum lab by placing gates on qubits until their board matches a target. It keeps what made IBM’s Hello Quantum work, a visual board instead of equations and puzzles solved in as few moves as possible, and adds three things Hello Quantum lacks: the real circuit shown beside every puzzle, a run on a real or simulated quantum computer after each solve, and a two-player mode built for club events.

Hello Quantum (IBM Research with James Wootton of the University of Basel, 2018) proved that people with no physics background can learn single-qubit gates and two-qubit entanglement through short puzzles. A 6 to 8 person team can ship a playable first version of our game in about 10 weeks using web tools and Qiskit.

## Hello Quantum at a glance

Hello Quantum is a free mobile puzzle game that IBM released in June 2018 to teach how qubits and quantum gates behave, without any maths on screen.

| Item | Detail |
| --- | --- |
| Made by | IBM Research quantum team with physicist Dr. James Robin Wootton, then at the University of Basel ([TNW](https://thenextweb.com/news/ibms-hello-quantum-is-a-devilishly-difficult-puzzle-game-about-qubits), [Digital Trends](https://www.digitaltrends.com/cool-tech/quantum-computing-video-games/)) |
| Released | iOS in June 2018, Android shortly after; project started in 2016, the year the IBM Quantum Experience cloud launched |
| Price | Free |
| Goal | Apply gates to qubits until the board matches a target image |
| Scope | Starts with one qubit and simple bit puzzles, ends with entanglement between two qubits |
| Help | A “learn more” button on every level explains the concept behind it |
| Open version | **Hello Qiskit**, a Jupyter notebook version in the Qiskit Textbook, with the game engine in Python ([hello\_quantum.py](https://github.com/qiskit-community/qiskit-textbook/blob/main/qiskit-textbook-src/qiskit_textbook/games/hello_quantum.py)) |
| Status today | The Qiskit Textbook repository was archived on 5 Nov 2024 and is read-only; current app store availability is not confirmed |

The design brief was a game that runs on phones but whose puzzles are real quantum programs: every move the player makes is a gate in a real Qiskit circuit that could run on IBM hardware.

## How the game works

The board shows what you would get if you measured the qubits, drawn as shaded circles, and the player changes it only by applying gates. Details below come from IBM’s open game engine and the Hello Qiskit notebook.

**The circles.** Each qubit has two circles: the bottom one is its Z measurement output and the top one its X output. A qubit can never be certain about both at once, which is the first quantum idea the game teaches. With two qubits, four more circles sit in the middle and show correlations (ZZ, ZX, XZ, XX): whether the two qubits’ outputs agree or disagree. That makes 8 circles for 2 qubits.

**The colours.** Black means the output is always 0, white means always 1, grey means random. A circle’s shade is the probability of reading 1. For a correlation circle, black means the two outputs always agree and white means they always disagree. Entanglement shows up as grey single-qubit circles with a black or white correlation circle: each qubit is random on its own, yet they always match.

**The gates.**

| Gate | What the player sees |
| --- | --- |
| X (NOT in bit puzzles) | Flips the Z circle between black and white |
| Z | Flips the X circle |
| H | Swaps a qubit’s two circles |
| CX (CNOT in bit puzzles) | Flips the target depending on the control; creates correlations |
| CZ | Two-qubit gate, symmetric in both qubits |
| SWAP, RX, RY (pi/4 steps), Y | Used in later and advanced puzzles |

**The puzzles.** Each puzzle sets a start state, a target pattern, the gates allowed and sometimes the exact number of uses of each. You win when every target circle is within 10% of the goal. Progression runs from classical bits (Level 1, 7 puzzles) to single-qubit gates, then two-qubit gates and entanglement, with hidden circles and the Bloch sphere as later twists.

**The real circuit.** Behind the board, every tap is appended to a real Qiskit circuit and measured on a simulator with 1024 shots. The notebook says these puzzles are actual programs that can run on real quantum computers.

## What to copy and what to fix

Hello Quantum works because it hides the maths and keeps the physics honest; it falls short on difficulty, story and reach beyond two qubits.

**Copy these**

1. **Picture first, maths never.** Shaded circles replace state vectors, so a first-year student can play in minute one.
2. **One idea per level.** Bits, then superposition, then correlation, then entanglement, each introduced by a puzzle that cannot be solved without it.
3. **Constraints teach.** Limiting which gates are allowed, and how many times, forces players to discover what each gate does.
4. **Real circuits underneath.** Every solution is a valid quantum program, so the game is a true on-ramp to Qiskit.
5. **Start small.** Wootton’s advice for quantum games is to start small, with one or two qubits ([Digital Trends](https://www.digitaltrends.com/cool-tech/quantum-computing-video-games/)).

**Fix these**

- **Difficulty spikes.** Reviewers called it “devilishly difficult” ([TNW](https://thenextweb.com/news/ibms-hello-quantum-is-a-devilishly-difficult-puzzle-game-about-qubits)); there are no hints or undo-and-explain.
- **The circuit stays hidden.** Players never see the circuit diagram they built, so the skill does not carry over to Qiskit.
- **Stops at two qubits.** The board grows from 8 circles to 63 at three qubits, so the format cannot scale.
- **No story, no social play.** Abstract boards, single player, nothing to share or compete on.
- **Unmaintained.** The open notebook version is archived and uses retired Qiskit APIs (`execute`, `Aer` from `qiskit`).

## Other quantum games worth studying

A 2022 review co-written by Wootton and 23 others surveys the field ([Seskir et al., Optical Engineering](https://arxiv.org/abs/2202.07756)); the games below each offer one idea we can learn from.

| Game | What it is | Idea for us |
| --- | --- | --- |
| [Hello Qiskit](https://github.com/qiskit-community/qiskit-textbook/blob/main/qiskit-textbook-src/qiskit_textbook/games/hello_quantum.py) | Hello Quantum’s puzzles as a Jupyter notebook, with theory between puzzles | Pair each puzzle with a short explainer |
| [The Qubit Factory](https://arxiv.org/html/2406.11995v1) | Browser game by Glen Evenbly (AWS, 2024): build a factory of wires and gates, then watch qubits flow through tile by tile; up to 6 entangled qubits | Animate the circuit running; optional bonus-star goals |
| [QPlayLearn](https://qplaylearn.com/) | Outreach project by Algorithmiq (Helsinki) with games, cards and explainers at several levels | Explanations written for school, college and expert readers |
| [Virtual Lab by Quantum Flytrap](https://lab.quantumflytrap.com/) | Drag-and-drop quantum optics lab in the browser | Physical metaphors (a flytrap as a photon detector) make parts memorable |
| Quantum Odyssey | Paid visual puzzle game on Steam for building real quantum algorithms without code (covered in the review) | Late-game levels can be real algorithms |
| Quantum Moves (ScienceAtHome, Aarhus University) | Citizen-science game where players move atoms; their solutions fed real research (general knowledge) | Player solutions can count for something real |
| Quantum Chess | Chess where pieces can be in superposition (general knowledge) | Familiar game plus one quantum rule makes a great event mode |

Rows marked general knowledge were not checked against a source page for this doc.

## Our game: Superposed

Superposed is a puzzle game where the player is a new intern in the college’s quantum lab after a power surge scrambled every qubit, and each repaired room teaches one quantum idea. It borrows Hello Quantum’s teaching method, not its look: our own visuals, story and modes.

**Core loop (one puzzle, 1 to 3 minutes)**

1. See the scrambled qubits and the target state side by side.
2. Drag gates onto qubits. The board updates instantly and a circuit strip below records every gate in standard notation.
3. Match the target within par moves for 3 stars; extra moves give 2 or 1.
4. Press **Run it for real**: the circuit runs on a simulator, or on IBM quantum hardware for featured levels, and the player sees the shot histogram, noise included.
5. Unlock the next puzzle, a new gate, or a new room.

**The board, our own design**

- **Qubit cards.** Each qubit is a card with two windows, Z and X. Each window fills like a glass of liquid: empty = always 0, full = always 1, half = random. Players read exact probabilities instead of guessing shades of grey.
- **Links for correlation.** A cord joins two qubits: green and tight when outputs always agree, red when they always disagree, slack when unrelated. Entanglement is two half-full cards held by a tight cord.
- **Bloch view.** Unlocked in Room 3, a toggle shows each qubit as an arrow on a sphere, so phase gates become visible.

**Mechanics that fix Hello Quantum’s gaps**

- **Circuit strip.** Every solution is shown as a circuit plus copyable Qiskit code.
- **Explain on hover.** Hover any gate in the strip to replay what it did to the board.
- **Hints that cost.** Reveal one gate of the best solution in exchange for a star.
- **Measurement as a move.** Some puzzles need a measure gate, so players feel collapse and randomness (win 3 times in a row).
- **Noise rooms.** Late gates fail at a set rate, showing why error correction exists.

**Rooms (campaign, about 60 puzzles)**

| Room | Concept taught | New gates | Puzzles |
| --- | --- | --- | --- |
| 1. Switchboard | Classical bits and logic | NOT, CNOT | 6 |
| 2. Superposition Lab | Superposition, two measurement bases | H, X, Z | 10 |
| 3. Phase Garden | Phase and the Bloch sphere | Y, S, T, RX, RY | 10 |
| 4. Entanglement Bridge | Correlation and Bell states | CX, CZ | 10 |
| 5. Three-Qubit Tower | GHZ states, routing | SWAP, Toffoli | 10 |
| 6. Algorithm Vault | Deutsch, Bernstein-Vazirani, teleportation, 2-qubit Grover | none new | 8 |
| 7. Noisy Basement (bonus) | Noise and a 3-qubit repetition code | measure, reset | 6 |

**Modes**

- **Campaign:** the rooms above, single player.
- **Qubit Duel:** two players share one 2-qubit board and take turns playing gate cards from a hand. One wins if the qubits agree when measured, the other if they disagree. Built for fests and club stalls on one laptop or two phones.
- **Daily puzzle and leaderboard:** one new puzzle a day, ranked by moves and time.
- **Level editor:** members and students build puzzles and share them as a short code, so the club keeps adding content after launch.

All original art, names and story; we do not reuse IBM’s name, artwork or level designs.

## Tech stack

The whole game runs in the browser on a small simulator we write ourselves; a Python service is needed only for real runs and leaderboards.

*Diagram: Gameplay runs in the browser; only real runs reach a server (Superposed architecture · browser client, Qiskit service, data)*

In the browser\
Game UI · React + TypeScript · qubit cards, circuit strip\
Simulator engine · TypeScript, up to 3 qubits · instant board updates, offline\
Level files · one JSON file per puzzle · start, target, gates, par\
Run it for real\
scores\
Qiskit service · Python, FastAPI, Qiskit · returns a shot histogram\
Supabase · leaderboards, daily puzzle · shared levels\
Qiskit Aer · noisy simulator · default, free\
IBM Quantum · real hardware · featured levels only

Every move is simulated instantly in the browser. Run it for real sends the circuit to the Qiskit service, which runs it on Aer or, for featured levels, IBM hardware and returns the histogram.

| Layer | Choice | Why |
| --- | --- | --- |
| Game client | React + TypeScript with Vite; PixiJS or Phaser for animation | Most members know web tools; runs on phones and laptops with no install |
| Simulator | Our own TypeScript statevector code: 3 qubits is just 8 complex numbers | Instant feedback, works offline, and building it teaches the team the physics |
| Qiskit service | Python, FastAPI, Qiskit, Qiskit Aer, qiskit-ibm-runtime | Real circuits, noise models and IBM hardware access |
| Data | Supabase or Firebase | Leaderboards, daily puzzle and shared levels on a free tier |
| Hosting | Vercel or Netlify for the client, Render or Railway for the service | Free tiers, deploy on every push |
| Export | Qiskit code and OpenQASM 3 for each solution | Players carry their circuit into real tools |

A level is one small JSON file, so designers can add puzzles without touching code:

```json
{
  "id": "2-04",
  "room": 2,
  "qubits": 1,
  "start": ["h"],
  "target": { "q0": { "Z": 1.0, "X": 0.5 } },
  "gates": { "h": 1, "x": 0, "z": 0 },
  "par": 2
}
```

Target values are the chance each window reads 1; a gate count of 0 means unlimited uses.

## Build plan

A team of 6 to 8 can launch Rooms 1 to 6 and Qubit Duel in 10 weeks; the level editor and Noisy Basement follow as stretch goals.

**Team roles**

| Role | People | Owns |
| --- | --- | --- |
| Game and level design | 2 | Puzzle design, par moves, difficulty curve, playtests |
| Frontend | 2 | Board, drag and drop, circuit strip, animations |
| Quantum and backend | 1 to 2 | Simulator engine, Qiskit service, tests against Qiskit |
| Art and UI | 1 | Qubit cards, rooms, story art, sound |
| Content | 1 | Learn-more explainers, quiz, event materials |

**Ten-week plan**

1. **Weeks 1 to 2: learn and prototype.** Everyone works through the basics on IBM Quantum Learning. Designers make 10 paper puzzles and test them on club members.
2. **Weeks 3 to 4: engine and board.** Build the simulator and qubit cards; check every gate against Qiskit in tests. Ship Rooms 1 and 2.
3. **Weeks 5 to 6: circuit strip.** Add code export, explain on hover and hints. Ship Rooms 3 and 4. First open playtest at a club meeting.
4. **Weeks 7 to 8: real runs and Duel.** Connect the Qiskit service, build Qubit Duel, ship Rooms 5 and 6.
5. **Week 9: polish.** Fix difficulty spikes found in playtests, add sound, accessibility and analytics.
6. **Week 10: launch.** Launch at a college event with a Duel stall, a leaderboard screen and a short before-and-after quiz to measure learning.

**Risks**

- **Wrong physics.** Every gate and puzzle solution is tested against Qiskit before release.
- **Too hard.** Playtest each room with first-years, not just club members; tune par moves from real play data.
- **Hardware time.** IBM’s free Open Plan gives 10 minutes of runtime a month ([IBM Quantum pricing](https://www.ibm.com/quantum/pricing)), so the simulator is the default and hardware runs are batched for featured levels. An IBM Quantum Classroom account lets students use Open Plan resources without a credit card.

## Sources

- [IBM’s Hello Quantum is a devilishly difficult puzzle game about qubits](https://thenextweb.com/news/ibms-hello-quantum-is-a-devilishly-difficult-puzzle-game-about-qubits), The Next Web, 23 Jul 2018
- [Quantum computing video games](https://www.digitaltrends.com/cool-tech/quantum-computing-video-games/), Digital Trends, 10 Dec 2019
- [hello\_quantum.py game engine](https://github.com/qiskit-community/qiskit-textbook/blob/main/qiskit-textbook-src/qiskit_textbook/games/hello_quantum.py), Qiskit Textbook (archived)
- [Hello Qiskit notebook](https://raw.githubusercontent.com/qiskit-community/qiskit-textbook/main/content/ch-ex/hello-qiskit.ipynb), Qiskit Textbook (archived)
- [Hello Quantum entry](https://quantumgames.aalto.fi/portfolio/hello-quantum/), Aalto University quantum games list
- [Quantum Games and Interactive Tools for Quantum Technologies Outreach and Education](https://arxiv.org/abs/2202.07756), Seskir et al., 2022
- [Exploring Gamification in Quantum Computing: The Qubit Factory](https://arxiv.org/html/2406.11995v1), Evenbly, 2024
- [QPlayLearn](https://qplaylearn.com/)
- [Virtual Lab by Quantum Flytrap](https://lab.quantumflytrap.com/)
- [IBM Quantum pricing](https://www.ibm.com/quantum/pricing)
