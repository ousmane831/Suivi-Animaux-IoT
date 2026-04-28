# Backend - IoT Animal Tracking API

Backend Django REST Framework pour la plateforme de suivi et sécurisation des animaux IoT.

## 🚀 Installation

### Prérequis

- Python 3.11+
- PostgreSQL 12+
- Redis (optionnel, pour Celery)

### Installation locale

1. **Créer un environnement virtuel :**
   ```bash
   python -m venv venv
   source venv/bin/activate  # Linux/Mac
   # ou
   venv\Scripts\activate  # Windows
   ```

2. **Installer les dépendances :**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configurer les variables d'environnement :**
   ```bash
   cp .env.example .env
   # Éditer .env avec vos configurations
   ```

4. **Créer la base de données PostgreSQL :**
   ```bash
   createdb animal_tracking
   ```

5. **Exécuter les migrations :**
   ```bash
   python manage.py migrate
   ```

6. **Créer un superutilisateur :**
   ```bash
   python manage.py createsuperuser
   ```

7. **Lancer le serveur de développement :**
   ```bash
   python manage.py runserver
   ```

L'API sera accessible sur `http://localhost:8000`

## 🐳 Installation avec Docker

1. **Construire et lancer les conteneurs :**
   ```bash
   docker-compose up --build
   ```

2. **Créer un superutilisateur :**
   ```bash
   docker-compose exec web python manage.py createsuperuser
   ```

## 📁 Structure du projet

```
backend/
├── apps/
│   ├── users/          # Gestion des utilisateurs
│   ├── animals/        # Animaux et zones de sécurité
│   ├── devices/        # Dispositifs IoT
│   ├── locations/      # Positions GPS
│   └── alerts/         # Système d'alertes
├── config/             # Configuration Django
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
└── manage.py
```

## 🔌 Endpoints API

### Authentification

- `POST /api/auth/register/` - Inscription
- `POST /api/auth/login/` - Connexion (obtient JWT token)
- `POST /api/auth/token/refresh/` - Rafraîchir le token
- `GET /api/auth/profile/` - Profil utilisateur
- `PUT /api/auth/profile/update/` - Mettre à jour le profil

### Animaux

- `GET /api/animals/` - Liste des animaux
- `POST /api/animals/` - Créer un animal
- `GET /api/animals/{id}/` - Détails d'un animal
- `PUT /api/animals/{id}/` - Modifier un animal
- `DELETE /api/animals/{id}/` - Supprimer un animal
- `GET /api/animals/{id}/locations/` - Historique des positions

### Zones de sécurité

- `GET /api/animals/zones/` - Liste des zones
- `POST /api/animals/zones/` - Créer une zone
- `GET /api/animals/zones/{id}/` - Détails d'une zone
- `PUT /api/animals/zones/{id}/` - Modifier une zone
- `DELETE /api/animals/zones/{id}/` - Supprimer une zone

### Dispositifs IoT

- `GET /api/devices/` - Liste des dispositifs
- `POST /api/devices/` - Créer un dispositif
- `GET /api/devices/{device_id}/` - Détails d'un dispositif
- `POST /api/devices/{device_id}/regenerate_api_key/` - Régénérer la clé API

### Positions (IoT)

- `POST /api/iot/location/` - Envoyer une position (authentification par API Key)
  - Header: `X-API-Key: {device_api_key}`
- `GET /api/iot/locations/` - Liste des positions (utilisateurs)

### Alertes

- `GET /api/alerts/` - Liste des alertes
- `GET /api/alerts/{id}/` - Détails d'une alerte
- `POST /api/alerts/{id}/mark-read/` - Marquer comme lue
- `POST /api/alerts/mark-all-read/` - Marquer toutes comme lues

### Dashboard

- `GET /api/dashboard/` - Statistiques du tableau de bord

## 🔐 Authentification

### Pour les utilisateurs (Frontend)

Utiliser JWT :
```
Authorization: Bearer {access_token}
```

### Pour les dispositifs IoT

Utiliser API Key :
```
X-API-Key: {device_api_key}
```

Ou :
```
Authorization: {device_api_key}
```

## 🧪 Tests

```bash
python manage.py test
```

## 📊 Admin Django

Accéder à l'admin Django sur `http://localhost:8000/admin/`

## 🔄 Tâches asynchrones (Celery)

Pour les tâches asynchrones (optionnel pour MVP) :

```bash
celery -A config worker -l info
```

## 📝 Notes

- Les alertes sont créées automatiquement lors de l'enregistrement de positions
- Le géofencing vérifie si l'animal est dans ses zones de sécurité
- La détection de mouvement suspect analyse les vitesses anormales
- Les alertes de batterie sont déclenchées en dessous du seuil configuré

## 🚀 Déploiement

Pour la production :
1. Modifier `DEBUG=False` dans `.env`
2. Configurer `ALLOWED_HOSTS`
3. Configurer une base de données PostgreSQL sécurisée
4. Utiliser HTTPS
5. Configurer un serveur WSGI (Gunicorn, uWSGI)
6. Configurer un serveur web (Nginx, Apache)



