// src/pages/LibraryPage.js
export async function renderLibraryPage(container, db, updateHeaderTitle) {
  updateHeaderTitle('Biblioteca');

  // 1. Carrega todos os cards
  const allCards = await db.getAllCards();
  
  // 2. Renderiza a estrutura e filtros
  container.innerHTML = `
    <div class="stack-lg">
      <div class="row-between">
        <h2 style="font-size: var(--text-lg);">Todos os Cards (${allCards.length})</h2>
      </div>

      <div class="grid-2">
        <label class="field">
          <span class="field__label">Dificuldade</span>
          <select id="filter-diff" class="select">
            <option value="all">Todas</option>
            <option value="easy">Fácil</option>
            <option value="medium">Médio</option>
            <option value="hard">Difícil</option>
          </select>
        </label>
        <label class="field">
          <span class="field__label">Categoria</span>
          <select id="filter-cat" class="select">
            <option value="all">Todas</option>
            ${[...new Set(allCards.map(c => c.category))].map(cat => `<option value="${cat}">${cat}</option>`).join('')}
          </select>
        </label>
      </div>

      <div id="cards-list" class="stack">
        <!-- Lista renderizada via JS -->
      </div>
    </div>
  `;

  const listEl = container.querySelector('#cards-list');
  const filterDiff = container.querySelector('#filter-diff');
  const filterCat = container.querySelector('#filter-cat');

  // 3. Lógica para renderizar a lista
  function renderList() {
    const diffValue = filterDiff.value;
    const catValue = filterCat.value;

    const filtered = allCards.filter(c => {
      const matchDiff = diffValue === 'all' || c.difficulty === diffValue;
      const matchCat = catValue === 'all' || c.category === catValue;
      return matchDiff && matchCat;
    });

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="empty-state"><p>Nenhum card encontrado com esses filtros.</p></div>`;
      return;
    }

    listEl.innerHTML = filtered.map(card => `
      <div class="card" style="display: flex; flex-direction: column; gap: var(--space-2);">
        <div class="row-between">
          <div class="row">
            <span class="badge badge--${card.difficulty}">${card.difficulty}</span>
            <span class="flashcard__meta">${card.category} · ${card.subcategory}</span>
          </div>
          <button class="btn btn--icon" aria-label="Excluir" data-delete="${card.id}" style="color: var(--color-error); min-width: 32px; height: 32px;">
            <span class="material-symbols-outlined" style="font-size: 18px;">delete</span>
          </button>
        </div>
        <strong style="font-size: var(--text-base); line-height: var(--leading-tight); margin-top: 4px;">${card.question}</strong>
        <p style="font-size: var(--text-sm); color: var(--color-text-muted);">${card.answer}</p>
      </div>
    `).join('');

    // Adiciona evento de deletar
    listEl.querySelectorAll('button[data-delete]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if(confirm('Tem certeza que deseja apagar este card?')) {
          await db.deleteCard(btn.dataset.delete);
          // Remove o card da tela recarregando a página (simples)
          renderLibraryPage(container, db, updateHeaderTitle);
        }
      });
    });
  }

  filterDiff.addEventListener('change', renderList);
  filterCat.addEventListener('change', renderList);

  // Inicializa a lista
  renderList();
}