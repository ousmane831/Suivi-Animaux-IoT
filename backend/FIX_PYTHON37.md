# Configuration pour Python 3.7

Votre environnement utilise Python 3.7.9. Le fichier `requirements.txt` a été adapté pour cette version.

## Installation

1. **Mettre à jour pip** (si pas déjà fait) :
   ```powershell
   python -m pip install --upgrade pip
   ```

2. **Activer l'environnement virtuel** :
   ```powershell
   venv\Scripts\activate
   ```

3. **Installer les dépendances** :
   ```powershell
   pip install -r requirements.txt
   ```

## Notes importantes

- **PostgreSQL optionnel** : Le fichier `psycopg2-binary` a été retiré de requirements.txt car il nécessite une compilation. Si vous utilisez SQLite (recommandé pour débuter), vous n'en avez pas besoin.
- Si vous avez besoin de PostgreSQL plus tard, installez-le séparément : `pip install psycopg2-binary==2.9.9`

## Si vous rencontrez des erreurs d'installation

Certains packages peuvent nécessiter des outils de compilation. Dans ce cas :

1. **Option 1 - Utiliser des versions pré-compilées** :
   ```powershell
   pip install --only-binary :all: -r requirements.txt
   ```

2. **Option 2 - Installer package par package** :
   ```powershell
   pip install Django==3.2.25
   pip install djangorestframework==3.14.0
   pip install djangorestframework-simplejwt==5.3.0
   pip install python-decouple==3.8
   pip install django-cors-headers==4.3.1
   pip install django-filter==23.3
   pip install celery==5.3.4
   pip install redis==5.0.1
   pip install Pillow==10.1.0
   ```

3. **Option 3 - Ignorer les packages optionnels** :
   Si Celery/Redis posent problème, vous pouvez les ignorer pour le MVP :
   - Retirer `celery==5.3.4` et `redis==5.0.1` de requirements.txt
   - L'application fonctionnera sans les tâches asynchrones

## Vérification

Une fois installé, vérifier :
```powershell
python manage.py check
```

Puis créer les migrations :
```powershell
python manage.py makemigrations
python manage.py migrate
```



