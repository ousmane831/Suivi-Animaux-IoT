from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import DeviceViewSet

router = DefaultRouter()
router.register(r'', DeviceViewSet, basename='device')

app_name = 'devices'

urlpatterns = [
    path('', include(router.urls)),
]



