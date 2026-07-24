from django.urls import path, include
from rest_framework import routers
from .views import LeaseViewSet
from .views import my_apartment

router = routers.DefaultRouter()
router.register("leases", LeaseViewSet, basename="leases")

urlpatterns = [
    path("", include(router.urls)),
    path("my-apartment/", my_apartment, name="my-apartment"),
]
