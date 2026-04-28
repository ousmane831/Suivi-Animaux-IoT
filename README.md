# 🐄 Suivi Animaux IoT - PWA

Application Progressive Web App (PWA) moderne pour le suivi et la sécurisation des animaux (vaches, moutons, chèvres) au Sénégal.

## 🚀 Fonctionnalités

- ✅ Authentification JWT
- ✅ Tableau de bord avec statistiques
- ✅ Liste des animaux avec statuts en temps réel
- ✅ Carte interactive avec positions GPS (Leaflet + OpenStreetMap)
- ✅ Fiche détaillée par animal avec historique
- ✅ Zones de sécurité (Geofencing)
- ✅ Système d'alertes (sortie de zone, batterie faible, mouvement suspect)
- ✅ Mode offline avec cache
- ✅ Installation PWA

## 🛠️ Technologies

- React 18 + Vite
- Tailwind CSS
- Leaflet / React-Leaflet
- PWA (Service Worker)
- Axios pour les appels API

## 📦 Installation

```bash
npm install
```

## 🏃 Développement

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:3000`

## 🏗️ Build

```bash
npm run build
```

## 🔌 Configuration API

1. Créez un fichier `.env` à la racine du projet :

```env
VITE_API_URL=http://localhost:8000/api
```

2. Pour la production, modifiez l'URL :

```env
VITE_API_URL=https://votre-api-django.com/api
```

L'URL de l'API est configurée dans `src/services/api.js` et utilise la variable d'environnement `VITE_API_URL`.

## 📱 Installation PWA

L'application peut être installée comme une application native sur mobile et desktop. Le bouton d'installation apparaît automatiquement dans les navigateurs compatibles.

### Génération des icônes PWA

Pour générer les icônes PNG nécessaires (192x192 et 512x512), vous pouvez :

1. Utiliser un outil en ligne comme [PWA Asset Generator](https://www.pwabuilder.com/imageGenerator)
2. Ou créer manuellement les icônes à partir de `public/pwa-icon.svg`

Placez les fichiers `pwa-192x192.png` et `pwa-512x512.png` dans le dossier `public/` et mettez à jour `vite.config.js` pour utiliser ces icônes.

## 🎨 Design

- Couleurs naturelles (vert, marron)
- Design mobile-first
- Interface accessible et simple
- Icônes explicites, boutons larges
- Optimisé pour connexions faibles

## 📁 Structure

```
src/
├── components/      # Composants réutilisables
│   ├── Layout.jsx           # Layout avec navigation
│   ├── ProtectedRoute.jsx   # Protection des routes
│   ├── AnimalMap.jsx        # Carte Leaflet
│   └── ...
├── pages/          # Pages de l'application
│   ├── Login.jsx, Register.jsx
│   ├── Dashboard.jsx
│   ├── AnimalsList.jsx, AnimalDetail.jsx
│   ├── MapView.jsx, Zones.jsx, Alerts.jsx
├── services/       # Services API
│   └── api.js              # Configuration axios + services
├── hooks/          # Hooks React personnalisés
│   ├── useOffline.js       # Détection offline
│   └── useInterval.js      # Interval personnalisé
├── contexts/       # Contextes React
│   └── AuthContext.jsx     # Authentification
└── utils/          # Utilitaires
    ├── constants.js        # Constantes
    ├── format.js           # Formatage
    ├── icons.js            # Gestion icônes
    ├── storage.js          # Cache/localStorage
    └── validation.js       # Validation formulaires
```

## 🔐 Authentification

L'application utilise JWT pour l'authentification. Les tokens sont stockés dans le localStorage.

## 📍 API Backend

L'application est conçue pour fonctionner avec une API Django REST Framework. Endpoints attendus :

- `POST /api/auth/login/` - Connexion
- `POST /api/auth/register/` - Inscription
- `GET /api/animals/` - Liste des animaux
- `GET /api/animals/:id/` - Détails d'un animal
- `GET /api/animals/:id/locations/` - Historique des positions
- `GET /api/alerts/` - Liste des alertes
- `POST /api/zones/` - Créer une zone de sécurité
- etc.
