import secrets
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from apps.animals.models import Animal


class Device(models.Model):
    """Model representing an IoT device (sensor) attached to an animal."""
    
    device_id = models.CharField(
        max_length=100,
        unique=True,
        verbose_name='ID du dispositif',
        help_text='Identifiant unique du capteur IoT'
    )
    animal = models.OneToOneField(
        Animal,
        on_delete=models.CASCADE,
        related_name='device',
        verbose_name='Animal'
    )
    api_key = models.CharField(
        max_length=64,
        unique=True,
        editable=False,
        verbose_name='Clé API'
    )
    battery_level = models.IntegerField(
        null=True,
        blank=True,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        verbose_name='Niveau de batterie (%)',
        help_text='Niveau de batterie en pourcentage (0-100)'
    )
    last_seen = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name='Dernière communication'
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name='Actif'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Dispositif'
        verbose_name_plural = 'Dispositifs'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.device_id} - {self.animal.name}"
    
    def save(self, *args, **kwargs):
        """Generate API key if not set."""
        if not self.api_key:
            self.api_key = secrets.token_urlsafe(32)
        super().save(*args, **kwargs)
    
    def generate_new_api_key(self):
        """Generate a new API key for the device."""
        self.api_key = secrets.token_urlsafe(32)
        self.save(update_fields=['api_key'])
        return self.api_key



