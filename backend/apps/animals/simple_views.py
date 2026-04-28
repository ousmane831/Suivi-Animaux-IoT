from rest_framework.viewsets import ViewSet
from rest_framework.response import Response
from rest_framework import status
import json
import os

# Chemins des fichiers de données
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ANIMALS_FILE = os.path.join(BASE_DIR, '..', 'animals_data.json')
ALERTS_FILE = os.path.join(BASE_DIR, '..', 'alerts_data.json')

def load_animals():
    """Charger les animaux depuis le fichier JSON"""
    try:
        with open(ANIMALS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return []

def save_animals(animals):
    """Sauvegarder les animaux dans le fichier JSON"""
    with open(ANIMALS_FILE, 'w', encoding='utf-8') as f:
        json.dump(animals, f, ensure_ascii=False, indent=2)

def load_alerts():
    """Charger les alertes depuis le fichier JSON"""
    try:
        with open(ALERTS_FILE, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return []

def save_alerts(alerts):
    """Sauvegarder les alertes dans le fichier JSON"""
    with open(ALERTS_FILE, 'w', encoding='utf-8') as f:
        json.dump(alerts, f, ensure_ascii=False, indent=2)

# Variables globales initialisées au démarrage
ANIMALS_DATA = load_animals()
ALERTS_DATA = load_alerts()
NEXT_ID = max([a.get('id', 0) for a in ANIMALS_DATA], default=0) + 1
NEXT_ALERT_ID = max([a.get('id', 0) for a in ALERTS_DATA], default=0) + 1

class SimpleAnimalViewSet(ViewSet):
    """
    ViewSet simple pour les animaux (avec stockage en mémoire)
    """

    def list(self, request):
        return Response(ANIMALS_DATA)

    def retrieve(self, request, pk=None):
        animal = next((a for a in ANIMALS_DATA if a["id"] == int(pk)), None)
        if animal:
            return Response(animal)
        return Response({"error": "Animal non trouvé"}, status=status.HTTP_404_NOT_FOUND)
    
    def locations(self, request, pk=None):
        """Retourner les localisations d'un animal"""
        return Response([
            {
                "id": 1,
                "latitude": 14.7167,
                "longitude": -17.4677,
                "timestamp": "2025-12-26T12:00:00Z",
                "accuracy": 10.0
            },
            {
                "id": 2,
                "latitude": 14.7180,
                "longitude": -17.4690,
                "timestamp": "2025-12-26T11:30:00Z",
                "accuracy": 8.5
            }
        ])
    
    def create(self, request):
        """Créer un nouvel animal"""
        global NEXT_ID
        data = request.data
        new_animal = {
            "id": NEXT_ID,
            "name": data.get("name", "Nouvel animal"),
            "species": data.get("species", "cow"),
            "status": "active",
            "battery_level": 100,
            "last_seen": "2025-12-26T12:00:00Z",
            "last_location": {
                "latitude": 14.7167 + (NEXT_ID * 0.01),  # Légère variation
                "longitude": -17.4677 + (NEXT_ID * 0.01),
                "timestamp": "2025-12-26T12:00:00Z"
            }
        }
        ANIMALS_DATA.append(new_animal)
        save_animals(ANIMALS_DATA)  # Sauvegarder immédiatement
        NEXT_ID += 1
        return Response(new_animal, status=status.HTTP_201_CREATED)
    
    def update(self, request, pk=None):
        """Mettre à jour un animal"""
        animal = next((a for a in ANIMALS_DATA if a["id"] == int(pk)), None)
        if animal:
            data = request.data
            animal["name"] = data.get("name", animal["name"])
            animal["species"] = data.get("species", animal["species"])
            save_animals(ANIMALS_DATA)  # Sauvegarder immédiatement
            return Response(animal)
        return Response({"error": "Animal non trouvé"}, status=status.HTTP_404_NOT_FOUND)
    
    def destroy(self, request, pk=None):
        """Supprimer un animal"""
        global ANIMALS_DATA
        animal_index = next((i for i, a in enumerate(ANIMALS_DATA) if a["id"] == int(pk)), None)
        if animal_index is not None:
            ANIMALS_DATA.pop(animal_index)
            save_animals(ANIMALS_DATA)  # Sauvegarder immédiatement
            return Response({"message": f"Animal {pk} supprimé avec succès"}, status=status.HTTP_204_NO_CONTENT)
        return Response({"error": "Animal non trouvé"}, status=status.HTTP_404_NOT_FOUND)


class SimpleAlertViewSet(ViewSet):
    """
    ViewSet simple pour les alertes (avec stockage en mémoire)
    """

    def list(self, request):
        """Lister toutes les alertes avec filtres"""
        alerts = ALERTS_DATA
        
        # Filtrer par statut de lecture
        is_read = request.query_params.get('is_read')
        if is_read is not None:
            is_read_bool = is_read.lower() == 'true'
            alerts = [a for a in alerts if a['is_read'] == is_read_bool]
        
        # Trier par date (plus récent d'abord)
        alerts.sort(key=lambda x: x['created_at'], reverse=True)
        
        return Response(alerts)

    def retrieve(self, request, pk=None):
        """Récupérer une alerte spécifique"""
        alert = next((a for a in ALERTS_DATA if a["id"] == int(pk)), None)
        if alert:
            return Response(alert)
        return Response({"error": "Alerte non trouvée"}, status=status.HTTP_404_NOT_FOUND)

    def mark_as_read(self, request, pk=None):
        """Marquer une alerte comme lue"""
        alert = next((a for a in ALERTS_DATA if a["id"] == int(pk)), None)
        if alert:
            alert['is_read'] = True
            save_alerts(ALERTS_DATA)  # Sauvegarder immédiatement
            return Response(alert)
        return Response({"error": "Alerte non trouvée"}, status=status.HTTP_404_NOT_FOUND)

    def mark_all_as_read(self, request):
        """Marquer toutes les alertes comme lues"""
        for alert in ALERTS_DATA:
            alert['is_read'] = True
        save_alerts(ALERTS_DATA)  # Sauvegarder immédiatement
        return Response({"message": "Toutes les alertes ont été marquées comme lues"})
