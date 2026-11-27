// src/components/BottomNav.js
export function renderBottomNav(container, { currentPath, onNavigate }) {
  const navItems = [
    { path: 'study', icon: 'school', label: 'Estudar' },
    { path: 'create', icon: 'add_circle', label: 'Criar' },
    { path: 'library', icon: 'folder_open', label: 'Biblioteca' },
    { path: 'settings', icon: 'settings', label: 'Ajustes' }
  ];

  container.innerHTML = navItems.map(item => `
    <button class="btn--icon" style="flex-direction: column; gap: 4px; background: transparent; border: none; min-height: 56px; width: 100%; color: ${currentPath === item.path ? 'var(--color-primary)' : 'var(--color-text-muted)'}" data-path="${item.path}">
      <span class="material-symbols-outlined" ${currentPath === item.path ? 'style="font-variation-settings: \'FILL\' 1;"' : ''}>${item.icon}</span>
      <span style="font-size: 11px; font-weight: ${currentPath === item.path ? '600' : '400'}">${item.label}</span>
    </button>
  `).join('');

  container.querySelectorAll('button[data-path]').forEach(btn => {
    btn.addEventListener('click', () => onNavigate(btn.dataset.path));
  });
}