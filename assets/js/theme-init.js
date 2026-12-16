// Runs in <head> before the page paints, so there is no flash of the wrong
// theme or text direction. Keep it a classic script (not a module) and tiny.
(function () {
  var root = document.documentElement;
  var theme = null;
  var lang = null;
  try {
    theme = localStorage.getItem('dera-theme');
    lang = localStorage.getItem('dera-lang');
  } catch (error) {
    // Storage can be blocked (private mode, strict settings). Use the defaults.
  }
  var param = /[?&]lang=([a-z]{2})/i.exec(location.search);
  if (param) lang = param[1].toLowerCase();
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.setAttribute('data-theme', theme);
  if (lang === 'ur' && root.hasAttribute('data-i18n-page')) {
    // The page is written in English. Hide it for a moment while the script
    // swaps the text to Urdu, with a timeout in case the script fails to load.
    root.setAttribute('lang', 'ur');
    root.setAttribute('dir', 'rtl');
    root.classList.add('lang-pending');
    setTimeout(function () { root.classList.remove('lang-pending'); }, 1500);
  }
  root.classList.add('js');
})();
