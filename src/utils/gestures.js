// src/utils/gestures.js
/**
 * Adiciona detecção de swipe horizontal (esquerda/direita) a um elemento.
 * @param {HTMLElement} element - O elemento alvo.
 * @param {Function} onSwipeLeft - Callback quando deslizar para esquerda.
 * @param {Function} onSwipeRight - Callback quando deslizar para direita.
 */
export function addSwipeGesture(element, onSwipeLeft, onSwipeRight) {
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;

  const minSwipeDistance = 50; // px
  const maxVerticalDeviation = 50; // px para garantir que é um swipe horizontal

  element.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  element.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;

    // Verifica se o movimento foi predominantemente horizontal
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > maxVerticalDeviation) {
      if (deltaX > minSwipeDistance) {
        if (onSwipeRight) onSwipeRight();
      } else if (deltaX < -minSwipeDistance) {
        if (onSwipeLeft) onSwipeLeft();
      }
    }
  }
}