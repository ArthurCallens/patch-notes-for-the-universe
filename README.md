# Patch notes for the universe

Reality got a secret update last night. You have a toy room and five experiments to work out what changed. Then you predict what happens next.

**Status:** first prototype, with one universe. It exists to answer one question: is a broken universe fun within 30 seconds, for someone with no physics background?

## Play it locally

You need Node 20 or newer. There is nothing to install.

```
npm start      # then open http://localhost:5173
npm test
```

## How a round works

1. **Start.** The game shows you one toy to tap, then asks you to look away from it.
2. **Experiment.** Drag the circle of light to look around. Tap a toy to push, cut or release it. You have five toys, each usable once.
3. **Predict.** Say what will happen in three new scenes. The engine then plays them for real.
4. **Read the patch note.** Learn the law, and copy a score with no spoilers.

## How the code is organised

| Folder | What it holds |
| --- | --- |
| `src/engine` | Ordinary motion, the observer and the clock. Knows nothing about any particular law. |
| `src/laws` | One small file per law. |
| `src/rooms` | Toys and furniture. A room gives no hint about the law. |
| `src/universes` | One file per day: a law, its words and its predictions. |
| `src/view` | Drawing and sound, all made in code. |
| `src/ui` | The flow of a round, input and score. |
| `tests` | Checks of the laws, the predictions and the score. |

## Read next

- [Plan and milestones](docs/PLAN.md)
- [How to add a universe](docs/ADDING_A_UNIVERSE.md)
- [How to test it on people](docs/PLAYTEST.md)
