# Adding a universe

## 1. Write the law

Create `src/laws/<name>.js` and list it in `src/laws/index.js`.

```js
import ordinary from './ordinary.js';

export default { ...ordinary, id: 'swapped-weight', weight: (body) => 1 - body.weight };
```

A law starts from the ordinary one and changes one answer:

| Question | Ordinary answer |
| --- | --- |
| `weight(body)` | How heavy it acts, from 0 (feather) to 1 (anvil). Sets air drag, crashes, sound and dust. |
| `bounce(body, speed)` | The speed it comes back up with after hitting the floor. |
| `time(body, world)` | How fast time runs for it: 0 is frozen, 1 is normal. |

If your law needs another question, add it to `ordinary.js` and use it in `src/engine/world.js`.

## 2. Write the universe

Copy a file in `src/universes`, change it, and list it in `index.js`, in order of difficulty.

- `look` picks the colours from `src/view/looks.js`.
- `opening` points at one toy at a time. Choose the toys that show the law best, and never say the law itself.
- Each prediction has bodies, a `measure` from `src/engine/scene.js`, and either `choices` (tap a toy) or `marks` (tap a height). Don't write the answer: the engine finds it.

## 3. Test it

Run `npm test`. It fails if a prediction has the same answer under ordinary physics.

Add a test with the answers you expect a careful player to give. If the engine disagrees with you, the scene is probably unfair.

## What makes a good law

- You can say it in one short sentence.
- The first dropped toy already looks wrong.
- It creates a moment worth filming.
- It leads to a real question about nature.
