from django.urls import path
from .views import PaymentViewSet, mpesa_callback
from .views import pay_monthly_rent
payment_list = PaymentViewSet.as_view({
    "get": "list",
    "post": "create"
})

payment_detail = PaymentViewSet.as_view({
    "get": "retrieve"
})

mpesa_pay = PaymentViewSet.as_view({
    "post": "mpesa_pay"
})

urlpatterns = [
    path("", payment_list, name="payment-list"),
    path("<int:pk>/", payment_detail, name="payment-detail"),

    # ✅ ADD THIS
    path("mpesa-pay/", mpesa_pay, name="mpesa-pay"),

    # callback endpoint
    path("callback/", mpesa_callback, name="mpesa-callback"),

    path("pay-rent/", pay_monthly_rent, name="pay-monthly-rent"),
]