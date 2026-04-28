from django.db import models
from django.contrib.auth import get_user_model
from apps.animals.models import Animal

User = get_user_model()


class Alert(models.Model):
    """Model representing an alert for an animal."""
    
    class AlertType(models.TextChoices):
        ZONE_EXIT = 'geofence', 'Sortie de zone'
        BATTERY_LOW = 'low_battery', 'Batterie faible'
        SUSPICIOUS_MOVEMENT = 'suspicious_movement', 'Mouvement suspect'
    
    class Severity(models.TextChoices):
        INFO = 'info', 'Information'
        WARNING = 'warning', 'Avertissement'
        CRITICAL = 'critical', 'Critique'
        MEDIUM = 'medium', 'Moyen'
    
    animal = models.ForeignKey(
        Animal,
        on_delete=models.CASCADE,
        related_name='alerts',
        verbose_name='Animal'
    )
    alert_type = models.CharField(
        max_length=30,
        choices=AlertType.choices,
        verbose_name='Type d\'alerte'
    )
    title = models.CharField(
        max_length=200,
        blank=True,
        null=True,
        verbose_name='Titre'
    )
    message = models.TextField(verbose_name='Message')
    severity = models.CharField(
        max_length=20,
        choices=Severity.choices,
        default=Severity.WARNING,
        verbose_name='Sévérité'
    )
    location_data = models.TextField(
        default='{}',
        blank=True,
        null=True,
        verbose_name='Données de localisation'
    )
    is_read = models.BooleanField(
        default=False,
        verbose_name='Lu'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name = 'Alerte'
        verbose_name_plural = 'Alertes'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['animal', '-created_at']),
            models.Index(fields=['is_read', '-created_at']),
        ]
    
    def __str__(self):
        return f"{self.get_alert_type_display()} - {self.animal.name}"
    
    def save(self, *args, **kwargs):
        """Auto-generate title if not provided."""
        if not self.title:
            self.title = f"{self.get_alert_type_display()}: {self.animal.name}"
        super().save(*args, **kwargs)



