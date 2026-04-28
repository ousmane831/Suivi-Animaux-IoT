// Utilitaires pour le stockage local avec gestion du mode offline

import { CACHE_DURATIONS } from './constants';

const CACHE_PREFIX = 'animal_tracking_';

export const storage = {
  set: (key, value) => {
    try {
      localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(value));
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  },

  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(`${CACHE_PREFIX}${key}`);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return defaultValue;
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  },

  clear: () => {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith(CACHE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  },
};

// Cache spécifique pour les animaux
export const cacheAnimals = (animals) => {
  storage.set('animals', {
    data: animals,
    timestamp: Date.now(),
  });
};

export const getCachedAnimals = () => {
  const cached = storage.get('animals');
  if (!cached) return null;
  
  if (Date.now() - cached.timestamp > CACHE_DURATIONS.ANIMALS) {
    return null;
  }
  
  return cached.data;
};

// Cache pour les positions
export const cachePositions = (animalId, positions) => {
  storage.set(`positions_${animalId}`, {
    data: positions,
    timestamp: Date.now(),
  });
};

export const getCachedPositions = (animalId) => {
  const cached = storage.get(`positions_${animalId}`);
  if (!cached) return null;
  
  if (Date.now() - cached.timestamp > CACHE_DURATIONS.POSITIONS) {
    return null;
  }
  
  return cached.data;
};
