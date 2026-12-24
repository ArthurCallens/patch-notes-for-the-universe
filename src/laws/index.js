import extraBounce from './extra-bounce.js';
import ordinary from './ordinary.js';
import shyMatter from './shy-matter.js';
import swappedWeight from './swapped-weight.js';

export const LAWS = Object.fromEntries([ordinary, swappedWeight, extraBounce, shyMatter].map((law) => [law.id, law]));
