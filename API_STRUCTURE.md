# Structure de l'API Backend

Ce document décrit la structure des données attendues par le frontend pour l'intégration avec l'API Django REST Framework.

## Authentification

### POST /api/auth/login/
**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "phone": "+221 XX XXX XX XX"
  }
}
```

### POST /api/auth/register/
**Request:**
```json
{
  "name": "John Doe",
  "email": "user@example.com",
  "password": "password123",
  "phone": "+221 XX XXX XX XX"
}
```

**Response:** Même structure que login

---

## Animaux

### GET /api/animals/
**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "name": "Belle",
      "type": "cow",
      "tag_id": "COW001",
      "status": "normal",
      "battery_level": 85,
      "last_seen": "2024-01-15T10:30:00Z",
      "last_location": {
        "latitude": 14.7167,
        "longitude": -17.4677,
        "timestamp": "2024-01-15T10:30:00Z"
      }
    }
  ],
  "count": 1
}
```

### GET /api/animals/:id/
**Response:**
```json
{
  "id": 1,
  "name": "Belle",
  "type": "cow",
  "tag_id": "COW001",
  "status": "normal",
  "battery_level": 85,
  "last_seen": "2024-01-15T10:30:00Z",
  "last_location": {
    "latitude": 14.7167,
    "longitude": -17.4677,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

### GET /api/animals/:id/locations/
**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "latitude": 14.7167,
      "longitude": -17.4677,
      "timestamp": "2024-01-15T10:30:00Z",
      "accuracy": 10.5
    }
  ],
  "count": 1
}
```

**Query Parameters:**
- `limit` (optionnel): Nombre de résultats (défaut: 100)
- `offset` (optionnel): Pagination

---

## Alertes

### GET /api/alerts/
**Query Parameters:**
- `is_read` (bool, optionnel): Filtrer par statut de lecture
- `limit` (optionnel): Nombre de résultats

**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "type": "zone_exit",
      "title": "Sortie de zone",
      "message": "Belle est sortie de la zone de sécurité",
      "severity": "warning",
      "is_read": false,
      "created_at": "2024-01-15T10:30:00Z",
      "animal": {
        "id": 1,
        "name": "Belle"
      }
    }
  ],
  "count": 1
}
```

**Types d'alertes:**
- `zone_exit` / `sortie_zone`: Sortie de zone de sécurité
- `low_battery` / `batterie_faible`: Batterie faible
- `suspicious_movement` / `mouvement_suspect`: Mouvement suspect

**Niveaux de sévérité:**
- `critical`: Critique (ex: vol possible)
- `warning`: Avertissement
- `info`: Information

### PATCH /api/alerts/:id/mark-read/
**Response:**
```json
{
  "id": 1,
  "is_read": true
}
```

### POST /api/alerts/mark-all-read/
**Response:**
```json
{
  "success": true,
  "updated_count": 5
}
```

---

## Zones de sécurité

### GET /api/zones/
**Response:**
```json
{
  "results": [
    {
      "id": 1,
      "name": "Pâturage principal",
      "center_latitude": 14.7167,
      "center_longitude": -17.4677,
      "radius": 500,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

### POST /api/zones/
**Request:**
```json
{
  "name": "Pâturage principal",
  "center_latitude": 14.7167,
  "center_longitude": -17.4677,
  "radius": 500
}
```

**Response:** Même structure que GET

---

## Statistiques Dashboard

### GET /api/dashboard/
**Response:**
```json
{
  "total_animals": 25,
  "animals_in_alert": 2,
  "secure_zones": 3,
  "total_alerts_unread": 5
}
```

---

## Codes de statut HTTP

- `200 OK`: Succès
- `201 Created`: Ressource créée
- `400 Bad Request`: Erreur de validation
- `401 Unauthorized`: Non authentifié
- `403 Forbidden`: Accès refusé
- `404 Not Found`: Ressource non trouvée
- `500 Internal Server Error`: Erreur serveur

---

## Authentification

Toutes les requêtes (sauf login/register) doivent inclure le token JWT dans le header :

```
Authorization: Bearer <token>
```

Le frontend gère automatiquement l'ajout du token via les intercepteurs axios.

---

## Gestion des erreurs

En cas d'erreur, l'API doit retourner un format cohérent :

```json
{
  "message": "Message d'erreur descriptif",
  "errors": {
    "field_name": ["Erreur de validation spécifique"]
  }
}
```

Le frontend gère automatiquement les erreurs 401 en redirigeant vers la page de connexion.



