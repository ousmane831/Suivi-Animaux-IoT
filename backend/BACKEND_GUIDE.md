# Guide Backend - IoT Animal Tracking

Ce guide explique l'architecture et le fonctionnement du backend Django.

## 🏗️ Architecture

### Structure des Apps

Le projet est organisé en 5 apps Django principales :

1. **users** - Gestion des utilisateurs (éleveurs)
2. **animals** - Gestion des animaux et zones de sécurité (geofencing)
3. **devices** - Gestion des dispositifs IoT (capteurs)
4. **locations** - Enregistrement et traitement des positions GPS
5. **alerts** - Système d'alertes automatiques

### Modèles de données

#### User (users app)
- Extension de `AbstractUser` Django
- Champs additionnels : `phone`

#### Animal (animals app)
- `name`, `species` (cow/sheep/goat), `tag_id`
- `owner` (ForeignKey vers User)
- Propriétés calculées : `status`, `battery_level`, `last_seen`, `last_location`

#### Device (devices app)
- `device_id` (unique), `api_key` (unique, généré automatiquement)
- `animal` (OneToOne vers Animal)
- `battery_level`, `last_seen`, `is_active`

#### Location (locations app)
- `device` (ForeignKey vers Device)
- `latitude`, `longitude`, `accuracy`
- `battery_level`, `timestamp`
- Met automatiquement à jour le device lors de la sauvegarde

#### GeoFence (animals app)
- `animal` (ForeignKey vers Animal)
- `center_latitude`, `center_longitude`, `radius`
- Méthode `contains_point()` pour vérifier si un point est dans la zone

#### Alert (alerts app)
- `animal` (ForeignKey vers Animal)
- `alert_type` (ZONE_EXIT, BATTERY_LOW, SUSPICIOUS_MOVEMENT)
- `severity` (INFO, WARNING, CRITICAL)
- `message`, `is_read`, `created_at`

## 🔄 Flux de données

### 1. Enregistrement d'une position (IoT Device)

1. Le dispositif IoT envoie une requête POST à `/api/iot/location/`
2. Authentification via `X-API-Key` header
3. Le service `create_location_from_device()` :
   - Crée l'enregistrement Location
   - Met à jour le Device (last_seen, battery_level)
   - Vérifie le géofencing
   - Vérifie le niveau de batterie
   - Détecte les mouvements suspects
   - Crée les alertes nécessaires

### 2. Détection automatique d'alertes

Les alertes sont créées automatiquement lors de l'enregistrement d'une position :

- **Sortie de zone** : Si la position est en dehors de toutes les zones actives
- **Batterie faible** : Si battery_level < seuil configuré (défaut: 20%)
- **Mouvement suspect** : Si vitesse anormale détectée (>20km/h pour animaux)

## 🔐 Authentification

### Utilisateurs (Frontend)

Utilisation de JWT (JSON Web Tokens) :
- Token d'accès : 1 heure de validité
- Token de rafraîchissement : 7 jours
- Header : `Authorization: Bearer {token}`

### Dispositifs IoT

Authentification par API Key :
- Chaque device a une `api_key` unique générée automatiquement
- Header : `X-API-Key: {api_key}` ou `Authorization: {api_key}`
- L'authentification se fait via `DeviceAPIKeyAuthentication`

## 📡 Services et logique métier

### services.py (locations app)

#### calculate_distance()
Calcule la distance entre deux points GPS (formule Haversine).
- Retourne la distance en mètres

#### check_geofence()
Vérifie si une position est dans une zone de sécurité.
- Retourne True si dans au moins une zone active

#### check_suspicious_movement()
Détecte les mouvements suspects.
- Compare avec la dernière position
- Déclenche alerte si vitesse > 20km/h

#### create_location_from_device()
Point d'entrée principal pour créer une position.
- Crée la Location
- Met à jour le Device
- Déclenche toutes les vérifications d'alertes

## 🎯 Permissions

### IsAnimalOwner
Vérifie que l'utilisateur est propriétaire de l'animal.

### IsGeoFenceOwner
Vérifie que l'utilisateur est propriétaire de l'animal associé à la zone.

## 🔍 Pagination et filtres

Tous les ViewSets utilisent :
- Pagination : 20 éléments par page
- Filtres Django : `django-filter`
- Recherche : `SearchFilter`
- Tri : `OrderingFilter`

## 📊 Endpoints clés

### Dashboard
`GET /api/dashboard/` retourne :
```json
{
  "total_animals": 25,
  "animals_in_alert": 2,
  "secure_zones": 3,
  "total_alerts_unread": 5
}
```

### Historique des positions
`GET /api/animals/{id}/locations/` retourne les positions pour un animal.

### Envoi de position (IoT)
`POST /api/iot/location/` avec :
```json
{
  "latitude": 14.7167,
  "longitude": -17.4677,
  "accuracy": 10.5,
  "battery_level": 85
}
```

## 🛠️ Configuration

### Variables d'environnement importantes

- `GEOFENCE_RADIUS_CHECK_ENABLED` : Activer/désactiver le géofencing
- `ALERT_BATTERY_THRESHOLD` : Seuil de batterie pour alerte (défaut: 20)

### Logging

Les logs sont configurés dans `settings.py` :
- Console : niveau DEBUG
- Fichier : niveau INFO
- Fichier de log : `logs/django.log`

## 🚀 Déploiement

### Prérequis

- PostgreSQL 12+
- Python 3.11+
- Redis (optionnel, pour Celery)

### Étapes

1. Configurer `.env` avec les bonnes valeurs
2. Exécuter les migrations : `python manage.py migrate`
3. Collecter les fichiers statiques : `python manage.py collectstatic`
4. Configurer un serveur WSGI (Gunicorn recommandé)
5. Configurer un serveur web (Nginx recommandé)
6. Configurer HTTPS (obligatoire pour PWA)

### Docker

Utiliser `docker-compose.yml` pour un déploiement rapide avec PostgreSQL et Redis.

## 🧪 Tests

Les tests peuvent être ajoutés dans chaque app sous `tests.py` ou `tests/`.

Exemple de structure :
```
apps/
  animals/
    tests/
      test_models.py
      test_views.py
      test_services.py
```

## 📝 Améliorations futures

- WebSockets (Django Channels) pour temps réel
- Notifications SMS/Push
- Tâches Celery pour traitement asynchrone
- Cache Redis pour performances
- API de statistiques avancées
- Export de données



