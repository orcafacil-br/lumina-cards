// src/services/srs.js
/**
 * Algoritmo simplificado baseado no SM-2.
 */
export function calculateNextReview(card, difficulty) {
  let { easiness = 2.5, interval = 0, repetitions = 0 } = card.srs || {};
  
  if (difficulty === 'easy') {
    easiness = Math.max(1.3, easiness + 0.15);
    interval = interval === 0 ? 4 : Math.round(interval * easiness);
    repetitions += 1;
  } else if (difficulty === 'medium') {
    interval = interval === 0 ? 2 : Math.round(interval * 1.5);
    repetitions += 1;
  } else if (difficulty === 'hard') {
    easiness = Math.max(1.3, easiness - 0.2);
    interval = 1; // Volta para amanhã
    repetitions = 0;
  }

  // Calcula a data
  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);
  const nextReview = nextDate.toISOString().split('T')[0];

  return {
    ...card,
    difficulty, // Atualiza a dificuldade do card com base na avaliação
    srs: { easiness, interval, repetitions, nextReview }
  };
}

export function isDueToday(card) {
  const today = new Date().toISOString().split('T')[0];
  return card.srs?.nextReview <= today;
}