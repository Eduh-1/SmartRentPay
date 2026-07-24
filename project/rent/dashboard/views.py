from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum

from accounts.models import User
from properties.models import Property, MaintenanceRequest, Unit
from payments.models import Payment

from leases.models import Lease
from notifications.models import Notification


class LandlordDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != "landlord":
            return Response(
                {"detail": "Access restricted to landlords only"},
                status=403
            )

        landlord = request.user

        total_properties = Property.objects.filter(
            landlord=landlord
        ).count()

        total_tenants = Payment.objects.filter(
            property__landlord=landlord
        ).values("tenant").distinct().count()

        total_income = Payment.objects.filter(
            property__landlord=landlord
        ).aggregate(
            total=Sum("amount")
        )["total"] or 0


        pending_issues = MaintenanceRequest.objects.filter(
            unit__property__landlord=landlord,
            status="pending"
        ).count()

        in_progress_issues = MaintenanceRequest.objects.filter(
            unit__property__landlord=landlord,
            status="in_progress"
        ).count()

        resolved_issues = MaintenanceRequest.objects.filter(
            unit__property__landlord=landlord,
            status="completed"
        ).count()


        total_units = Unit.objects.filter(
            property__landlord=landlord
        ).count()

        occupied_units = Unit.objects.filter(
            property__landlord=landlord,
            is_available=False
        ).count()

        occupancy_rate = (
            occupied_units / total_units * 100
        ) if total_units else 0


        data = {
            "owner": landlord.username,
            "property_count": total_properties,
            "tenant_count": total_tenants,
            "total_income": total_income,
            "maintenance": {
                "pending": pending_issues,
                "in_progress": in_progress_issues,
                "resolved": resolved_issues,
            },
            "occupancy_rate": round(occupancy_rate, 2),
        }

        return Response(data)


class TenantDashboardView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        user = request.user

        if user.role != "tenant":
            return Response({"error": "Only tenants can access this dashboard"}, status=403)

        # ---------------------------
        # CURRENT LEASE
        # ---------------------------
        lease = Lease.objects.filter(
            tenant=user,
            status="active"
        ).select_related("property", "unit").first()

        lease_data = None

        if lease:
            lease_data = {
                "property": lease.property.name,
                "unit": lease.unit.unit_number,
                "rent": lease.rent_amount,
                "start_date": lease.start_date,
                "end_date": lease.end_date,
            }

        # ---------------------------
        # LAST PAYMENT
        # ---------------------------
        last_payment = Payment.objects.filter(
            tenant=user,
            status="paid"
        ).order_by("-date").first()

        payment_data = None

        if last_payment:
            payment_data = {
                "amount": last_payment.amount,
                "date": last_payment.date,
                "mpesa_code": last_payment.mpesa_code,
            }

        # ---------------------------
        # MAINTENANCE REQUESTS
        # ---------------------------
        open_requests = MaintenanceRequest.objects.filter(
            tenant=user,
            status="pending"
        ).count()

        # ---------------------------
        # UNREAD NOTIFICATIONS
        # ---------------------------
        unread_notifications = Notification.objects.filter(
            user=user,
            is_read=False
        ).count()

        data = {
            "current_lease": lease_data,
            "last_payment": payment_data,
            "open_maintenance_requests": open_requests,
            "unread_notifications": unread_notifications,
        }

        return Response(data)