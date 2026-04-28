from django.contrib.auth.models import AbstractUser
from django.db import models


class Role(models.Model):
    """
    Rôle utilisateur pour le système de suivi d'animaux.
    """
    ROLE_CHOICES = [
        ('owner', 'Éleveur'),
        ('secondary_user', 'Utilisateur secondaire'),
        ('admin', 'Admin'),
    ]
    
    name = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        unique=True,
        verbose_name='Nom du rôle'
    )
    description = models.TextField(
        blank=True,
        verbose_name='Description'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Rôle'
        verbose_name_plural = 'Rôles'
        ordering = ['name']
    
    def __str__(self):
        return self.get_name_display()


class UserRole(models.Model):
    """
    Association entre un utilisateur et son rôle.
    """
    user = models.OneToOneField(
        'User',
        on_delete=models.CASCADE,
        related_name='user_role',
        verbose_name='Utilisateur'
    )
    role = models.ForeignKey(
        Role,
        on_delete=models.CASCADE,
        related_name='role_users',
        verbose_name='Rôle'
    )
    assigned_by = models.ForeignKey(
        'User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_roles',
        verbose_name='Assigné par'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name = 'Rôle utilisateur'
        verbose_name_plural = 'Rôles utilisateurs'
        unique_together = ['user', 'role']
    
    def __str__(self):
        return f"{self.user.email} - {self.role.get_name_display()}"


class User(AbstractUser):
    """
    Custom User model extending Django's AbstractUser.
    """
    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True,
        help_text="Numéro de téléphone de l'éleveur"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'
        ordering = ['-created_at']

    def __str__(self):
        return self.email or self.username
    
    @property
    def role(self):
        """Get user's role."""
        try:
            user_role = self.user_role
            return user_role.role
        except UserRole.DoesNotExist:
            return None
    
    @property
    def role_name(self):
        """Get user's role name."""
        role = self.role
        return role.name if role else None
    
    @property
    def is_owner(self):
        """Check if user is an owner."""
        return self.role_name == 'owner'
    
    @property
    def is_secondary_user(self):
        """Check if user is a secondary user."""
        return self.role_name == 'secondary_user'
    
    @property
    def is_admin_user(self):
        """Check if user is an admin."""
        return self.role_name == 'admin'
    
    def has_permission(self, permission):
        """Check if user has specific permission based on role."""
        role_permissions = {
            'owner': [
                'view_own_animals', 'create_animals', 'update_own_animals', 'delete_own_animals',
                'manage_geofences', 'receive_alerts', 'view_animal_history'
            ],
            'secondary_user': [
                'view_assigned_animals', 'receive_alerts'
            ],
            'admin': [
                'view_all_animals', 'manage_all_users', 'manage_devices', 'view_global_stats',
                'manage_global_alerts', 'block_devices', 'assign_roles'
            ]
        }
        
        user_permissions = role_permissions.get(self.role_name, [])
        return permission in user_permissions



