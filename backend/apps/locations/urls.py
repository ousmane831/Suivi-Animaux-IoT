from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LocationViewSet, IOTLocationView

router = DefaultRouter()
router.register(r'locations', LocationViewSet, basename='location')

app_name = 'locations'

urlpatterns = [
    path('location/', IOTLocationView.as_view(), name='iot-location'),
    path('', include(router.urls)),
]



