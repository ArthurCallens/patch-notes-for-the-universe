# Plan

## The bet

People enjoy discovering a law of nature when the world is small, funny and wrong. Predicting is the heart of it: you understand a universe when it stops surprising you.

## The biggest risk

Guessing a hidden rule can feel like homework. So the first milestone tests fun before anything else gets built.

## Milestones

### 1. One universe (done)

One room and one strange law. The first playtest showed that it was too heavy as a start.

### 2. Three universes, from easy to strange (now)

- [x] Pick up any toy, in 3D
- [x] Heavy and light swapped
- [x] Bouncing gives you extra
- [x] Shy matter, with closed eyes instead of a circle
- [ ] Playtest with at least five people ([how](PLAYTEST.md))

**Go on if** at least four of five people laugh, gasp or say "wait, what?" within 30 seconds of universe 1, and at least three start universe 2 without being asked.
**Otherwise** change the first 30 seconds and test again before adding content.

### 3. A daily game

- [ ] The empty patch: nothing changed, and most players will invent a law anyway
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
| 2 | "Alright", but the circle that stood for looking was hard to grasp, above all in the predictions. The law was too heavy to start with, and the visuals were too simple. | No more circle: the whole screen is what you see, and a button closes your eyes. Two laws you can see at once now come first. The room and toys are 3D. |

## Decisions

| Decision | Reason |
| --- | --- |
| Plain browser code, with three.js as the only library | Free to host, opens on a phone, nothing to install or build. |
| Laws are separate from motion | Any toy works under any law, and a new law is a small file. |
| Physics is flat, only the drawing is 3D | Easy to grab with one finger, and the same input always gives the same result. |
| The engine measures the answers | A puzzle can never disagree with its own physics. |
| Every prediction must differ from ordinary physics | Otherwise common sense would score. A test enforces it. (The empty patch will need an exception.) |
| Easy laws first | You should see that something is wrong before you have to think. |
