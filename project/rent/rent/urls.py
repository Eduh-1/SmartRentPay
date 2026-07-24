from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse

from django.conf import settings
from django.conf.urls.static import static

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView
)


# ---------------------------------------
# HOME TEST ENDPOINT
# ---------------------------------------
def home(request):
    return HttpResponse(
        "<h1>Welcome to Smart RentPay API</h1>"
        "<p>Server is running successfully!</p>"
    )


# ---------------------------------------
# URL PATTERNS
# ---------------------------------------
urlpatterns = [

    # Root
    path("", home),

    # Django Admin
    path("admin/", admin.site.urls),

    # -----------------------------
    # AUTHENTICATION
    # -----------------------------
    path("api/accounts/", include("accounts.urls")),
    path("api/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),

    # -----------------------------
    # CORE SYSTEM
    # -----------------------------
    path("api/properties/", include("properties.urls")),
    path("api/payments/", include("payments.urls")),
    path("api/leases/", include("leases.urls")),

    # -----------------------------
    # DASHBOARDS / ANALYTICS
    # -----------------------------
    path("api/dashboard/", include("dashboard.urls")),
    path("api/analytics/", include("analytics.urls")),  # fixed missing "/"

    # -----------------------------
    # COMMUNICATION
    # -----------------------------
    path("api/chat/", include("chat.urls")),
    path("api/notifications/", include("notifications.urls")),

    # -----------------------------
    # REVIEWS
    # -----------------------------
    path("api/reviews/", include("reviews.urls")),
]


# ---------------------------------------
# MEDIA FILES (Images & Videos)
# ---------------------------------------
if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )