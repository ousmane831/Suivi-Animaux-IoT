from rest_framework import serializers
from .models import Location
from apps.devices.serializers import DeviceSerializer


class LocationSerializer(serializers.ModelSerializer):
    """Serializer for Location model."""
    
    device_detail = DeviceSerializer(source='device', read_only=True)
    
    class Meta:
        model = Location
        fields = [
            'id', 'device', 'device_detail', 'latitude', 'longitude',
            'accuracy', 'battery_level', 'timestamp'
        ]
        read_only_fields = ['id', 'timestamp']


class IOTLocationSerializer(serializers.Serializer):
    """
    Serializer for IoT device location submission.
    Used by devices to send their location data.
    """
    latitude = serializers.FloatField(
        min_value=-90,
        max_value=90,
        required=True
    )
    longitude = serializers.FloatField(
        min_value=-180,
        max_value=180,
        required=True
    )
    accuracy = serializers.FloatField(
        min_value=0,
        required=False,
        allow_null=True
    )
    battery_level = serializers.IntegerField(
        min_value=0,
        max_value=100,
        required=False,
        allow_null=True
    )
    
    def create(self, validated_data):
        """Create location record using device from authentication."""
        device = self.context['device']
        
        from apps.locations.services import create_location_from_device
        
        location = create_location_from_device(
            device=device,
            latitude=validated_data['latitude'],
            longitude=validated_data['longitude'],
            accuracy=validated_data.get('accuracy'),
            battery_level=validated_data.get('battery_level'),
        )
        
        return location



