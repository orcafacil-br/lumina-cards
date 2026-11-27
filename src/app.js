// src/app.js
import { DB } from './services/db.js';
import { initTheme, toggleTheme } from './services/theme.js';
import { initPWA } from './services/pwa.js';
import { renderHeader } from './components/Header.js';
import { renderBottomNav } from './components/BottomNav.js';
import { renderStudyPage } from './pages/StudyPage.js';
import { renderCreatePage } from './pages/CreatePage.js';
import { renderLibraryPage } from './pages/LibraryPage.js';
import { renderSettingsPage } from './pages/SettingsPage.js';

const db = new DB();
const headerEl = document.getElementById('app-header');
const mainEl = document.getElementById('main');
const navEl = document.getElementById('app-bottom-nav');

let currentRoute = 'study';

function updateHeaderTitle(title) {
  window._currentTitle = title; 
  renderHeader(headerEl, { 
    title, 
    onThemeToggle: () => {
      toggleTheme(db);
      renderHeader(headerEl, { title: window._currentTitle, onThemeToggle: () => { toggleTheme(db); } });
    } 
  });
}

async function navigate(route) {
  currentRoute = route;
  mainEl.innerHTML = ''; 
  
  renderBottomNav(navEl, { currentPath: route, onNavigate: navigate });

  // Roteamento atualizado
  switch (route) {
    case 'study':
      await renderStudyPage(mainEl, db, updateHeaderTitle);
      break;
    case 'create':
      await renderCreatePage(mainEl, db, updateHeaderTitle);
      break;
    case 'library':
      await renderLibraryPage(mainEl, db, updateHeaderTitle);
      break;
    case 'settings':
      await renderSettingsPage(mainEl, db, updateHeaderTitle);
      break;
  }
}

async function boot() {
  try {
    await db.init();
    await initTheme(db);
    initPWA();
    await navigate('study');
  } catch (error) {
    console.error('Erro no boot:', error);
  }
}

boot();