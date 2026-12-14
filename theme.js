(() => {
  const root = document.documentElement;
  try {
    if (localStorage.getItem('quiz-theme') === 'dark') root.dataset.theme = 'dark';
  } catch {
    // The switch still works when the browser has disabled storage.
  }

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-toggle');
    function updateButton() {
      const dark = root.dataset.theme === 'dark';
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    }
    updateButton();
    button.addEventListener('click', () => {
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      updateButton();
      try {
        localStorage.setItem('quiz-theme', root.dataset.theme);
      } catch {
        // Keep the selected theme for this page.
      }
    });
  });
})();
