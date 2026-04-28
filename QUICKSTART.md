# Guide de démarrage rapide

## Installation

1. **Installer les dépendances :**
   ```bash
   npm install
   ```

2. **Configurer l'URL de l'API :**
   
   Créez un fichier `.env` à la racine du projet :
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```

3. **Lancer le serveur de développement :**
   ```bash
   npm run dev
   ```

   L'application sera accessible sur `http://localhost:3000`

## Structure des fichiers principaux

- `src/App.jsx` - Configuration des routes
- `src/pages/` - Toutes les pages de l'application
- `src/components/` - Composants réutilisables
- `src/services/api.js` - Configuration et services API
- `src/contexts/AuthContext.jsx` - Gestion de l'authentification
- `src/utils/` - Utilitaires (formatage, stockage)

## Fonctionnalités principales

### 1. Authentification
- **Login** : `/login`
- **Register** : `/register`
- Les tokens JWT sont stockés dans `localStorage`

### 2. Tableau de bord
- **Route** : `/dashboard` ou `/`
- Affiche les statistiques générales
- Dernière alerte reçue
- Accès rapide aux sections principales

### 3. Liste des animaux
- **Route** : `/animals`
- Liste tous les animaux avec leur statut
- Indicateur de batterie
- Dernière position connue

### 4. Carte en temps réel
- **Route** : `/map`
- Affiche tous les animaux sur une carte Leaflet
- Rafraîchissement automatique toutes les 30 secondes
- Couleurs selon le statut (vert=normal, orange=batterie faible, rouge=alerte)

### 5. Détails d'un animal
- **Route** : `/animals/:id`
- Informations complètes
- Carte avec historique des positions
- Historique récent des déplacements

### 6. Zones de sécurité
- **Route** : `/zones`
- Créer et gérer des zones géographiques
- Visualisation sur carte
- Alertes automatiques en cas de sortie de zone

### 7. Alertes
- **Route** : `/alerts`
- Liste toutes les alertes
- Filtres (toutes, non lues, lues)
- Marquage comme lu

## Mode hors ligne

L'application fonctionne partiellement hors ligne :
- Cache des dernières données chargées
- Utilisation des données en cache si l'API n'est pas disponible
- Indicateur visuel du statut de connexion

## Développement

### Ajouter une nouvelle page

1. Créer le fichier dans `src/pages/`
2. Ajouter la route dans `src/App.jsx`
3. Ajouter l'item de navigation dans `src/components/Layout.jsx` si nécessaire

### Styles

L'application utilise Tailwind CSS. Classes principales :
- `btn btn-primary` - Bouton principal
- `btn btn-secondary` - Bouton secondaire
- `btn btn-outline` - Bouton avec bordure
- `card` - Conteneur de carte
- `input` - Champ de formulaire
- `badge badge-success` - Badge de statut

Couleurs personnalisées dans `tailwind.config.js` :
- `primary-*` - Vert principal
- `brown-*` - Marron secondaire
- `alert-danger`, `alert-warning`, `alert-success`

## Build pour production

```bash
npm run build
```

Les fichiers optimisés seront dans le dossier `dist/`.

## Déploiement

1. Build l'application : `npm run build`
2. Servir les fichiers du dossier `dist/` avec un serveur web (nginx, Apache, etc.)
3. Configurer HTTPS (requis pour PWA)
4. Vérifier que le Service Worker fonctionne correctement

## Intégration avec l'API Django

Consultez `API_STRUCTURE.md` pour la structure complète des endpoints API attendus.

Points importants :
- Authentification JWT avec header `Authorization: Bearer <token>`
- Format de réponse cohérent (avec ou sans pagination)
- Gestion des erreurs standardisée

## Problèmes courants

### Les icônes Leaflet ne s'affichent pas
- Vérifier que les fichiers CSS de Leaflet sont importés
- Vérifier les imports d'icônes dans les composants de carte

### L'application ne se met pas à jour en PWA
- Vérifier que le Service Worker est bien enregistré
- Vider le cache du navigateur
- Rebuild l'application après modifications

### Erreurs CORS avec l'API
- Configurer CORS côté backend Django
- Vérifier que l'URL de l'API est correcte

## Support

Pour toute question, consultez :
- `README.md` - Documentation générale
- `API_STRUCTURE.md` - Structure de l'API
- Code source commenté



