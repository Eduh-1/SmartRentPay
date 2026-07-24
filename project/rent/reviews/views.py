from rest_framework import viewsets, permissions
from .models import Review
from .serializers import ReviewSerializer
from accounts.permissions import IsTenant

class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated, IsTenant]

    def get_queryset(self):
        return Review.objects.filter(property_id=self.kwargs.get("property_id"))

    def perform_create(self, serializer):
        serializer.save(tenant=self.request.user, property_id=self.kwargs.get("property_id"))
