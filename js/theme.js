(() => {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  try {
    preference = localStorage.getItem('theme');
  } catch {
    // ストレージを使えない場合もページ内では切り替え可能。
  }

  function applyTheme() {
    const dark = preference ? preference === 'dark' : system.matches;
    root.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('.theme-toggle')?.setAttribute('aria-pressed', dark);
  }

  // 初回描画の前に配色を決定する。
  applyTheme();
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme();
    system.addEventListener('change', applyTheme);
    document.querySelector('.theme-toggle').addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      try {
        localStorage.setItem('theme', preference);
      } catch {
        // 保存できない場合は現在の表示を維持する。
      }
    });
  });
})();
