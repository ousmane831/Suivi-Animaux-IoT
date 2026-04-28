# Réinitialiser la base de données

Si vous avez des problèmes de migrations, vous pouvez réinitialiser la base de données SQLite :

## Windows PowerShell
```powershell
Remove-Item db.sqlite3
venv\Scripts\python.exe manage.py migrate
venv\Scripts\python.exe manage.py createsuperuser
```

## Linux/Mac
```bash
rm db.sqlite3
python manage.py migrate
python manage.py createsuperuser
```

⚠️ **Attention** : Cela supprime toutes les données !



