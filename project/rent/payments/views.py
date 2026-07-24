from django.conf import settings
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response

from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt



from .models import Payment
from .serializers import PaymentSerializer
from .mpesa import stk_push

from properties.models import Property
from accounts.permissions import IsTenant, IsLandlord
from notifications.models import Notification

from rest_framework.permissions import AllowAny, IsAuthenticated
from leases.models import Lease
from properties.models import Unit
from django.utils import timezone
from datetime import timedelta

def process_successful_payment(payment, receipt=None):

    lease, created = Lease.objects.get_or_create(
        tenant=payment.tenant,
        unit=payment.unit,
        property_obj=payment.property,
        landlord=payment.property.landlord,
        defaults={
            "rent_amount": payment.amount,
            "start_date": timezone.now().date(),
            "end_date": timezone.now().date() + timedelta(days=365),
            "status": "active",
        }
    )

    unit = payment.unit

    if unit:
        unit.tenant = payment.tenant
        unit.is_occupied = True
        unit.save()

    payment.lease = lease

    payment.property.is_available = False
    payment.property.save()

    if receipt:
        payment.mpesa_code = receipt

    payment.status = "paid"
    payment.save()

    Notification.objects.create(
        user=payment.tenant,
        message="Your rent payment was received successfully.",
        type="payment",
        reference_id=payment.id
    )

    Notification.objects.create(
        user=payment.property.landlord,
        message=f"{payment.tenant.username} has paid rent.",
        type="payment",
        reference_id=payment.id
    )

class PaymentViewSet(viewsets.ModelViewSet):

    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]

    queryset = Payment.objects.all()

    # 🔹 Limit payments visible to user
    def get_queryset(self):

        user = self.request.user

        if user.role == "tenant":
            return Payment.objects.filter(tenant=user)

        if user.role == "landlord":
            return Payment.objects.filter(property__landlord=user)

        return Payment.objects.none()

    # 🔹 Permissions by action
    def get_permissions(self):

        if self.action == "create":
            return [IsTenant()]

        if self.action in ["update", "partial_update", "destroy"]:
            return [permissions.IsAdminUser()]

        return [permissions.IsAuthenticated()]

    # 🔹 Automatically attach tenant
    def perform_create(self, serializer):
        serializer.save(tenant=self.request.user)

    # ---------------------------------------
    # MPESA STK PUSH
    # ---------------------------------------
    @action(detail=False, methods=["post"], url_path="mpesa-pay")
    def mpesa_pay(self, request):

        phone = request.data.get("phone")
        amount = request.data.get("amount")
        property_id = request.data.get("property")
        unit_id = request.data.get("unit")

        if not phone or not amount or not property_id:
            return Response(
                {"error": "Phone, amount and property required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        property_obj = get_object_or_404(Property, id=property_id)
        unit = get_object_or_404(Unit, id=unit_id)
        # 🔹 prevent duplicate pending payment
        existing = Payment.objects.filter(
            tenant=request.user,
            property=property_obj,
            status="pending"
        ).first()

        if existing:
            return Response(
                {"error": "You already have a pending payment."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # 🔹 send STK push
        stk_response = stk_push(
            phone,
            amount,
            account_reference=str(property_id)
        )

        checkout_id = stk_response.get("CheckoutRequestID")

        # 🔹 save payment record
        payment = Payment.objects.create(
           tenant=request.user,
           property=property_obj,
           unit=unit,
           amount=amount,
           phone=phone,
           status="pending",
           mpesa_reference=checkout_id
        )
        if settings.DEBUG:
            # sandbox fallback if callback never arrives
            process_successful_payment(payment)

        return Response({
            "message": "STK push sent",
            "payment_id": payment.id,
            "mpesa_response": stk_response
        })


# ---------------------------------------
# MPESA CALLBACK
# ---------------------------------------
@csrf_exempt
@api_view(["POST"])
@permission_classes([AllowAny])
def mpesa_callback(request):
    data = request.data

    try:

        callback = data["Body"]["stkCallback"]
        checkout_id = callback["CheckoutRequestID"]

        payment = Payment.objects.filter(
            mpesa_reference=checkout_id
        ).first()

        if not payment:
            return Response({"error": "Payment not found"}, status=404)

        # ---------------------------------------
        # SUCCESSFUL PAYMENT
        # ---------------------------------------
        if callback["ResultCode"] == 0:

           print("MPESA CALLBACK SUCCESS")

           items = callback["CallbackMetadata"]["Item"]

           receipt = None
 
           for item in items:
             if item["Name"] == "MpesaReceiptNumber":
                receipt = item["Value"]

           process_successful_payment(payment, receipt)

        # ---------------------------------------
        # FAILED PAYMENT
        # ---------------------------------------
        else:

            payment.status = "failed"
            payment.save()

    except Exception as e:
        print("MPesa callback error:", e)

    return Response({
        "ResultCode": 0,
        "ResultDesc": "Accepted"
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def pay_monthly_rent(request):

    phone = request.data.get("phone")

    lease = Lease.objects.filter(
        tenant=request.user,
        status="active"
    ).select_related("property", "unit").first()

    if not lease:
        return Response({"error": "No active lease"}, status=400)

    amount = lease.property.price

    stk_response = stk_push(
        phone,
        amount,
        account_reference=str(lease.property.id)
    )

    payment = Payment.objects.create(
        tenant=request.user,
        property=lease.property,
        unit=lease.unit,
        lease=lease,
        amount=amount,
        phone=phone,
        status="pending",
        mpesa_reference=stk_response.get("CheckoutRequestID")
    )
   

    return Response({
        "message": "STK push sent",
        "payment_id": payment.id,
        "mpesa_response": stk_response
    })