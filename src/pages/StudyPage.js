// src/pages/StudyPage.js
import { isDueToday, calculateNextReview } from '../services/srs.js';
import { addSwipeGesture } from '../utils/gestures.js';

export async function renderStudyPage(container, db, updateHeaderTitle) {
  updateHeaderTitle('Área de Estudos');
  
  let cards = await db.getAllCards();
  let dueCards = cards.filter(c => isDueToday(c));
  let displayCards = [...dueCards];
  let currentIndex = 0;
  let isFlipped = false;

  container.innerHTML = `
    <div class="stack-lg">
      <div class="segment" style="max-width: 320px; margin: 0 auto; width: 100%;">
        <button class="segment__btn" aria-pressed="true" id="tab-due">Revisões de Hoje</button>
        <button class="segment__btn" aria-pressed="false" id="tab-all">Todos os Cards</button>
      </div>

      <div class="row-between" style="padding: 0 var(--space-2);">
        <span class="progress-pill" id="card-counter">Restam ${displayCards.length}</span>
        <button class="btn btn--icon" id="shuffle-btn" aria-label="Embaralhar">
          <span class="material-symbols-outlined" style="font-size: 18px;">shuffle</span>
        </button>
      </div>

      <div id="study-area"></div>
    </div>
  `;

  const studyArea = container.querySelector('#study-area');
  const counter = container.querySelector('#card-counter');

  function renderCard() {
    if (displayCards.length === 0) {
      studyArea.innerHTML = `
        <div class="empty-state">
          <span class="material-symbols-outlined">task_alt</span>
          <h3>Tudo revisado por hoje!</h3>
          <p>Você concluiu todas as revisões pendentes.</p>
          <button class="btn btn--primary" id="btn-go-all">Estudar Todos os Cards</button>
        </div>
      `;
      counter.textContent = '0 cards';
      document.querySelector('#btn-go-all')?.addEventListener('click', () => {
        document.querySelector('#tab-all').click();
      });
      return;
    }

    const card = displayCards[currentIndex];
    isFlipped = false;

    studyArea.innerHTML = `
      <div class="flashcard-stage" style="margin-bottom: var(--space-4);">
        <div class="flashcard" id="card-element" tabindex="0" role="button" aria-label="Virar flashcard">
          <div class="flashcard__face flashcard__face--front">
            <header class="flashcard__header">
              <div class="row">
                <span class="badge badge--${card.difficulty}">${card.difficulty}</span>
                <span class="flashcard__meta">${card.category} · ${card.subcategory}</span>
              </div>
              <span class="flashcard__meta">Frente</span>
            </header>
            <div class="flashcard__body"><h2 class="flashcard__question">${card.question}</h2></div>
            <footer class="flashcard__footer">
              <span class="flashcard__meta">Toque para revelar (ou deslize)</span>
              <span class="material-symbols-outlined" style="color: var(--color-primary);">360</span>
            </footer>
          </div>
          <div class="flashcard__face flashcard__face--back">
            <header class="flashcard__header">
              <div class="row">
                <span class="badge badge--${card.difficulty}">${card.difficulty}</span>
                <span class="flashcard__meta">${card.category} · ${card.subcategory}</span>
              </div>
              <span class="flashcard__meta">Resposta</span>
            </header>
            <div class="flashcard__body"><p class="flashcard__answer">${card.answer}</p></div>
            <footer class="flashcard__footer">
              <span class="flashcard__meta">Avalie abaixo</span>
              <span class="material-symbols-outlined" style="color: var(--color-primary);">psychology</span>
            </footer>
          </div>
        </div>
      </div>

      <div id="srs-area" style="opacity: 0; pointer-events: none; transition: opacity 0.2s;">
        <div class="srs-grid">
          <button class="srs-btn srs-btn--hard" data-diff="hard"><span class="srs-btn__label">Difícil</span><span class="srs-btn__hint">1d</span></button>
          <button class="srs-btn srs-btn--medium" data-diff="medium"><span class="srs-btn__label">Médio</span><span class="srs-btn__hint">3d</span></button>
          <button class="srs-btn srs-btn--easy" data-diff="easy"><span class="srs-btn__label">Fácil</span><span class="srs-btn__hint">7d</span></button>
        </div>
      </div>
    `;

    const flashcard = document.getElementById('card-element');
    const srsArea = document.getElementById('srs-area');

    const flipCard = () => {
      if (isFlipped) return;
      flashcard.classList.add('is-flipped');
      isFlipped = true;
      srsArea.style.opacity = '1';
      srsArea.style.pointerEvents = 'auto';
    };

    flashcard.addEventListener('click', flipCard);
    flashcard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipCard(); }
    });

    // --- ADICIONANDO SWIPE ---
    // Deslizar para a esquerda: avalia como "Difícil"
    // Deslizar para a direita: avalia como "Fácil"
    addSwipeGesture(flashcard, 
      async () => {
        // Swipe Left (Difícil)
        if (!isFlipped) flipCard();
        setTimeout(async () => {
          await db.logReview(card.id, 'hard');
          const updated = calculateNextReview(card, 'hard');
          await db.saveCard(updated);
          displayCards.splice(currentIndex, 1);
          if (currentIndex >= displayCards.length) currentIndex = 0;
          counter.textContent = `Restam ${displayCards.length}`;
          renderCard();
        }, 200);
      },
      async () => {
        // Swipe Right (Fácil)
        if (!isFlipped) flipCard();
        setTimeout(async () => {
          await db.logReview(card.id, 'easy');
          const updated = calculateNextReview(card, 'easy');
          await db.saveCard(updated);
          displayCards.splice(currentIndex, 1);
          if (currentIndex >= displayCards.length) currentIndex = 0;
          counter.textContent = `Restam ${displayCards.length}`;
          renderCard();
        }, 200);
      }
    );

    // Botões SRS
    srsArea.querySelectorAll('.srs-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const diff = e.currentTarget.dataset.diff;
        await db.logReview(card.id, diff);
        const updatedCard = calculateNextReview(card, diff);
        await db.saveCard(updatedCard);
        displayCards.splice(currentIndex, 1);
        if (currentIndex >= displayCards.length) currentIndex = 0;
        counter.textContent = `Restam ${displayCards.length}`;
        renderCard();
      });
    });
  }

  const tabDue = container.querySelector('#tab-due');
  const tabAll = container.querySelector('#tab-all');

  tabDue.addEventListener('click', () => {
    tabDue.setAttribute('aria-pressed', 'true');
    tabAll.setAttribute('aria-pressed', 'false');
    displayCards = cards.filter(c => isDueToday(c));
    currentIndex = 0;
    counter.textContent = `Restam ${displayCards.length}`;
    renderCard();
  });

  tabAll.addEventListener('click', () => {
    tabAll.setAttribute('aria-pressed', 'true');
    tabDue.setAttribute('aria-pressed', 'false');
    displayCards = [...cards];
    currentIndex = 0;
    counter.textContent = `Restam ${displayCards.length}`;
    renderCard();
  });

  container.querySelector('#shuffle-btn').addEventListener('click', () => {
    displayCards.sort(() => Math.random() - 0.5);
    currentIndex = 0;
    renderCard();
  });

  renderCard();
}