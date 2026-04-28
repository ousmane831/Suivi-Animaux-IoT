from rest_framework import serializers
from .models import Alert
from apps.animals.serializers import AnimalSerializer


class AlertSerializer(serializers.ModelSerializer):
    """Serializer for Alert model."""
    
    alert_type_display = serializers.CharField(source='get_alert_type_display', read_only=True)
    severity_display = serializers.CharField(source='get_severity_display', read_only=True)
    animal_detail = AnimalSerializer(source='animal', read_only=True)
    
    class Meta:
        model = Alert
        fields = [
            'id', 'animal', 'animal_detail', 'alert_type', 'alert_type_display',
            'title', 'message', 'severity', 'severity_display', 'is_read',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']



