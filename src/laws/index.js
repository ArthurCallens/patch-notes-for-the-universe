import ordinary from './ordinary.js';
import shyMatter from './shy-matter.js';

export const LAWS = Object.fromEntries([ordinary, shyMatter].map((law) => [law.id, law]));
