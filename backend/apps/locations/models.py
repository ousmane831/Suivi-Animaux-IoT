from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.devices.models import Device


class Location(models.Model):
    """Model representing a GPS location from an IoT device."""
    
    device = models.ForeignKey(
        Device,
        on_delete=models.CASCADE,
        related_name='locations',
        verbose_name='Dispositif'
    )
    latitude = models.FloatField(
        validators=[MinValueValidator(-90), MaxValueValidator(90)],
        verbose_name='Latitude'
    )
    longitude = models.FloatField(
        validators=[MinValueValidator(-180), MaxValueValidator(180)],
        verbose_name='Longitude'
    )
    accuracy = models.FloatField(
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        verbose_name='Précision (m)',
        help_text='Précision GPS en mètres'
    )
    battery_level = models.IntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name='Niveau de batterie (%)'
    )
    timestamp = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Horodatage'
    )
    
    class Meta:
        verbose_name = 'Position'
        verbose_name_plural = 'Positions'
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['device', '-timestamp']),
            models.Index(fields=['-timestamp']),
        ]
    
    def __str__(self):
        return f"{self.device.device_id} - {self.timestamp}"
    
    def save(self, *args, **kwargs):
        """Update device's last_seen and battery_level on save."""
        super().save(*args, **kwargs)
        
        # Update device's last_seen
        self.device.last_seen = self.timestamp
        update_fields = ['last_seen']
        
        # Update device's battery_level if provided
        if self.battery_level is not None:
            self.device.battery_level = self.battery_level
            update_fields.append('battery_level')
        
        self.device.save(update_fields=update_fields)



