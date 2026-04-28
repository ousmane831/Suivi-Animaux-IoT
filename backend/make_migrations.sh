#!/bin/bash
# Script pour créer les migrations

python manage.py makemigrations users
python manage.py makemigrations animals
python manage.py makemigrations devices
python manage.py makemigrations locations
python manage.py makemigrations alerts
python manage.py migrate



