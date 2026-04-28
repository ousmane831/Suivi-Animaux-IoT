# Guide de contribution

## Structure du projet

### Architecture

```
src/
├── components/       # Composants réutilisables
│   ├── Layout.jsx           # Layout principal avec navigation
│   ├── ProtectedRoute.jsx   # Protection des routes privées
│   ├── LoadingSpinner.jsx   # Composant de chargement
│   ├── ErrorMessage.jsx     # Affichage d'erreurs
│   ├── AnimalMap.jsx        # Carte Leaflet pour animaux
│   └── PWAInstallPrompt.jsx # Prompt d'installation PWA
│
├── pages/            # Pages de l'application
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Dashboard.jsx
│   ├── AnimalsList.jsx
│   ├── AnimalDetail.jsx
│   ├── MapView.jsx
│   ├── Zones.jsx
│   └── Alerts.jsx
│
├── contexts/         # Contextes React
│   └── AuthContext.jsx      # Gestion de l'authentification
│
├── hooks/            # Hooks personnalisés
│   ├── useOffline.js        # Détection du mode offline
│   └── useInterval.js       # Interval personnalisé
│
├── services/         # Services API
│   └── api.js               # Configuration axios et services
│
└── utils/            # Utilitaires
    ├── constants.js         # Constantes de l'application
    ├── format.js            # Fonctions de formatage
    ├── icons.js             # Gestion des icônes
    ├── storage.js           # Gestion du cache/localStorage
    └── validation.js        # Fonctions de validation
```

## Conventions de code

### Nommage

- **Composants** : PascalCase (ex: `AnimalDetail.jsx`)
- **Hooks** : camelCase avec préfixe `use` (ex: `useOffline.js`)
- **Utilitaires** : camelCase (ex: `formatDate`)
- **Constantes** : UPPER_SNAKE_CASE (ex: `REFRESH_INTERVALS`)

### Structure des composants

```jsx
// 1. Imports
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { service } from '../services/api';
import Component from '../components/Component';

// 2. Composant principal
const MyComponent = () => {
  // 3. États
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // 4. Effets
  useEffect(() => {
    loadData();
  }, []);
  
  // 5. Fonctions
  const loadData = async () => {
    // ...
  };
  
  // 6. Rendu
  return (
    <div>
      {/* JSX */}
    </div>
  );
};

export default MyComponent;
```

## Ajout de nouvelles fonctionnalités

### 1. Nouvelle page

1. Créer le fichier dans `src/pages/`
2. Ajouter la route dans `src/App.jsx`
3. Ajouter l'item de navigation dans `src/components/Layout.jsx` si nécessaire

### 2. Nouveau composant réutilisable

1. Créer le fichier dans `src/components/`
2. Utiliser les classes Tailwind existantes
3. Respecter les patterns de design existants

### 3. Nouveau service API

1. Ajouter les méthodes dans `src/services/api.js`
2. Utiliser l'instance `api` axios configurée
3. Gérer les erreurs de manière cohérente

## Styles et design

### Tailwind CSS

- Utiliser les classes utilitaires Tailwind
- Respecter la palette de couleurs définie dans `tailwind.config.js`
- Classes personnalisées disponibles :
  - `.btn`, `.btn-primary`, `.btn-secondary`, `.btn-outline`
  - `.card`
  - `.input`, `.label`
  - `.badge`, `.badge-success`, `.badge-danger`, etc.

### Responsive

- Design mobile-first
- Utiliser les breakpoints Tailwind : `md:`, `lg:`, etc.
- Tester sur différents écrans

## Gestion des erreurs

### Format standard

```jsx
const [error, setError] = useState('');

try {
  // Opération
} catch (err) {
  setError('Message d\'erreur utilisateur');
  console.error(err); // Pour le debugging
}
```

### Affichage

Utiliser le composant `<ErrorMessage />` pour un affichage cohérent.

## Tests

### Test manuel recommandé

- [ ] Authentification (login/register)
- [ ] Navigation entre les pages
- [ ] Chargement des données
- [ ] Mode offline
- [ ] Responsive design
- [ ] Installation PWA

## Performance

### Optimisations à considérer

- Utiliser `useMemo` pour les calculs coûteux
- Utiliser `useCallback` pour les fonctions passées en props
- Lazy loading des composants si nécessaire
- Optimisation des images

## Mode offline

- Toujours vérifier le statut avec `useOffline()`
- Utiliser le cache quand offline
- Afficher un indicateur visuel du statut
- Gérer gracieusement les erreurs réseau

## API Backend

- Consulter `API_STRUCTURE.md` pour la structure attendue
- Toutes les requêtes doivent gérer les erreurs
- Utiliser les services centralisés dans `src/services/api.js`

## Commits

### Format recommandé

```
type: description courte

Description détaillée si nécessaire
```

Types :
- `feat`: Nouvelle fonctionnalité
- `fix`: Correction de bug
- `docs`: Documentation
- `style`: Formatage, pas de changement de code
- `refactor`: Refactoring
- `perf`: Amélioration de performance
- `test`: Ajout de tests
- `chore`: Tâches de maintenance



