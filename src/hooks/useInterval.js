import { useEffect, useRef } from 'react';

/**
 * Hook personnalisé pour exécuter une fonction à intervalles réguliers
 * @param {Function} callback - Fonction à exécuter
 * @param {number|null} delay - Délai en millisecondes (null pour arrêter)
 */
export const useInterval = (callback, delay) => {
  const savedCallback = useRef();

  // Se souvenir de la dernière fonction callback
  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  // Configurer l'intervalle
  useEffect(() => {
    function tick() {
      savedCallback.current();
    }

    if (delay !== null) {
      const id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};



