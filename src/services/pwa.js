// src/services/pwa.js
export function initPWA() {
  // Registra o Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./service-worker.js')
        .then(reg => console.log('SW registrado', reg))
        .catch(err => console.warn('SW falhou', err));
    });
  }

  // Detecta iOS para instruções nativas
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  
  if (isIOS && !navigator.standalone) {
    console.log('Dispositivo iOS detectado. Instruções de PWA via Safari disponíveis.');
    // Aqui você pode exibir um banner depois
  }

  // Banner offline
  const offlineBanner = document.getElementById('offline-banner');
  window.addEventListener('online', () => { if (offlineBanner) offlineBanner.hidden = true; });
  window.addEventListener('offline', () => { if (offlineBanner) offlineBanner.hidden = false; });
}