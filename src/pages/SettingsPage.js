// src/pages/SettingsPage.js
import { toggleTheme } from '../services/theme.js';
import { getExamplePayload, SCHEMA_VERSION, escapeHTML } from '../features/import-export/schema.js';
import { readAndParseFile, prepareImport } from '../features/import-export/parser.js';

export async function renderSettingsPage(container, db, updateHeaderTitle) {
  updateHeaderTitle('Ajustes');

  // 1. Gera o JSON de exemplo formatado
  const exampleJSON = JSON.stringify(getExamplePayload(), null, 2);

  container.innerHTML = `
    <div class="stack-lg">
      
      <!-- TEMA -->
      <div class="card row-between">
        <div>
          <strong>Modo Escuro</strong>
          <p style="font-size: var(--text-sm); color: var(--color-text-muted);">Alternar entre claro e escuro.</p>
        </div>
        <button class="btn btn--soft" id="btn-theme">Alternar Tema</button>
      </div>

      <!-- SUBSEÇÃO: BACKUP E IMPORTAÇÃO -->
      <h3 style="margin-top: var(--space-4);">Backup e Importação</h3>
      
      <div class="grid-2" style="align-items: start;">
        <!-- CARD 1: IMPORTAR -->
        <div class="card" style="display: flex; flex-direction: column; gap: var(--space-3); height: 100%;">
          <div>
            <strong style="display: flex; align-items: center; gap: var(--space-2);">
              <span class="material-symbols-outlined">upload_file</span> Importar Flashcards
            </strong>
            <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: var(--space-1);">
              Faça upload do seu arquivo JSON para adicionar cards ao sistema.
            </p>
          </div>
          
          <div id="drop-zone" style="border: 2px dashed var(--color-border-strong); border-radius: var(--radius-md); padding: var(--space-6) var(--space-4); text-align: center; cursor: pointer; transition: all var(--duration-fast);">
            <span class="material-symbols-outlined" style="font-size: 32px; color: var(--color-text-muted);">file_upload</span>
            <p style="margin-top: var(--space-2); font-size: var(--text-sm);">Arraste o arquivo aqui<br>ou clique para selecionar</p>
            <input type="file" id="file-input" accept=".json" class="sr-only">
          </div>
          <div id="import-status" aria-live="polite" style="font-size: var(--text-sm);"></div>
        </div>

        <!-- CARD 2: EXPORTAR -->
        <div class="card" style="display: flex; flex-direction: column; gap: var(--space-3); height: 100%;">
          <div>
            <strong style="display: flex; align-items: center; gap: var(--space-2);">
              <span class="material-symbols-outlined">download</span> Exportar Flashcards
            </strong>
            <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: var(--space-1);">
              Baixe todos os seus cards atuais (incluindo datas de revisão) em um arquivo JSON.
            </p>
          </div>
          <button class="btn btn--primary" id="btn-export" style="margin-top: auto;">Exportar meus dados (.json)</button>
        </div>

        <!-- CARD 3: MODELO -->
        <div class="card" style="grid-column: span 2;">
          <details>
            <summary style="cursor: pointer; font-weight: var(--weight-semibold); display: flex; align-items: center; gap: var(--space-2);">
              <span class="material-symbols-outlined">data_object</span> Ver Modelo JSON
            </summary>
            <div style="margin-top: var(--space-3);">
              <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-bottom: var(--space-2);">
                Use este formato (Schema v${SCHEMA_VERSION}) para importar flashcards.
              </p>
              <pre style="background: var(--color-surface-alt); padding: var(--space-3); border-radius: var(--radius-md); overflow-x: auto; font-family: var(--font-mono); font-size: var(--text-xs);"><code>${exampleJSON}</code></pre>
              <div class="row" style="margin-top: var(--space-3);">
                <button class="btn btn--soft" id="btn-copy-model">Copiar Modelo</button>
                <button class="btn btn--soft" id="btn-download-model">Baixar Modelo (.json)</button>
              </div>
            </div>
          </details>
        </div>
      </div>

      <!-- SOBRE E ZONA DE PERIGO -->
      <div class="card">
        <strong>Lumina Cards PWA</strong>
        <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: var(--space-1);">
          Versão 1.0.0 · Um aplicativo híbrido de estudos com repetição espaçada.<br>
          Funciona 100% offline.
        </p>
      </div>

      <div class="card" style="border-color: var(--color-error);">
        <strong style="color: var(--color-error);">Zona de Perigo</strong>
        <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: var(--space-1); margin-bottom: var(--space-3);">
          Apagar todos os seus flashcards permanentemente.
        </p>
        <button class="btn btn--ghost" id="btn-reset" style="border-color: var(--color-error); color: var(--color-error);">Apagar todos os dados</button>
      </div>
    </div>
  `;

  // --- Lógica do Tema e Reset ---
  container.querySelector('#btn-theme').addEventListener('click', () => toggleTheme(db));

  container.querySelector('#btn-reset').addEventListener('click', async () => {
    if (confirm('Isso apagará TODOS os seus cards e histórico. Tem certeza?')) {
      if (db.db) {
        await db._transaction('cards', 'readwrite', (store) => store.clear());
        await db._transaction('reviews', 'readwrite', (store) => store.clear());
      } else {
        localStorage.clear();
      }
      alert('Dados apagados com sucesso.');
      window.location.reload();
    }
  });

  // --- Lógica do Modelo ---
  container.querySelector('#btn-copy-model').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(exampleJSON);
      alert('Modelo copiado para a área de transferência!');
    } catch (err) {
      alert('Falha ao copiar. Selecione o texto manualmente.');
    }
  });

  container.querySelector('#btn-download-model').addEventListener('click', () => {
    const blob = new Blob([exampleJSON], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lumina-modelo-flashcards.json';
    a.click();
    URL.revokeObjectURL(url);
  });

  // --- Lógica de Exportação ---
  container.querySelector('#btn-export').addEventListener('click', async () => {
    const allCards = await db.getAllCards();
    if (allCards.length === 0) {
      alert('Você não tem cards para exportar.');
      return;
    }
    
    const payload = {
      version: SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      cards: allCards
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumina-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // --- Lógica de Importação (Drag & Drop) ---
  const dropZone = container.querySelector('#drop-zone');
  const fileInput = container.querySelector('#file-input');
  const statusEl = container.querySelector('#import-status');

  dropZone.addEventListener('click', () => fileInput.click());

  // Prevenção de comportamento padrão
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, false);
  });

  // Efeitos visuais
  dropZone.addEventListener('dragenter', () => dropZone.style.background = 'var(--color-surface-hover)');
  dropZone.addEventListener('dragleave', () => dropZone.style.background = 'transparent');
  dropZone.addEventListener('dragover', () => dropZone.style.background = 'var(--color-surface-hover)');

  // Recebe o arquivo
  dropZone.addEventListener('drop', (e) => {
    dropZone.style.background = 'transparent';
    const file = e.dataTransfer.files[0];
    handleFile(file);
  });

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    handleFile(file);
  });

  async function handleFile(file) {
    if (!file) return;
    
    // Validação de extensão
    if (!file.name.endsWith('.json')) {
      statusEl.innerHTML = `<span style="color: var(--color-error);">Erro: O arquivo deve ser .json</span>`;
      return;
    }

    // Feedback de Loading (incluindo spinner)
    statusEl.innerHTML = `
      <span style="color: var(--color-text-muted); display: flex; align-items: center; gap: 8px;">
        <span class="material-symbols-outlined" style="animation: spin 1s linear infinite;">autorenew</span>
        Processando arquivo...
      </span>
      <style>
        @keyframes spin { 100% { transform: rotate(360deg); } }
      </style>
    `;
    
    // O parser.js decide se usa o Worker (arquivos > 1MB) ou processa direto
    const result = await readAndParseFile(file);
    
    if (!result.success) {
      const errorMsg = result.error || (result.errors ? result.errors.join('<br>') : 'Erro desconhecido.');
      statusEl.innerHTML = `<span style="color: var(--color-error);">${errorMsg}</span>`;
      return;
    }

    const { newCards, duplicateCards } = await prepareImport(result.payload.cards, db);
    
    if (duplicateCards.length > 0) {
      const confirmMsg = `Encontramos ${duplicateCards.length} cards duplicados. Deseja substituí-los? (Se cancelar, eles serão ignorados).`;
      if (confirm(confirmMsg)) {
        for (const card of duplicateCards) {
          await db.saveCard(card);
        }
      }
    }

    // Salva os cards novos (com textos sanitizados)
    for (const card of newCards) {
      // Sanitiza os textos para garantir que não quebrem o DOM no futuro
      const safeCard = {
        ...card,
        question: escapeHTML(card.question),
        answer: escapeHTML(card.answer)
      };
      await db.saveCard(safeCard);
    }
    
    statusEl.innerHTML = `
      <span style="color: var(--color-success); font-weight: 600;">
        ✅ Importação concluída!<br>
        ${newCards.length} cards importados.<br>
        ${duplicateCards.length} duplicados ignorados/substituídos.
      </span>
    `;
    
    // Reseta o input para permitir importar o mesmo arquivo novamente
    fileInput.value = '';
  }
}