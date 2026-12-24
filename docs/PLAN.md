# Plan

## The bet

People enjoy discovering a law of nature when the world is small, funny and wrong. Predicting is the heart of it: you understand a universe when it stops surprising you.

## The biggest risk

Guessing a hidden rule can feel like homework. So the first milestone tests fun before anything else gets built.

## Milestones

### 1. One universe (now)

- [x] A toy room with five experiments
- [x] Shy matter: things only move while you aren't looking
- [x] Three predictions, answered by the engine
- [x] Patch note and a score to share
- [ ] Playtest with at least five people ([how](PLAYTEST.md))

**Go on if** at least four of five people laugh, gasp or say "wait, what?" within 30 seconds, and at least three ask for another universe.
**Otherwise** change the first 30 seconds and test again before adding content.

### 2. Three universes

- [ ] A second law that changes something other than time, such as Debt gravity (everything you lift must fall twice)
- [ ] The empty patch: nothing changed, and most players will invent a law anyway
- [ ] A way to pick a universe

### 3. A daily game

- [ ] One new universe a day, the same for everyone
- [ ] A public address
- [ ] Streaks

### Later, if people keep coming back

- A small AI civilisation that watches the same universe and gets it wrong
- A story version for Steam

## What playtests taught us

| Test | What happened | What changed |
| --- | --- | --- |
| 1 | The player opened the game and did not know what to do. | The opening now states the goal and shows one step at a time: tap the vase, then look away. |

## Decisions

| Decision | Reason |
| --- | --- |
| Plain browser code, no libraries | Free to host, opens instantly on a phone, nothing to maintain. |
| Laws are separate from motion | Any toy works under any law, and a new law is a small file. |
| The engine computes the answers | A puzzle can never disagree with its own physics. |
| Every prediction must differ from ordinary physics | Otherwise common sense would score. A test enforces it. (The empty patch will need an exception.) |
| Toys outside the circle stay visible, but dim | You notice movement in the corner of your eye, and that starts the mystery. |
