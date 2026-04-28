from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count, Q
from .models import Animal, GeoFence


class DashboardStatsView(APIView):
    """API view for dashboard statistics."""
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Return dashboard statistics for the current user."""
        user = request.user
        
        # Total animals
        total_animals = Animal.objects.filter(owner=user).count()
        
        # Animals in alert (with unread alerts)
        from apps.alerts.models import Alert
        animals_with_alerts = Alert.objects.filter(
            animal__owner=user,
            is_read=False
        ).values('animal').distinct().count()
        
        # Secure zones count
        secure_zones = GeoFence.objects.filter(
            animal__owner=user,
            is_active=True
        ).count()
        
        # Total unread alerts
        total_alerts_unread = Alert.objects.filter(
            animal__owner=user,
            is_read=False
        ).count()
        
        return Response({
            'total_animals': total_animals,
            'animals_in_alert': animals_with_alerts,
            'secure_zones': secure_zones,
            'total_alerts_unread': total_alerts_unread,
        })



