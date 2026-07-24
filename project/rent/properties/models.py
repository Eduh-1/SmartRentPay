from django.db import models
from django.conf import settings
from chat.models import ChatRoom


User = settings.AUTH_USER_MODEL


# ----------------------------
# PROPERTY MODEL
# ----------------------------
class Property(models.Model):

    landlord = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="properties"
    )

    name = models.CharField(max_length=255)

    location = models.CharField(max_length=255)


    description = models.TextField(
        blank=True,
        null=True
    )

    latitude = models.FloatField(
        null=True,
        blank=True
    )

    longitude = models.FloatField(
        null=True,
        blank=True
    )

    average_rating = models.FloatField(
        default=0
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )
    is_available = models.BooleanField(default=True)
    def __str__(self):
        return f"{self.name} - {self.landlord.username}"


# ----------------------------
# PROPERTY IMAGES
# ----------------------------
class PropertyImage(models.Model):

    property = models.ForeignKey(
        Property,
        related_name="images",
        on_delete=models.CASCADE
    )

    image = models.ImageField(
        upload_to="property_images/"
    )

    is_cover = models.BooleanField(
        default=False
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True
    )


# ----------------------------
# PROPERTY VIDEOS
# ----------------------------
class PropertyVideo(models.Model):

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="videos"
    )

    video = models.FileField(
        upload_to="property_videos/"
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True
    )


# ----------------------------
# UNIT MODEL
# ----------------------------
class Unit(models.Model):

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="units"
    )

    unit_number = models.CharField(
        max_length=50
    )

    rent_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    is_occupied = models.BooleanField(
        default=False
    )

    tenant = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        blank=True,
        null=True,
        related_name="rented_units"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"Unit {self.unit_number} - {self.property.name}"


# ----------------------------
# MAINTENANCE REQUEST
# ----------------------------
class MaintenanceRequest(models.Model):

    STATUS_CHOICES = (
        ("pending", "Pending"),
        ("in_progress", "In Progress"),
        ("resolved", "Resolved"),
    )

    tenant = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="maintenance_requests"
    )

    unit = models.ForeignKey(
        Unit,
        on_delete=models.CASCADE,
        related_name="maintenance_requests"
    )

    description = models.TextField()

    chat_room = models.OneToOneField(
        "chat.ChatRoom",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="maintenance_request"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    date_reported = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"Issue in {self.unit} - {self.status}"