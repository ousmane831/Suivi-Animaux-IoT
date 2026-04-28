from django.contrib import admin
from .models import Animal, GeoFence


@admin.register(Animal)
class AnimalAdmin(admin.ModelAdmin):
    list_display = ['name', 'species', 'tag_id', 'owner', 'status', 'created_at']
    list_filter = ['species', 'owner', 'created_at']
    search_fields = ['name', 'tag_id', 'owner__email']
    readonly_fields = ['created_at', 'updated_at', 'status']


@admin.register(GeoFence)
class GeoFenceAdmin(admin.ModelAdmin):
    list_display = ['name', 'animal', 'center_latitude', 'center_longitude', 'radius', 'is_active']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'animal__name']
    readonly_fields = ['created_at', 'updated_at']



