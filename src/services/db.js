// src/services/db.js
const DB_NAME = 'lumina_db';
const DB_VERSION = 1;
const STORE_CARDS = 'cards';
const STORE_REVIEWS = 'reviews';
const STORE_SETTINGS = 'settings';

export class DB {
  constructor() {
    this.db = null;
    this.useFallback = false;
  }

  async init() {
    if (!window.indexedDB) {
      console.warn('IndexedDB não suportado. Usando localStorage.');
      this.useFallback = true;
      return;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onerror = (event) => {
        console.warn('Erro no IndexedDB, usando fallback.', event);
        this.useFallback = true;
        resolve();
      };

      request.onsuccess = (event) => {
        this.db = event.target.result;
        this.seedDefaultCards(); // Popula o banco se estiver vazio
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains(STORE_CARDS)) {
          db.createObjectStore(STORE_CARDS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_REVIEWS)) {
          const reviewStore = db.createObjectStore(STORE_REVIEWS, { keyPath: 'id', autoIncrement: true });
          reviewStore.createIndex('cardId', 'cardId', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_SETTINGS)) {
          db.createObjectStore(STORE_SETTINGS, { keyPath: 'key' });
        }
      };
    });
  }

  // Helper genérico para transações
  async _transaction(storeName, mode, callback) {
    if (this.useFallback) {
      return this._fallbackTransaction(storeName, mode, callback);
    }
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const request = callback(store);
      
      tx.oncomplete = () => resolve(request?.result);
      tx.onerror = () => reject(tx.error);
    });
  }

  // --- CARDS ---
  async getAllCards() {
    return this._transaction(STORE_CARDS, 'readonly', (store) => store.getAll());
  }

  async getCard(id) {
    return this._transaction(STORE_CARDS, 'readonly', (store) => store.get(id));
  }

  async saveCard(card) {
    if (!card.id) card.id = crypto.randomUUID();
    return this._transaction(STORE_CARDS, 'readwrite', (store) => store.put(card));
  }

  async deleteCard(id) {
    return this._transaction(STORE_CARDS, 'readwrite', (store) => store.delete(id));
  }

  // --- REVIEWS ---
  async logReview(cardId, difficulty) {
    const review = { cardId, difficulty, reviewedAt: new Date().toISOString() };
    return this._transaction(STORE_REVIEWS, 'readwrite', (store) => store.add(review));
  }

  // --- SETTINGS ---
  async getSetting(key) {
    const res = await this._transaction(STORE_SETTINGS, 'readonly', (store) => store.get(key));
    return res ? res.value : null;
  }

  async saveSetting(key, value) {
    return this._transaction(STORE_SETTINGS, 'readwrite', (store) => store.put({ key, value }));
  }

  // Popula banco com cards iniciais (do seu projeto original)
  async seedDefaultCards() {
    const cards = await this.getAllCards();
    if (cards && cards.length === 0) {
      const today = new Date().toISOString().split('T')[0];
      const defaults = [
        { id: 'fc-1', category: 'Medicina', subcategory: 'Cardiologia', question: 'Qual é a principal artéria responsável por levar sangue oxigenado do ventrículo esquerdo para o corpo?', answer: 'Artéria Aorta — a maior artéria do corpo humano, que se origina no ventrículo esquerdo e distribui sangue rico em oxigênio pela circulação sistêmica.', difficulty: 'medium', srs: { nextReview: today, interval: 0, easiness: 2.5, repetitions: 0 } },
        { id: 'fc-2', category: 'Medicina', subcategory: 'Neurologia', question: 'Qual estrutura cerebral atua como principal centro de integração para consolidação da memória declarativa?', answer: 'O Hipocampo, localizado no lobo temporal medial, essencial para converter memórias de curto prazo em longo prazo.', difficulty: 'hard', srs: { nextReview: today, interval: 0, easiness: 2.5, repetitions: 0 } },
        { id: 'fc-3', category: 'Idiomas', subcategory: 'Inglês Avançado', question: 'O que significa o phrasal verb "to call it a day"?', answer: 'Encerrar o trabalho ou uma atividade por hoje, geralmente por estar satisfeito com o progresso ou cansado.', difficulty: 'easy', srs: { nextReview: today, interval: 0, easiness: 2.5, repetitions: 0 } }
      ];
      for (const c of defaults) await this.saveCard(c);
      console.log('Cards padrão inseridos no banco.');
    }
  }

  // Fallback básico via LocalStorage (caso IndexedDB falhe)
  _fallbackTransaction(storeName, mode, callback) {
    const key = `lumina_${storeName}`;
    let data = JSON.parse(localStorage.getItem(key) || (storeName === 'settings' ? '{}' : '[]'));
    
    // Simulação muito básica só para não quebrar o app
    return Promise.resolve(storeName === 'cards' ? data : []);
  }
}