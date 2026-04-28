from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .simple_api_views import zones_list, herds_list
from .views import AnimalViewSet, GeoFenceViewSet, HerdViewSet
from apps.alerts.views import AlertViewSet

router = DefaultRouter()
router.register(r'animals', AnimalViewSet, basename='animal')
router.register(r'alerts', AlertViewSet, basename='alert')
router.register(r'geofences', GeoFenceViewSet, basename='geofence')
router.register(r'herds', HerdViewSet, basename='herd')

app_name = 'animals'

urlpatterns = [
    path('', include(router.urls)),
    # Garder les anciens endpoints pour compatibilité
    path('zones/', zones_list, name='zones-list'),
    path('herds/', herds_list, name='herds-list'),
    # Endpoint pour les localisations d'un animal (géré par l'action du ViewSet)
    # path('animals/<int:pk>/locations/', SimpleAnimalViewSet.as_view({'get': 'locations'}), name='animal-locations'),
]
