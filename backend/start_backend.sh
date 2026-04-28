#!/bin/bash
# Script pour démarrer le backend Django (Linux/Mac)

echo "========================================"
echo "Démarrage du backend Django"
echo "========================================"

# Activer l'environnement virtuel si il existe
if [ -f "venv/bin/activate" ]; then
    source venv/bin/activate
    echo "Environnement virtuel activé"
else
    echo "Avertissement: Environnement virtuel non trouvé"
    echo "Créer un environnement virtuel avec: python -m venv venv"
fi

# Vérifier si .env existe
if [ ! -f ".env" ]; then
    echo "Fichier .env non trouvé, copie de .env.example..."
    cp .env.example .env
    echo "Veillez configurer .env avant de continuer"
    exit 1
fi

# Installer les dépendances
echo "Vérification des dépendances..."
pip install -r requirements.txt --quiet

# Exécuter les migrations
echo "Exécution des migrations..."
python manage.py migrate

# Démarrer le serveur
echo "Démarrage du serveur Django..."
echo "Le serveur sera accessible sur http://localhost:8000"
python manage.py runserver



