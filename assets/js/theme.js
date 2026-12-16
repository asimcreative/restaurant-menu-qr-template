// Light / dark switch shared by the pages. theme-init.js applies the saved
// theme before the first paint; this module wires up the button.

const KEY = 'dera-theme';
const defaultLabel = (dark) => (dark ? 'Switch to light theme' : 'Switch to dark theme');

export function initThemeToggle(button, label = defaultLabel) {
  const root = document.documentElement;
  const update = () => {
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-label', label(dark));
    button.querySelector('.icon-moon')?.toggleAttribute('hidden', dark);
    button.querySelector('.icon-sun')?.toggleAttribute('hidden', !dark);
  };
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage blocked: the theme still changes for this visit.
    }
    update();
  });
  update();
  return update;
}
