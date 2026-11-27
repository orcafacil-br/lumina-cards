// src/components/Header.js
export function renderHeader(container, { title, onThemeToggle }) {
  container.innerHTML = `
    <div class="row">
      <span class="material-symbols-outlined" style="color: var(--color-primary);">style</span>
      <h1 style="font-size: var(--text-lg);">${title}</h1>
    </div>
    <button class="btn btn--icon" id="theme-btn" aria-label="Alternar tema">
      <span class="material-symbols-outlined">dark_mode</span>
    </button>
  `;

  const themeBtn = container.querySelector('#theme-btn');
  themeBtn.addEventListener('click', () => {
    onThemeToggle();
    const icon = themeBtn.querySelector('.material-symbols-outlined');
    // Troca o ícone
    icon.textContent = document.documentElement.classList.contains('theme-dark') ? 'light_mode' : 'dark_mode';
  });
}