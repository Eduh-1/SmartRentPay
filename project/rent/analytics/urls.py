# in analytics/urls.py or in a suitable urls file
from django.urls import path
from .views import landlord_analytics

urlpatterns = [
    path("landlord/", landlord_analytics, name="landlord-analytics"),
]