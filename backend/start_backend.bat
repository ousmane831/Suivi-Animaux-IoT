@echo off
REM Script pour démarrer le backend Django (Windows)

echo ========================================
echo Démarrage du backend Django
echo ========================================

REM Activer l'environnement virtuel si il existe
if exist venv\Scripts\activate.bat (
    call venv\Scripts\activate.bat
    echo Environnement virtuel activé
) else (
    echo Avertissement: Environnement virtuel non trouvé
    echo Créer un environnement virtuel avec: python -m venv venv
)

REM Vérifier si .env existe
if not exist .env (
    echo Fichier .env non trouvé, copie de .env.example...
    copy .env.example .env
    echo Veuillez configurer .env avant de continuer
    pause
    exit /b 1
)

REM Installer les dépendances si requirements.txt a changé
echo Vérification des dépendances...
pip install -r requirements.txt --quiet

REM Exécuter les migrations
echo Exécution des migrations...
python manage.py migrate

REM Démarrer le serveur
echo Démarrage du serveur Django...
echo Le serveur sera accessible sur http://localhost:8000
python manage.py runserver



