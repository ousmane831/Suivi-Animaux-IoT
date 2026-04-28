// utils/geofence.js
export const DEFAULT_COORDINATES = {
  LATITUDE: 14.6928,
  LONGITUDE: -17.4467,
};

export const DEFAULT_ZONE_RADIUS = 500; // en mètres

export const LIMITS = {
  MIN_ZONE_RADIUS: 50,
  MAX_ZONE_RADIUS: 5000,
};

export const validateCoordinates = (lat, lng) => {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

export const validateZoneRadius = (radius) => {
  return radius >= LIMITS.MIN_ZONE_RADIUS && radius <= LIMITS.MAX_ZONE_RADIUS;
};
