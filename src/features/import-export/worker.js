// src/features/import-export/worker.js
import { validateFilePayload } from './schema.js';

self.onmessage = function (e) {
  const { rawText } = e.data;

  try {
    // 1. Tenta fazer o parse do JSON
    let payload;
    try {
      payload = JSON.parse(rawText);
    } catch (parseError) {
      self.postMessage({ 
        success: false, 
        error: `Erro de sintaxe no JSON: ${parseError.message}` 
      });
      return;
    }

    // 2. Valida contra o schema
    const validation = validateFilePayload(payload);
    if (!validation.valid) {
      self.postMessage({ success: false, errors: validation.errors });
      return;
    }

    // 3. Devolve sucesso se tudo estiver certo
    self.postMessage({ success: true, payload });

  } catch (err) {
    self.postMessage({ 
      success: false, 
      error: `Erro inesperado no processamento: ${err.message}` 
    });
  }
};