// src/services/theme.js
export function initTheme(db) {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  // Tenta pegar do banco, se não, usa preferência do sistema
  db.getSetting('theme').then(savedTheme => {
    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    applyTheme(theme);
  });
}

export function toggleTheme(db) {
  const isDark = document.documentElement.classList.contains('theme-dark');
  const newTheme = isDark ? 'light' : 'dark';
  applyTheme(newTheme);
  db.saveSetting('theme', newTheme);
}

function applyTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('theme-dark');
    root.classList.remove('theme-light');
    // Atualiza meta theme-color para iOS
    document.querySelector('meta[name="theme-color"]').setAttribute('content', '#11131B');
  } else {
    root.classList.add('theme-light');
    root.classList.remove('theme-dark');
    document.querySelector('meta[name="theme-color"]').setAttribute('content', '#FAFAFA');
  }
}