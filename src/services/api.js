import axios from 'axios';

// Configuration de l'URL de l'API
// TODO: Modifier cette URL selon votre API Django
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api';

// Fonction pour obtenir le token CSRF
function getCSRFToken() {
  const name = 'csrftoken';
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

// Création de l'instance axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important pour les cookies CSRF
});

// Intercepteur pour ajouter le token JWT et CSRF aux requêtes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Ajouter le token CSRF pour les requêtes qui modifient les données
    const csrfToken = getCSRFToken();
    if (csrfToken && ['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
      config.headers['X-CSRFToken'] = csrfToken;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les erreurs de réponse
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Service d'authentification
export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login/', { username: email.split('@')[0], password });
    console.log('API Response:', response.data);
    console.log('Token available:', !!response.data.access);
    
    if (response.data.access) {
      // Stocker le access token (pas le refresh token)
      localStorage.setItem('token', response.data.access);
      console.log('Access token stored:', response.data.access);
      
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
        sessionStorage.setItem('user', JSON.stringify(response.data.user));
        console.log('User stored:', response.data.user);
      } else {
        // Fallback si pas de user dans la réponse
        const userData = { email, username: email.split('@')[0] };
        localStorage.setItem('user', JSON.stringify(userData));
        sessionStorage.setItem('user', JSON.stringify(userData));
        console.log('Fallback user stored:', userData);
      }
    }
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register/', userData);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  getToken: () => {
    return localStorage.getItem('token');
  },
};

export const animalService = {
  getAll: async () => {
    const response = await api.get('/animals/animals/');
    return response.data;
  },

  getById: async (id) => {
    const base = '/animals/';
    const responseAll = await api.get(base);
    const animalsUrl = responseAll.data.animals;
    if (animalsUrl && typeof animalsUrl === 'string') {
      const response = await api.get(`${animalsUrl}${id}/`);
      return response.data;
    }
    const response = await api.get(`${base}${id}/`);
    return response.data;
  },

  getLocations: async (id, params = {}) => {
    const response = await api.get(`/animals/animals/${id}/locations/`, { params });
    return response.data.results || response.data;
  },

  create: async (animalData) => {
    const response = await api.post('/animals/animals/', animalData);
    return response.data;
  },

  update: async (id, animalData) => {
    const response = await api.put(`/animals/animals/${id}/`, animalData);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/animals/animals/${id}/`);
  },
};

// Service des alertes
export const alertService = {
  getAll: async (params = {}) => {
    const response = await api.get('/alerts/', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/alerts/${id}/`);
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.patch(`/alerts/${id}/mark-read/`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.post('/alerts/mark-all-read/');
    return response.data;
  },
};

// Service des zones de sécurité
export const zoneService = {
  getAll: async () => {
    const response = await api.get('/animals/geofences/');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/animals/geofences/${id}/`);
    return response.data;
  },

  create: async (zoneData) => {
    const response = await api.post('/animals/geofences/', zoneData);
    return response.data;
  },

  update: async (id, zoneData) => {
    const response = await api.put(`/animals/geofences/${id}/`, zoneData);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/animals/geofences/${id}/`);
  },

  // Vérifier si un animal est dans sa zone
  checkGeofence: async (animalId, latitude, longitude) => {
    const response = await api.post('/animals/zones/check_geofence/', {
      animal_id: animalId,
      latitude,
      longitude
    });
    return response.data;
  },

  // Lister les animaux hors de leur zone
  getAnimalsOutside: async () => {
    const response = await api.get('/animals/zones/animals_outside/');
    return response.data;
  }
};

// Service des troupeaux
export const herdService = {
  getAll: async () => {
    const response = await api.get('/animals/herds/');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/animals/herds/${id}/`);
    return response.data;
  },

  create: async (herdData) => {
    const response = await api.post('/animals/herds/', herdData);
    return response.data;
  },

  update: async (id, herdData) => {
    const response = await api.put(`/animals/herds/${id}/`, herdData);
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/animals/herds/${id}/`);
  },

  // Ajouter un animal à un troupeau
  addAnimal: async (herdId, animalId) => {
    const response = await api.post(`/animals/herds/${herdId}/add_animal/`, {
      animal_id: animalId
    });
    return response.data;
  },

  // Retirer un animal d'un troupeau
  removeAnimal: async (herdId, animalId) => {
    const response = await api.post(`/animals/herds/${herdId}/remove_animal/`, {
      animal_id: animalId
    });
    return response.data;
  }
};

// Service pour les statistiques du dashboard
export const statsService = {
  getDashboard: async () => {
    const response = await api.get('/animals/animals/');
    const animals = response.data.results || response.data || [];
    return {
      total_animals: animals.length,
      animals_in_alert: animals.filter(a => a.status !== 'normal').length,
      active_zones: 0, // TODO: compter les zones actives
    };
  },
};

export default api;



