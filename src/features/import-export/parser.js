// src/features/import-export/parser.js
import { validateFilePayload } from './schema.js';

export function readAndParseFile(file) {
  return new Promise((resolve) => {
    // Limite de 5MB (Hard limit)
    if (file.size > 5 * 1024 * 1024) {
      return resolve({ 
        success: false, 
        error: 'O arquivo é muito grande (maior que 5MB). Por favor, divida em partes menores.' 
      });
    }

    const reader = new FileReader();
    
    reader.onload = (e) => {
      const rawText = e.target.result;

      // Se o arquivo for maior que 1MB, usa Web Worker para não travar a UI
      if (file.size > 1 * 1024 * 1024) {
        console.log('Arquivo > 1MB. Processando via Web Worker...');
        
        // Cria o Worker (type: 'module' é necessário para importar o schema.js lá dentro)
        const worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
        
        // Envia o texto para o Worker
        worker.postMessage({ rawText });

        // Escuta a resposta do Worker
        worker.onmessage = (event) => {
          resolve(event.data);
          worker.terminate(); // Desliga o worker após o uso para liberar memória
        };

        // Tratamento de erro do próprio Worker
        worker.onerror = (err) => {
          resolve({ 
            success: false, 
            error: `Erro no Web Worker: ${err.message}` 
          });
          worker.terminate();
        };
        
      } else {
        // Arquivo pequeno: processa na main thread mesmo (mais rápido)
        try {
          const payload = JSON.parse(rawText);
          const validation = validateFilePayload(payload);
          
          if (!validation.valid) {
            return resolve({ success: false, errors: validation.errors });
          }
          
          resolve({ success: true, payload });
        } catch (err) {
          resolve({ success: false, error: `Erro de sintaxe no JSON: ${err.message}` });
        }
      }
    };
    
    reader.onerror = () => resolve({ success: false, error: 'Falha ao ler o arquivo físico.' });
    reader.readAsText(file);
  });
}

export async function prepareImport(incomingCards, db) {
  const existingCards = await db.getAllCards();
  const existingIds = new Set(existingCards.map(c => c.id));
  
  const newCards = [];
  const duplicateCards = [];

  incomingCards.forEach(card => {
    if (existingIds.has(card.id)) {
      duplicateCards.push(card);
    } else {
      newCards.push(card);
    }
  });

  return { newCards, duplicateCards };
}