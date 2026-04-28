from django.contrib import admin
from .models import Device


@admin.register(Device)
class DeviceAdmin(admin.ModelAdmin):
    list_display = ['device_id', 'animal', 'battery_level', 'is_active', 'last_seen', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['device_id', 'animal__name']
    readonly_fields = ['api_key', 'created_at', 'updated_at']
    actions = ['regenerate_api_keys']
    
    def regenerate_api_keys(self, request, queryset):
        """Admin action to regenerate API keys."""
        count = 0
        for device in queryset:
            device.generate_new_api_key()
            count += 1
        self.message_user(request, f'{count} clé(s) API régénérée(s).')
    regenerate_api_keys.short_description = 'Régénérer les clés API sélectionnées'



