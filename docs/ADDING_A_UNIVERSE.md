# Adding a universe

## 1. Write the law

Create `src/laws/<name>.js` and list it in `src/laws/index.js`.

```js
export default {
  id: 'shy-matter',
  name: 'Shy matter',
  localTime: (body, world) => (body.seen ? 0 : 1),
};
```

`localTime` says how fast time runs for one body right now: 0 is frozen, 1 is normal, 0.5 is slow motion. It can use anything in `world`, such as the observer, the time or the other bodies.

This is the only thing a law can change today. A law that bends forces, such as Debt gravity, needs a second hook in `src/engine/world.js`. Add it together with the first law that uses it.

## 2. Write the universe

Copy `src/universes/001-shy-matter.js`, change the number, words and scenes, and list it in `src/universes/index.js`. The game plays the last one in the list.

The `opening` guides the first tap and the first drag. Choose the toy that shows your law best, and never say the law itself.

Each prediction names its bodies, what is released, where the eye looks and which bodies can be picked. Don't write the answer: the engine finds it.

## 3. Test it

Run `npm test`. It fails if a prediction has the same answer under ordinary physics.

Add a test with the answers you expect a careful player to give. If the engine disagrees with you, the scene is probably unfair.

## What makes a good law

- You can say it in one short sentence.
- Something looks wrong within five seconds, before any experiment.
- It creates a moment worth filming.
- It leads to a real question about nature.
