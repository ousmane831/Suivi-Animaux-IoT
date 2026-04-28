from django.urls import path
from .views_dashboard import DashboardStatsView

app_name = 'dashboard'

urlpatterns = [
    path('', DashboardStatsView.as_view(), name='stats'),
]



