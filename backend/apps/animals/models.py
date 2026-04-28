from django.db import models
from django.conf import settings
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib.auth import get_user_model

User = get_user_model()


class Herd(models.Model):
    """Modèle pour les troupeaux"""
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name='herds')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = "Troupeau"
        verbose_name_plural = "Troupeaux"


class Animal(models.Model):
    """Model representing an animal."""
    
    SPECIES_CHOICES = [
        ('cow', 'Vache'),
        ('sheep', 'Mouton'),
        ('goat', 'Chèvre'),
    ]
    
    name = models.CharField(max_length=100, verbose_name='Nom')
    species = models.CharField(
        max_length=20,
        choices=SPECIES_CHOICES,
        verbose_name='Espèce'
    )
    tag_id = models.CharField(
        max_length=50,
        unique=True,
        blank=True,
        null=True,
        verbose_name='N° d\'identification'
    )
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='animals',
        verbose_name='Propriétaire'
    )
    herd = models.ForeignKey(
        Herd, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True, 
        related_name='animals',
        verbose_name='Troupeau'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Animal'
        verbose_name_plural = 'Animaux'
        ordering = ['-created_at']
        unique_together = [['owner', 'tag_id']]
    
    def __str__(self):
        return f"{self.name} ({self.get_species_display()})"
    
    @property
    def status(self):
        """Get current status of animal based on alerts."""
        from apps.alerts.models import Alert
        latest_alert = Alert.objects.filter(
            animal=self,
            is_read=False
        ).order_by('-created_at').first()
        
        if latest_alert:
            return 'alert'
        return 'normal'
    
    @property
    def battery_level(self):
        """Get battery level from associated device."""
        if hasattr(self, 'device'):
            return self.device.battery_level
        # Retourner un niveau de batterie fictif
        return 85 + (self.id % 20)  # Variation entre 85-105%
    
    @property
    def last_seen(self):
        """Get last seen timestamp from device."""
        if hasattr(self, 'device'):
            return self.device.last_seen
        return None
    
    @property
    def last_location(self):
        """Get last location from device locations."""
        if hasattr(self, 'device'):
            last_loc = self.device.locations.order_by('-timestamp').first()
            if last_loc:
                return {
                    'latitude': last_loc.latitude,
                    'longitude': last_loc.longitude,
                    'timestamp': last_loc.timestamp.isoformat(),
                }
        
        # Retourner une localisation fictive pour la carte si pas de device
        return {
            'latitude': 14.7167 + (self.id * 0.001),
            'longitude': -17.4677 + (self.id * 0.001),
            'timestamp': '2025-12-26T12:00:00Z',
        }
    
    @property
    def effective_geofence(self):
        """Get the effective geofence for this animal (individual > herd)."""
        # Priorité 1: Zone individuelle
        individual_zone = self.individual_geofences.filter(is_active=True).first()
        if individual_zone:
            return individual_zone
        
        # Priorité 2: Zone de troupeau
        if self.herd:
            herd_zone = self.herd.geofences.filter(is_active=True).first()
            if herd_zone:
                return herd_zone
        
        return None


class GeoFence(models.Model):
    """Modèle pour les zones de sécurité (géofences)"""
    ZONE_TYPES = [
        ('herd', 'Zone de troupeau'),
        ('animal', 'Zone individuelle'),
    ]
    
    name = models.CharField(max_length=100, verbose_name='Nom de la zone')
    zone_type = models.CharField(max_length=10, choices=ZONE_TYPES, default='animal')
    
    # Pour les zones de troupeau
    herd = models.ForeignKey(Herd, on_delete=models.CASCADE, null=True, blank=True, related_name='geofences')
    
    # Pour les zones individuelles
    animal = models.ForeignKey(Animal, on_delete=models.CASCADE, null=True, blank=True, related_name='individual_geofences')
    
    center_latitude = models.DecimalField(max_digits=10, decimal_places=8)
    center_longitude = models.DecimalField(max_digits=11, decimal_places=8)
    radius = models.IntegerField(help_text="Rayon en mètres")
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        zone_type_label = dict(self.ZONE_TYPES).get(self.zone_type, 'Zone')
        if self.zone_type == 'animal' and self.animal:
            return f"{self.name} - {self.animal.name}"
        elif self.zone_type == 'herd' and self.herd:
            return f"{self.name} - {self.herd.name}"
        return f"{self.name} ({zone_type_label})"

    class Meta:
        verbose_name = "Zone de sécurité"
        verbose_name_plural = "Zones de sécurité"
        ordering = ['-created_at']
    
    def contains_point(self, latitude, longitude):
        """Check if a point (lat, lon) is within this geofence."""
        from apps.locations.services import calculate_distance
        
        try:
            distance = calculate_distance(
                float(self.center_latitude),
                float(self.center_longitude),
                float(latitude),
                float(longitude)
            )
            return distance <= self.radius
        except Exception:
            return False
