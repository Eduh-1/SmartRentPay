from django.urls import path
from .views import TenantDashboardView, LandlordDashboardView

urlpatterns = [
    path("tenant/", TenantDashboardView.as_view(), name="tenant-dashboard"),
    path("landlord/", LandlordDashboardView.as_view(), name="landlord-dashboard"),
]