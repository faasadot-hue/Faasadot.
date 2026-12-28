(function () {
  'use strict';
  const frame = document.getElementById('demoFrame');
  if (!frame) return;
  const buttons = FD.all('[data-demo]');
  buttons.forEach(button => button.addEventListener('click', () => {
    frame.dataset.size = button.dataset.demo;
    buttons.forEach(other => {
      other.classList.toggle('is-on', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    });
  }));
})();
