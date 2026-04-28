// Utilitaires pour les icônes et emojis

export const getAnimalIcon = (type) => {
  switch (type?.toLowerCase()) {
    case 'cow':
    case 'vache':
      return '🐄';
    case 'sheep':
    case 'mouton':
      return '🐑';
    case 'goat':
    case 'chèvre':
      return '🐐';
    default:
      return '🐄';
  }
};

export const getAlertIcon = (type) => {
  switch (type?.toLowerCase()) {
    case 'zone_exit':
    case 'sortie_zone':
      return '🚨';
    case 'low_battery':
    case 'batterie_faible':
      return '🔋';
    case 'suspicious_movement':
    case 'mouvement_suspect':
      return '⚠️';
    default:
      return '🔔';
  }
};

export const getStatusIcon = (status) => {
  switch (status?.toLowerCase()) {
    case 'normal':
    case 'ok':
      return '✓';
    case 'alert':
    case 'warning':
      return '⚠️';
    case 'danger':
    case 'critical':
      return '🚨';
    default:
      return '❓';
  }
};



