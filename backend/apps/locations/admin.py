from django.contrib import admin
from .models import Location


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ['device', 'latitude', 'longitude', 'battery_level', 'timestamp']
    list_filter = ['timestamp', 'device']
    search_fields = ['device__device_id', 'device__animal__name']
    readonly_fields = ['timestamp']
    date_hierarchy = 'timestamp'



