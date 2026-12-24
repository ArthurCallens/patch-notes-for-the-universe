export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Spoiler-free text to paste in a chat. */
export function shareText({ number, drops, results }) {
  return [
    `Patch Notes for the Universe #${number}`,
    `${results.map((ok) => (ok ? '🟩' : '🟥')).join('')} after ${plural(drops, 'experiment')}`,
  ].join('\n');
}
