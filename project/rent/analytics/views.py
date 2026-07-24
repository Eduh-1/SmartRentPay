from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Sum
from payments.models import Payment
from properties.models import Property, Unit, MaintenanceRequest
from leases.models import Lease
from django.utils import timezone
from dateutil.relativedelta import relativedelta


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def landlord_analytics(request):

    user = request.user

    if user.role != 'landlord':
        return Response({"detail": "Forbidden"}, status=403)

    total_properties = Property.objects.filter(landlord=user).count()

    total_units = Unit.objects.filter(property__landlord=user).count()

    total_leases = Lease.objects.filter(
        landlord=user,
        status='active'
    ).count()

    pending_requests = MaintenanceRequest.objects.filter(
        unit__property__landlord=user,
        status='pending'
    ).count()

    total_collected = Payment.objects.filter(
        property__landlord=user
    ).aggregate(total=Sum('amount'))['total'] or 0


    # 📊 last 6 months revenue
    today = timezone.now().date()
    monthly_data = []

    for i in range(5, -1, -1):

        start = today.replace(day=1) - relativedelta(months=i)
        end = start + relativedelta(months=1)

        month_sum = Payment.objects.filter(
            property__landlord=user,
            created_at__gte=start,
            created_at__lt=end
        ).aggregate(total=Sum('amount'))['total'] or 0

        monthly_data.append({
            "month_start": start.strftime("%b %Y"),
            "total": month_sum
        })

    data = {
        "total_properties": total_properties,
        "total_units": total_units,
        "total_active_leases": total_leases,
        "pending_maintenance": pending_requests,
        "total_collected": total_collected,
        "monthly": monthly_data
    }

    return Response(data)