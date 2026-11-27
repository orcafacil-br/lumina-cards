// src/features/import-export/schema.js

export const SCHEMA_VERSION = "1.0";

/**
 * Sanitiza strings para evitar XSS.
 */
export function escapeHTML(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

/**
 * Valida um único objeto de flashcard.
 * Retorna { valid: boolean, errors: string[] }
 */
export function validateCard(card, index) {
  const errors = [];
  const prefix = `Card #${index + 1}:`;

  if (!card || typeof card !== 'object') {
    return { valid: false, errors: [`${prefix} Não é um objeto válido.`] };
  }

  if (!card.id || typeof card.id !== 'string') errors.push(`${prefix} Falta o campo "id" ou não é string.`);
  if (!card.category || typeof card.category !== 'string') errors.push(`${prefix} Falta a "category".`);
  if (!card.subcategory || typeof card.subcategory !== 'string') errors.push(`${prefix} Falta a "subcategory".`);
  if (!card.question || typeof card.question !== 'string') errors.push(`${prefix} Falta a "question".`);
  if (!card.answer || typeof card.answer !== 'string') errors.push(`${prefix} Falta a "answer".`);
  
  const validDiffs = ['easy', 'medium', 'hard'];
  if (!validDiffs.includes(card.difficulty)) {
    errors.push(`${prefix} Dificuldade inválida. Use: easy, medium ou hard.`);
  }

  if (!card.srs || typeof card.srs !== 'object') {
    errors.push(`${prefix} Falta o objeto "srs".`);
  } else {
    if (typeof card.srs.easiness !== 'number') errors.push(`${prefix} "srs.easiness" deve ser número.`);
    if (typeof card.srs.interval !== 'number') errors.push(`${prefix} "srs.interval" deve ser número.`);
    if (typeof card.srs.repetitions !== 'number') errors.push(`${prefix} "srs.repetitions" deve ser número.`);
    if (!card.srs.nextReview || typeof card.srs.nextReview !== 'string') errors.push(`${prefix} "srs.nextReview" deve ser uma data válida (YYYY-MM-DD).`);
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Valida o arquivo JSON completo antes de importar.
 */
export function validateFilePayload(payload) {
  const errors = [];
  
  if (!payload || typeof payload !== 'object') {
    return { valid: false, errors: ['O arquivo não contém um objeto JSON válido.'] };
  }
  
  if (!payload.version || payload.version !== SCHEMA_VERSION) {
    errors.push(`Versão do schema incompatível. Esperado: ${SCHEMA_VERSION}, recebido: ${payload.version || 'nenhum'}.`);
  }

  if (!Array.isArray(payload.cards)) {
    errors.push('O campo "cards" deve ser um array (lista).');
  } else if (payload.cards.length === 0) {
    errors.push('O array "cards" está vazio.');
  } else {
    payload.cards.forEach((card, i) => {
      const res = validateCard(card, i);
      if (!res.valid) errors.push(...res.errors);
    });
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Retorna o modelo JSON de exemplo formatado para download/visualização.
 */
export function getExamplePayload() {
  return {
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    cards: [
      {
        id: "fc-example-uuid",
        category: "Medicina",
        subcategory: "Cardiologia",
        question: "Qual é a principal artéria responsável por levar sangue oxigenado do ventrículo esquerdo para o corpo?",
        answer: "Artéria Aorta — a maior artéria do corpo humano, que se origina no ventrículo esquerdo e distribui sangue rico em oxigênio pela circulação sistêmica.",
        difficulty: "medium",
        srs: {
          nextReview: new Date().toISOString().split('T')[0],
          interval: 0,
          easiness: 2.5,
          repetitions: 0
        }
      }
    ]
  };
}