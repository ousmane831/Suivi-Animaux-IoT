from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.contrib.auth import get_user_model
from .models import Device
from .serializers import DeviceSerializer
from apps.animals.models import Animal

User = get_user_model()


class DeviceViewSet(viewsets.ModelViewSet):
    """ViewSet for Device model."""
    
    serializer_class = DeviceSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'device_id'
    
    def get_queryset(self):
        """Return devices for animals owned by the current user."""
        return Device.objects.filter(animal__owner=self.request.user)
    
    def perform_create(self, serializer):
        """Ensure the animal belongs to the current user."""
        animal_id = self.request.data.get('animal')
        animal = Animal.objects.get(id=animal_id, owner=self.request.user)
        
        # Check if animal already has a device
        if Device.objects.filter(animal=animal).exists():
            raise serializers.ValidationError({
                'animal': 'Cet animal a déjà un dispositif associé.'
            })
        
        serializer.save(animal=animal)
    
    @action(detail=True, methods=['post'])
    def regenerate_api_key(self, request, device_id=None):
        """Regenerate API key for the device."""
        device = self.get_object()
        new_key = device.generate_new_api_key()
        return Response({
            'message': 'Clé API régénérée avec succès',
            'api_key': new_key
        }, status=status.HTTP_200_OK)



