// The answers you can tap during a prediction: a label under a toy, or a line at a height.
export function drawPicks(element, { scene, world, stage, picked, answer, onPick }) {
  const verdict = (id) => {
    if (answer === null) return id === picked ? 'on' : '';
    return id === answer ? 'right' : id === picked ? 'wrong' : '';
  };
  const options = scene.marks ?? scene.choices.map((id) => ({ id }));
  element.replaceChildren(...options.map(({ id, y, label }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.id = `pick-${id}`;
    button.disabled = answer !== null;
    button.setAttribute('aria-pressed', String(id === picked));
    if (scene.marks) {
      button.append(Object.assign(document.createElement('span'), { textContent: label }));
      button.style.top = `${stage.toScreen(0, y).y}px`;
    } else {
      const b = world.byId(id), low = b.y < 1;
      const at = stage.toScreen(b.x, low ? b.y + b.r + 0.75 : b.y - b.r - 0.12);
      button.textContent = answer === null ? 'This one' : id === answer ? 'Yes, this one' : id === picked ? 'Not this one' : '';
      button.hidden = !button.textContent;
      Object.assign(button.style, { left: `clamp(66px, ${at.x}px, calc(100% - 66px))`, top: `${at.y}px` });
    }
    button.className = `${scene.marks ? 'mark ' : ''}${verdict(id)}`.trim();
    button.addEventListener('click', () => onPick(id));
    return button;
  }));
}
