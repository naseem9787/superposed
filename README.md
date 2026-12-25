# Superposed

A puzzle game that teaches quantum computing with no maths. Every qubit is a glass of light: the water level is the chance of reading 1. Press gates to move the water until it matches the dashed goal line.

**Play it:** https://naseem9787.github.io/superposed/

## What's in it

- A 2-minute guided tutorial
- 24 puzzles in 5 rooms, each checked to be solvable in its par number of moves
- A gate guide with a bench to try every gate
- The real circuit and Qiskit code for every solution
- Qubit Duel, a two-player mode for events

## Run it on your computer

You need [Git](https://git-scm.com/) and either Python or Node.js. There is nothing to install and no build step.

```
git clone https://github.com/naseem9787/superposed.git
cd superposed
python -m http.server 8000
```

Open http://localhost:8000. With Node instead of Python, run `npx serve` in the same folder.

Opening `index.html` by double-clicking it may not work in every browser, so use one of the commands above.

## Make changes

| File | What it does | Edit it to |
| --- | --- | --- |
| `levels.js` | Every room and puzzle | Add or change puzzles |
| `game.js` | Screens, tutorial, gate guide, Duel | Change how the game behaves or what it says |
| `index.html` | Page layout and styles | Change the look |
| `engine.js` | A small quantum simulator for 1 to 3 qubits | Add gates (rarely needed) |
| `tools/check-levels.js` | Checks the simulator and every puzzle | Run it after any change to puzzles |
| `docs/research.md` | The original research and game proposal | Background reading |

After changing puzzles, run:

```
node tools/check-levels.js
```

It prints every puzzle with its shortest solution and ends with `All puzzles ok`, or tells you which puzzle is wrong. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add a puzzle step by step.

## Publish your own copy

Anyone can put their own version online for free with GitHub Pages:

1. Click **Fork** at the top of this page. You get your own copy under your account.
2. In your copy, open **Settings → Pages**.
3. Under **Build and deployment**, set Source to **Deploy from a branch**, the branch to **main** and the folder to **/ (root)**, then press **Save**.
4. After a minute your game is live at `https://<your-username>.github.io/superposed/`.

Every change you push to `main` updates your site within about a minute.

You can also press **Use this template** to start a fresh repo from this one without the history.

## Send your changes back

To get a change into the main game at naseem9787.github.io/superposed, open a pull request from your fork. A check runs on every pull request to make sure all puzzles are still solvable at their par. Details are in [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. You can use, change and publish this game, including your own versions, as long as you keep the license file. See [LICENSE](LICENSE).
