from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from django.db.models import Q
from .models import Alert
from .serializers import AlertSerializer


class AlertViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Alert model."""
    
    serializer_class = AlertSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['alert_type', 'severity', 'is_read', 'animal']
    search_fields = ['title', 'message', 'animal__name']
    ordering_fields = ['created_at', 'severity']
    ordering = ['-created_at']
    
    def get_queryset(self):
        """Return alerts for animals owned by the current user."""
        return Alert.objects.filter(animal__owner=self.request.user)
    
    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        """Mark an alert as read."""
        alert = self.get_object()
        alert.is_read = True
        alert.save()
        return Response({
            'message': 'Alerte marquée comme lue',
            'alert': AlertSerializer(alert).data
        })
    
    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        """Mark all unread alerts as read for the current user."""
        count = self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({
            'message': f'{count} alerte(s) marquée(s) comme lue(s)',
            'updated_count': count
        }, status=status.HTTP_200_OK)



