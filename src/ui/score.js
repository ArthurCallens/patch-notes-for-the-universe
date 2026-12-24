export function formatTime(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const sameChoices = (a, b) => a.length === b.length && a.every((id) => b.includes(id));

/** Spoiler-free text to paste in a chat. */
export function shareText({ number, used, total, results, seconds }) {
  return [
    `Patch Notes for the Universe #${number}`,
    `Experiments ${'🟨'.repeat(used)}${'⬜'.repeat(total - used)}`,
    `Predictions ${results.map((ok) => (ok ? '🟩' : '🟥')).join('')}`,
    `Time ${formatTime(seconds)}`,
  ].join('\n');
}
