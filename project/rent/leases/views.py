from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action, api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Lease
from .serializers import LeaseSerializer
from .permissions import IsTenant, IsLandlord
from notifications.utils import send_push


class LeaseViewSet(viewsets.ModelViewSet):

    queryset = Lease.objects.all()
    serializer_class = LeaseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        lease = serializer.save(tenant=self.request.user)

        send_push(
            lease.landlord,
            f"{lease.tenant.username} applied for Unit {lease.unit.unit_number}."
        )

    def get_queryset(self):
        user = self.request.user

        if user.role == "tenant":
            return Lease.objects.filter(tenant=user)

        if user.role == "landlord":
            return Lease.objects.filter(landlord=user)

        return Lease.objects.none()

    @action(detail=True, methods=["post"], permission_classes=[IsLandlord])
    def approve(self, request, pk=None):

        lease = self.get_object()

        if lease.status != "pending":
            return Response({"error": "Lease already processed."}, status=400)

        lease.status = "active"
        lease.save()

        lease.unit.is_available = False
        lease.unit.save()

        send_push(
            lease.tenant,
            f"Your lease for Unit {lease.unit.unit_number} has been approved."
        )

        return Response({"message": "Lease Approved!"})

    @action(detail=True, methods=["post"], permission_classes=[IsLandlord])
    def reject(self, request, pk=None):

        lease = self.get_object()

        if lease.status != "pending":
            return Response({"error": "Lease already processed."}, status=400)

        lease.status = "rejected"
        lease.save()

        send_push(
            lease.tenant,
            f"Your lease request for Unit {lease.unit.unit_number} was rejected."
        )

        return Response({"message": "Lease Rejected!"})
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_apartment(request):

    lease = Lease.objects.filter(
        tenant=request.user,
        status="active"
    ).select_related("property_obj", "unit").first()

    if not lease:
        return Response({"message": "No active apartment"}, status=404)

    return Response({
        "lease_id": lease.id,
        "property_id": lease.property_obj.id,
        "property_name": lease.property_obj.name,
        "rent": lease.rent_amount,
        "location": lease.property_obj.location,
        "landlord": lease.property_obj.landlord.username,
    })