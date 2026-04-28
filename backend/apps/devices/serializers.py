from rest_framework import serializers
from .models import Device
from apps.animals.serializers import AnimalSerializer


class DeviceSerializer(serializers.ModelSerializer):
    """Serializer for Device model."""
    
    animal_detail = AnimalSerializer(source='animal', read_only=True)
    
    class Meta:
        model = Device
        fields = [
            'id', 'device_id', 'animal', 'animal_detail', 'api_key',
            'battery_level', 'last_seen', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'api_key', 'created_at', 'updated_at']
        extra_kwargs = {
            'device_id': {'required': True},
            'animal': {'required': True},
        }



