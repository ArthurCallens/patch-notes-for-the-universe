# Patch notes for the universe

One law of physics broke last night. You have a room full of toys to find out which. Lift them, drop them, throw them, and then predict what happens next.

**Status:** second prototype, with three universes, from easy to strange. It exists to answer one question: is a broken universe fun within 30 seconds, for someone with no physics background?

## Play it locally

You need Node 20 or newer. There is nothing to install.

```
npm start      # then open http://localhost:5173
npm test
```

## How a round works

1. **Play.** Lift any toy and let go. The game points at the first two toys, and after that you are free.
2. **Predict.** Say what will happen in three short scenes. The engine then plays them for real.
3. **Read the patch note.** Learn the law, and copy a score with no spoilers.

| Universe | Spoiler |
| --- | --- |
| 1 | Heavy and light swapped places. |
| 2 | Every bounce goes higher than the last. |
| 3 | Things only move while your eyes are closed. |

## How the code is organised

| Folder | What it holds |
| --- | --- |
| `src/engine` | The toy-box simulation, and the scenes that measure an answer. Knows no particular law. |
| `src/laws` | One small file per law. |
| `src/toys` | What each toy is: weight, size and bounciness. |
| `src/universes` | One file per universe: a law, its toys, its words and its predictions. |
| `src/view` | 3D models, room, light and sound, all made in code. |
| `src/ui` | The flow of a round, input and score. |
| `vendor/three` | [three.js](https://threejs.org) 0.180.0 (MIT), the only library, copied in so there is nothing to install. |
| `tests` | Checks of the laws, the predictions and the score. |

## Read next

- [Plan and milestones](docs/PLAN.md)
- [How to add a universe](docs/ADDING_A_UNIVERSE.md)
- [How to test it on people](docs/PLAYTEST.md)
