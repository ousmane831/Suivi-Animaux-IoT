from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AlertViewSet

router = DefaultRouter()
router.register(r'', AlertViewSet, basename='alert')

app_name = 'alerts'

urlpatterns = [
    path('', include(router.urls)),
    path('<int:pk>/mark-read/', AlertViewSet.as_view({'post': 'mark_read'}), name='alert-mark-read'),
    path('mark-all-read/', AlertViewSet.as_view({'post': 'mark_all_read'}), name='alerts-mark-all-read'),
]



