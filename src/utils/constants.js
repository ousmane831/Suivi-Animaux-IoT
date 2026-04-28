// Constantes de l'application

export const ANIMAL_TYPES = {
  COW: 'cow',
  SHEEP: 'sheep',
  GOAT: 'goat',
};

export const ANIMAL_STATUS = {
  NORMAL: 'normal',
  ALERT: 'alert',
  WARNING: 'warning',
  CRITICAL: 'critical',
};

export const ALERT_TYPES = {
  ZONE_EXIT: 'zone_exit',
  LOW_BATTERY: 'low_battery',
  SUSPICIOUS_MOVEMENT: 'suspicious_movement',
};

export const ALERT_SEVERITY = {
  INFO: 'info',
  WARNING: 'warning',
  CRITICAL: 'critical',
};

// Temps de rafraîchissement en millisecondes
export const REFRESH_INTERVALS = {
  DASHBOARD: 30000, // 30 secondes
  ANIMALS_LIST: 30000, // 30 secondes
  MAP: 30000, // 30 secondes
  ALERTS: 30000, // 30 secondes
};

// Durées de cache en millisecondes
export const CACHE_DURATIONS = {
  ANIMALS: 5 * 60 * 1000, // 5 minutes
  POSITIONS: 2 * 60 * 1000, // 2 minutes
};

// Coordonnées par défaut (Dakar, Sénégal)
export const DEFAULT_COORDINATES = {
  LATITUDE: 14.7167,
  LONGITUDE: -17.4677,
  ZOOM: 11,
};

// Seuils de batterie
export const BATTERY_THRESHOLDS = {
  LOW: 20, // Alerte si < 20%
  MEDIUM: 50, // Avertissement si < 50%
};

// Rayon de zone par défaut (en mètres)
export const DEFAULT_ZONE_RADIUS = 500;

// Limites
export const LIMITS = {
  MAX_ZONE_RADIUS: 10000, // 10 km
  MIN_ZONE_RADIUS: 100, // 100 m
  LOCATIONS_HISTORY_LIMIT: 100,
};



