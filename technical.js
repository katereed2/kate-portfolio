for (const widget of document.querySelectorAll('[data-switch]')) {
  const controls = widget.querySelector('.switch');
  const buttons = [...controls.querySelectorAll('button')];
  const panels = buttons.map(button => document.getElementById(button.dataset.view));

  controls.hidden = false;
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const [index, control] of buttons.entries()) {
        const selected = control === button;
        control.setAttribute('aria-pressed', String(selected));
        panels[index].hidden = !selected;
      }
    });
  }
}
