from rest_framework import viewsets, status
from rest_framework.decorators import action, authentication_classes, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.authentication import SessionAuthentication, BasicAuthentication
from rest_framework import filters
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404
from django.db import models
from .models import Animal, GeoFence, Herd
from .serializers import (
    AnimalSerializer,
    AnimalDetailSerializer,
    GeoFenceSerializer,
    HerdSerializer
)
from .permissions import IsAnimalOwner, IsGeoFenceOwner
from apps.users.permissions import CanManageAnimals, CanManageGeofences
# from .services import GeofencingService  # TODO: Implémenter ce service

class AnimalViewSet(viewsets.ModelViewSet):
    """ViewSet for Animal model."""
    
    serializer_class = AnimalSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['species']
    search_fields = ['name', 'tag_id']
    ordering_fields = ['created_at', 'name']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """Return animals based on user role."""
        user = self.request.user
        
        # Si l'utilisateur n'est pas authentifié, retourner vide
        if not user or not user.is_authenticated:
            return Animal.objects.none()
        
        # Admin peut voir tous les animaux
        if hasattr(user, 'is_admin_user') and user.is_admin_user:
            return Animal.objects.all()
        
        # Owner peut voir ses propres animaux
        if hasattr(user, 'is_owner') and user.is_owner:
            return Animal.objects.filter(owner=user)
        
        # Par défaut, retourner les animaux de l'utilisateur connecté
        return Animal.objects.filter(owner=user)
    
    def get_serializer_class(self):
        """Return appropriate serializer class."""
        if self.action == 'retrieve':
            return AnimalDetailSerializer
        return AnimalSerializer
    
    def perform_create(self, serializer):
        """Set the owner to the current user."""
        serializer.save(owner=self.request.user)
    
    def get_permissions(self):
        """Return appropriate permissions."""
        if self.action in ['update', 'partial_update', 'destroy']:
            permission_classes = [CanManageAnimals]
        else:
            permission_classes = [CanManageAnimals]
        return [permission() for permission in permission_classes]
    
    @action(detail=True, methods=['get'])
    def locations(self, request, pk=None):
        """Retourner les localisations d'un animal"""
        animal = self.get_object()
        
        # Récupérer les locations via le device de l'animal
        if hasattr(animal, 'device'):
            locations = animal.device.locations.all()[:50]  # Limiter à 50 dernières positions
            location_data = []
            for loc in locations:
                location_data.append({
                    'id': loc.id,
                    'latitude': loc.latitude,
                    'longitude': loc.longitude,
                    'timestamp': loc.timestamp.isoformat(),
                    'accuracy': loc.accuracy,
                    'battery_level': loc.battery_level
                })
            return Response(location_data)
        
        # Retourner des données fictives avec localisation pour la carte
        return Response([
            {
                "id": 1,
                "latitude": 14.7167 + (animal.id * 0.001),  # Légère variation par animal
                "longitude": -17.4677 + (animal.id * 0.001),
                "timestamp": "2025-12-26T12:00:00Z",
                "accuracy": 10.0,
                "battery_level": 85
            },
            {
                "id": 2,
                "latitude": 14.7180 + (animal.id * 0.001),
                "longitude": -17.4690 + (animal.id * 0.001),
                "timestamp": "2025-12-26T11:30:00Z",
                "accuracy": 8.5,
                "battery_level": 87
            }
        ])


class GeoFenceViewSet(viewsets.ModelViewSet):
    """ViewSet for GeoFence model."""
    
    serializer_class = GeoFenceSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['zone_type', 'animal', 'herd', 'is_active']
    ordering_fields = ['created_at', 'name']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """Return geofences based on user role and ownership."""
        user = self.request.user
        
        # Admin can see all geofences
        if hasattr(user, 'is_admin_user') and user.is_admin_user:
            return GeoFence.objects.all()
        
        # Owner can see their animals' and herds' geofences
        if hasattr(user, 'is_owner') and user.is_owner:
            return GeoFence.objects.filter(
                models.Q(animal__owner=user) | models.Q(herd__owner=user)
            ).distinct()
        
        return GeoFence.objects.none()
    
    def perform_create(self, serializer):
        """Set owner automatically based on zone type."""
        zone_data = serializer.validated_data
        zone_type = zone_data.get('zone_type', 'animal')
        
        if zone_type == 'herd':
            # Vérifier que l'utilisateur possède le troupeau
            herd = zone_data.get('herd')
            if herd and herd.owner != self.request.user:
                from rest_framework import serializers
                raise serializers.ValidationError("Vous ne pouvez pas créer de zone pour ce troupeau")
            # La zone sera liée au troupeau, pas besoin de owner explicite
            serializer.save()
        elif zone_type == 'animal':
            # Vérifier que l'utilisateur possède l'animal
            animal = zone_data.get('animal')
            if animal and animal.owner != self.request.user:
                from rest_framework import serializers
                raise serializers.ValidationError("Vous ne pouvez pas créer de zone pour cet animal")
            # La zone sera liée à l'animal, pas besoin de owner explicite
            serializer.save()
        else:
            # Cas par défaut - ne devrait pas arriver
            serializer.save()
    
    @action(detail=False, methods=['post'])
    def check_geofence(self, request):
        """Vérifier si un animal est dans sa zone"""
        # TODO: Implémenter cette méthode quand GeofencingService sera disponible
        return Response({'message': 'Fonctionnalité non implémentée pour le moment'})
    
    @action(detail=False, methods=['get'])
    def animals_outside(self, request):
        """Lister les animaux actuellement hors de leur zone"""
        # TODO: Implémenter cette méthode quand GeofencingService sera disponible
        return Response({'animals_outside': []})
    
    def _can_access_animal(self, animal):
        """Vérifier si l'utilisateur peut accéder à cet animal"""
        user = self.request.user
        
        if hasattr(user, 'is_admin_user') and user.is_admin_user:
            return True
        
        if hasattr(user, 'is_owner') and user.is_owner and animal.owner == user:
            return True
        
        return False


class HerdViewSet(viewsets.ModelViewSet):
    """ViewSet for Herd model."""
    
    serializer_class = HerdSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['owner']
    search_fields = ['name', 'description']
    ordering_fields = ['created_at', 'name']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """Return herds based on user role."""
        user = self.request.user
        
        # Admin can see all herds
        if hasattr(user, 'is_admin_user') and user.is_admin_user:
            return Herd.objects.all()
        
        # Owner can see their herds
        if hasattr(user, 'is_owner') and user.is_owner:
            return Herd.objects.filter(owner=user)
        
        return Herd.objects.none()
    
    def perform_create(self, serializer):
        """Set owner to current user."""
        serializer.save(owner=self.request.user)
    
    @action(detail=True, methods=['post'])
    def add_animal(self, request, pk=None):
        """Ajouter un animal à un troupeau"""
        herd = self.get_object()
        animal_id = request.data.get('animal_id')
        
        if not animal_id:
            return Response(
                {'error': 'animal_id est requis'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            animal = Animal.objects.get(id=animal_id)
            
            # Vérifier que l'utilisateur peut modifier cet animal
            if animal.owner != request.user:
                return Response(
                    {'error': 'Vous ne pouvez pas modifier cet animal'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            animal.herd = herd
            animal.save()
            
            return Response({
                'message': f'{animal.name} a été ajouté au troupeau {herd.name}'
            })
            
        except Animal.DoesNotExist:
            return Response(
                {'error': 'Animal non trouvé'},
                status=status.HTTP_404_NOT_FOUND
            )
    
    @action(detail=True, methods=['post'])
    def remove_animal(self, request, pk=None):
        """Retirer un animal d'un troupeau"""
        herd = self.get_object()
        animal_id = request.data.get('animal_id')
        
        if not animal_id:
            return Response(
                {'error': 'animal_id est requis'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            animal = Animal.objects.get(id=animal_id)
            
            # Vérifier que l'utilisateur peut modifier cet animal
            if animal.owner != request.user:
                return Response(
                    {'error': 'Vous ne pouvez pas modifier cet animal'},
                    status=status.HTTP_403_FORBIDDEN
                )
            
            if animal.herd != herd:
                return Response(
                    {'error': 'Cet animal n\'est pas dans ce troupeau'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            animal.herd = None
            animal.save()
            
            return Response({
                'message': f'{animal.name} a été retiré du troupeau {herd.name}'
            })
            
        except Animal.DoesNotExist:
            return Response(
                {'error': 'Animal non trouvé'},
                status=status.HTTP_404_NOT_FOUND
            )
