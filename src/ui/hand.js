// The pointing hand of the guided opening: it lifts a toy, then lets go.
export function createHand(element, stage) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let clock = 0;
  return {
    draw(body, dt) {
      element.toggleAttribute('hidden', !body);
      if (!body) { clock = 0; return; }
      clock = (clock + dt) % 2.6;
      const t = still.matches ? 0.5 : clock / 2.6;
      const rise = Math.min(1, Math.max(0, (t - 0.18) / 0.5)), ease = rise * rise * (3 - 2 * rise);
      const { x, y } = stage.toScreen(body.x, body.y + ease * 2);
      element.style.transform = `translate(${x}px, ${y}px) rotate(-14deg) scale(${t < 0.12 || t > 0.78 ? 1.12 : 1})`;
      element.style.opacity = t > 0.85 ? (1 - t) / 0.15 : 1;
    },
  };
}
