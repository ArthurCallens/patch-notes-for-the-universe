# Working in this repository

- Read `docs/PLAN.md` for scope. Build only what the current milestone needs.
- No build step: plain ES modules that open in a browser. three.js in `vendor/` is the only library, and only `src/view` imports it.
- `src/engine` never imports from `laws`, `universes`, `view` or `ui`. Laws never draw or play sounds.
- Prediction answers are computed by the engine. Never write them into a universe file.
- Text on screen is for people with no physics background: short, plain, a little funny.
- Run `npm test` before every commit. Check any visual change at 390 px wide.
