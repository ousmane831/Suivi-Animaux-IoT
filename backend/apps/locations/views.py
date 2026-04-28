from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from .models import Location
from .serializers import LocationSerializer, IOTLocationSerializer
from apps.devices.authentication import DeviceAPIKeyAuthentication


class LocationViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for viewing Location records (users only)."""
    
    serializer_class = LocationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['device', 'device__animal']
    ordering_fields = ['timestamp']
    ordering = ['-timestamp']
    
    def get_queryset(self):
        """Return locations for devices owned by the current user."""
        return Location.objects.filter(
            device__animal__owner=self.request.user
        )
    
    @action(detail=False, methods=['get'])
    def by_animal(self, request):
        """Get locations for a specific animal."""
        animal_id = request.query_params.get('animal_id')
        if not animal_id:
            return Response(
                {'error': 'animal_id parameter is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        locations = self.get_queryset().filter(
            device__animal_id=animal_id
        )
        
        page = self.paginate_queryset(locations)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(locations, many=True)
        return Response(serializer.data)


class IOTLocationView(APIView):
    """
    API endpoint for IoT devices to submit location data.
    Uses API Key authentication.
    """
    authentication_classes = [DeviceAPIKeyAuthentication]
    permission_classes = [AllowAny]  # Authentication handled by DeviceAPIKeyAuthentication
    serializer_class = IOTLocationSerializer
    
    def post(self, request):
        """Receive location data from IoT device."""
        serializer = self.serializer_class(
            data=request.data,
            context={'device': request.user}  # request.user is the Device object
        )
        
        if serializer.is_valid():
            location = serializer.save()
            return Response(
                {
                    'message': 'Position enregistrée avec succès',
                    'location_id': location.id,
                    'timestamp': location.timestamp
                },
                status=status.HTTP_201_CREATED
            )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)



