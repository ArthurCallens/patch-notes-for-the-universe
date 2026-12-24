// What each toy is. How it looks lives in src/view/toy-models.js.
// r: size for bumping and grabbing. foot: height of its centre when it stands on the floor.
export const TOYS = {
  feather: { name: 'the feather', weight: 0, bounciness: 0, r: 0.3, foot: 0.12, rolls: false },
  beachball: { name: 'the beach ball', weight: 0.12, bounciness: 0.7, r: 0.42, foot: 0.42, rolls: true },
  duck: { name: 'the rubber duck', weight: 0.3, bounciness: 0.4, r: 0.32, foot: 0.29, rolls: false },
  teddy: { name: 'the teddy', weight: 0.45, bounciness: 0.15, r: 0.38, foot: 0.42, rolls: false },
  rubberball: { name: 'the rubber ball', weight: 0.7, bounciness: 0.75, r: 0.27, foot: 0.27, rolls: true },
  brick: { name: 'the brick', weight: 0.85, bounciness: 0.08, r: 0.3, foot: 0.17, rolls: false },
  bowling: { name: 'the bowling ball', weight: 0.95, bounciness: 0.15, r: 0.36, foot: 0.36, rolls: true },
  anvil: { name: 'the anvil', weight: 1, bounciness: 0.03, r: 0.42, foot: 0.3, rolls: false },
};
