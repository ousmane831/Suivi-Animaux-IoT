# iot_tracking/urls.py (ou ton urls.py principal)
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/animals/', include('apps.animals.urls')),
    path('api/devices/', include('apps.devices.urls')),
    path('api/iot/', include('apps.locations.urls')),
    path('api/alerts/', include('apps.alerts.urls')),

    # Dashboard API
    path('api/dashboard/', include('apps.animals.urls_dashboard')),  # ← important
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)



