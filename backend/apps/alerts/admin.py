from django.contrib import admin
from .models import Alert


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ['animal', 'alert_type', 'severity', 'is_read', 'created_at']
    list_filter = ['alert_type', 'severity', 'is_read', 'created_at']
    search_fields = ['animal__name', 'message', 'title']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'created_at'
    actions = ['mark_as_read', 'mark_as_unread']
    
    def mark_as_read(self, request, queryset):
        """Admin action to mark alerts as read."""
        count = queryset.update(is_read=True)
        self.message_user(request, f'{count} alerte(s) marquée(s) comme lue(s).')
    mark_as_read.short_description = 'Marquer comme lues'
    
    def mark_as_unread(self, request, queryset):
        """Admin action to mark alerts as unread."""
        count = queryset.update(is_read=False)
        self.message_user(request, f'{count} alerte(s) marquée(s) comme non lue(s).')
    mark_as_unread.short_description = 'Marquer comme non lues'



