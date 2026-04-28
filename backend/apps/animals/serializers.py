from rest_framework import serializers
from .models import Animal, GeoFence, Herd


class HerdSerializer(serializers.ModelSerializer):
    """Serializer for Herd model."""
    
    animals_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Herd
        fields = [
            'id', 'name', 'description', 'animals_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_animals_count(self, obj):
        return obj.animals.count()


class GeoFenceSerializer(serializers.ModelSerializer):
    """Serializer for GeoFence model."""
    
    zone_type_display = serializers.CharField(source='get_zone_type_display', read_only=True)
    animal_name = serializers.CharField(source='animal.name', read_only=True)
    herd_name = serializers.CharField(source='herd.name', read_only=True)
    
    class Meta:
        model = GeoFence
        fields = [
            'id', 'name', 'zone_type', 'zone_type_display',
            'animal', 'animal_name', 'herd', 'herd_name',
            'center_latitude', 'center_longitude', 'radius', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AnimalSerializer(serializers.ModelSerializer):
    """Serializer for Animal model."""
    
    species_display = serializers.CharField(source='get_species_display', read_only=True)
    owner_email = serializers.EmailField(source='owner.email', read_only=True)
    herd_name = serializers.CharField(source='herd.name', read_only=True)
    
    # Ajouter les propriétés manquantes pour la carte
    status = serializers.ReadOnlyField()
    battery_level = serializers.ReadOnlyField()
    last_seen = serializers.ReadOnlyField()
    last_location = serializers.ReadOnlyField()
    
    class Meta:
        model = Animal
        fields = [
            'id', 'name', 'species', 'species_display', 'tag_id', 'owner',
            'owner_email', 'herd', 'herd_name', 'created_at', 'updated_at',
            'status', 'battery_level', 'last_seen', 'last_location'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class AnimalDetailSerializer(AnimalSerializer):
    """Detailed serializer for Animal model with geofence info."""
    
    geofences = GeoFenceSerializer(many=True, read_only=True)
    
    class Meta(AnimalSerializer.Meta):
        fields = AnimalSerializer.Meta.fields + ['geofences']



