from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import PropertyViewSet, UnitViewSet, MaintenanceViewSet

router = DefaultRouter()

router.register(r"properties", PropertyViewSet, basename="property")
router.register(r"units", UnitViewSet, basename="unit")
router.register(r"maintenance", MaintenanceViewSet, basename="maintenance")

urlpatterns = [
    path("", include(router.urls)),
]