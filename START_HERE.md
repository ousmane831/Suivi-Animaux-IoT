# 🚀 Guide de démarrage rapide

## ⚠️ Erreur de connexion à l'API

Si vous voyez `ERR_CONNECTION_REFUSED` sur `localhost:8000`, le backend Django n'est pas démarré.

## 📋 Étapes pour démarrer le projet complet

### 1️⃣ Démarrer le Backend Django

#### Option A : Installation locale

```bash
# Aller dans le dossier backend
cd backend

# Créer un environnement virtuel (si pas déjà fait)
python -m venv venv

# Activer l'environnement virtuel
# Sur Windows:
venv\Scripts\activate
# Sur Linux/Mac:
source venv/bin/activate

# Installer les dépendances
pip install -r requirements.txt

# Créer le fichier .env (si pas déjà créé)
copy .env.example .env  # Windows
# ou
cp .env.example .env    # Linux/Mac

# Éditer .env et configurer la base de données
# Par défaut, il faut créer une base PostgreSQL nommée 'animal_tracking'

# Créer la base de données (si pas déjà créée)
# Option 1: Avec psql
psql -U postgres
CREATE DATABASE animal_tracking;
\q

# Option 2: Ou modifier .env pour utiliser SQLite temporairement (voir ci-dessous)

# Exécuter les migrations
python manage.py migrate

# Créer un superutilisateur
python manage.py createsuperuser

# Démarrer le serveur
python manage.py runserver
```

Le backend sera accessible sur `http://localhost:8000`

#### Option B : Avec Docker (recommandé)

```bash
cd backend
docker-compose up --build
```

Dans un autre terminal :
```bash
docker-compose exec web python manage.py createsuperuser
```

### 2️⃣ Démarrer le Frontend React

```bash
# Dans le dossier racine du projet (pas backend/)
npm install
npm run dev
```

Le frontend sera accessible sur `http://localhost:3000`

## 🔧 Configuration rapide SQLite (pour tester sans PostgreSQL)

Si vous n'avez pas PostgreSQL installé, vous pouvez temporairement utiliser SQLite :

1. Modifier `backend/config/settings.py` :

```python
# Remplacer la configuration DATABASES par:
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

2. Supprimer `psycopg2-binary` de `requirements.txt` ou l'ignorer

3. Exécuter les migrations normalement

⚠️ **Note**: SQLite n'est pas recommandé pour la production, mais fonctionne bien pour le développement.

## ✅ Vérification

Une fois le backend démarré, vous devriez pouvoir :

1. Accéder à l'admin Django : `http://localhost:8000/admin/`
2. Voir l'API : `http://localhost:8000/api/`
3. Le frontend devrait pouvoir se connecter automatiquement

## 🐛 Dépannage

### Backend ne démarre pas

- Vérifier que Python 3.11+ est installé : `python --version`
- Vérifier que toutes les dépendances sont installées : `pip list`
- Vérifier les logs d'erreur dans le terminal

### Erreur de base de données

- Vérifier que PostgreSQL est installé et démarré
- Vérifier les credentials dans `.env`
- Ou utiliser SQLite temporairement (voir ci-dessus)

### Erreur CORS

- Vérifier que `CORS_ALLOWED_ORIGINS` dans `backend/.env` inclut `http://localhost:3000`
- Ou temporairement dans `settings.py`, ajouter :
  ```python
  CORS_ALLOW_ALL_ORIGINS = True  # Seulement pour le développement
  ```

## 📚 Documentation complète

- Backend : Voir `backend/README.md`
- Frontend : Voir `README.md` (racine)
- API : Voir `API_STRUCTURE.md`



