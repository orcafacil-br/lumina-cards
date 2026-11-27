// src/pages/CreatePage.js
export async function renderCreatePage(container, db, updateHeaderTitle) {
  updateHeaderTitle('Criar Flashcard');

  container.innerHTML = `
    <form id="create-form" class="stack-lg">
      <div class="grid-2">
        <label class="field">
          <span class="field__label">Categoria</span>
          <input type="text" id="input-category" class="input" placeholder="Ex: Medicina" required>
        </label>
        <label class="field">
          <span class="field__label">Subcategoria</span>
          <input type="text" id="input-subcategory" class="input" placeholder="Ex: Cardiologia" required>
        </label>
      </div>

      <label class="field">
        <span class="field__label">Pergunta (Frente)</span>
        <textarea id="input-question" class="textarea" placeholder="Digite a pergunta do card..." required></textarea>
      </label>

      <label class="field">
        <span class="field__label">Resposta (Verso)</span>
        <textarea id="input-answer" class="textarea" placeholder="Digite a resposta do card..." required></textarea>
      </label>

      <div class="field">
        <span class="field__label">Nível de Dificuldade Inicial</span>
        <div class="segment" role="group" aria-label="Dificuldade">
          <button type="button" class="segment__btn" data-diff="easy" aria-pressed="false">Fácil</button>
          <button type="button" class="segment__btn" data-diff="medium" aria-pressed="true">Médio</button>
          <button type="button" class="segment__btn" data-diff="hard" aria-pressed="false">Difícil</button>
        </div>
      </div>

      <button type="submit" class="btn btn--primary btn--block" style="margin-top: var(--space-4);">
        <span class="material-symbols-outlined">save</span> Salvar Flashcard
      </button>
    </form>
  `;

  const form = container.querySelector('#create-form');
  const diffBtns = container.querySelectorAll('.segment__btn');
  let selectedDifficulty = 'medium'; // Padrão

  // Lógica do seletor segmentado
  diffBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      diffBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      btn.setAttribute('aria-pressed', 'true');
      selectedDifficulty = btn.dataset.diff;
    });
  });

  // Submissão do formulário
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const today = new Date().toISOString().split('T')[0];
    const newCard = {
      id: crypto.randomUUID(),
      category: container.querySelector('#input-category').value.trim(),
      subcategory: container.querySelector('#input-subcategory').value.trim(),
      question: container.querySelector('#input-question').value.trim(),
      answer: container.querySelector('#input-answer').value.trim(),
      difficulty: selectedDifficulty,
      srs: { nextReview: today, interval: 0, easiness: 2.5, repetitions: 0 }
    };

    try {
      await db.saveCard(newCard);
      
      // Feedback visual e reset
      alert('Flashcard criado com sucesso!');
      form.reset();
      diffBtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      container.querySelector('[data-diff="medium"]').setAttribute('aria-pressed', 'true');
      selectedDifficulty = 'medium';

    } catch (err) {
      console.error(err);
      alert('Erro ao salvar o card.');
    }
  });
}