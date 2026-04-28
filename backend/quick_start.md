# 🚀 Démarrage rapide du Backend

## Méthode la plus rapide (SQLite)

1. **Créer l'environnement virtuel :**
   ```bash
   python -m venv venv
   
   # Windows:
   venv\Scripts\activate
   
   # Linux/Mac:
   source venv/bin/activate
   ```

2. **Installer les dépendances :**
   ```bash
   pip install -r requirements.txt
   ```

3. **Configurer .env :**
   ```bash
   copy .env.example .env  # Windows
   # ou
   cp .env.example .env    # Linux/Mac
   ```
   
   Le fichier `.env` est déjà configuré pour utiliser SQLite par défaut.

4. **Exécuter les migrations :**
   ```bash
   python manage.py migrate
   ```

5. **Créer un superutilisateur :**
   ```bash
   python manage.py createsuperuser
   ```

6. **Démarrer le serveur :**
   ```bash
   python manage.py runserver
   ```

Le backend sera accessible sur `http://localhost:8000`

## Scripts de démarrage automatique

### Windows
```bash
start_backend.bat
```

### Linux/Mac
```bash
chmod +x start_backend.sh
./start_backend.sh
```

## Vérification

1. Ouvrir `http://localhost:8000/admin/` - Devrait afficher la page de connexion admin
2. Ouvrir `http://localhost:8000/api/` - Devrait retourner une erreur 404 (normal, pas de route racine)

## Avec PostgreSQL (production)

1. Installer PostgreSQL
2. Créer la base de données :
   ```sql
   CREATE DATABASE animal_tracking;
   ```
3. Modifier `.env` :
   ```
   DB_ENGINE=postgresql
   DB_NAME=animal_tracking
   DB_USER=postgres
   DB_PASSWORD=votre_mot_de_passe
   ```
4. Suivre les étapes 4-6 ci-dessus

## Problèmes courants

### Module not found
- Vérifier que l'environnement virtuel est activé
- Réinstaller les dépendances : `pip install -r requirements.txt`

### Port 8000 déjà utilisé
- Changer le port : `python manage.py runserver 8001`
- Ou arrêter le processus utilisant le port 8000

### Migrations échouent
- Supprimer `db.sqlite3` (si SQLite) et réexécuter les migrations
- Vérifier les logs d'erreur pour plus de détails



