from django.db import models
from django.utils import timezone
from accounts.models import User



class Notification(models.Model):

    NOTIFICATION_TYPES = (
        ("maintenance", "Maintenance"),
        ("payment", "Payment"),
        ("lease", "Lease"),
        ("message", "Message"),
        ("system", "System"),
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="notifications"
    )

    message = models.TextField()

    is_read = models.BooleanField(default=False)

    type = models.CharField(
        max_length=50,
        choices=NOTIFICATION_TYPES,
        default="system"
    )

    reference_id = models.IntegerField(
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.user.username} - {self.message[:30]}"

    class Meta:
        ordering = ["-created_at"]


class Device(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="devices"
    )

    token = models.CharField(max_length=512, unique=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Device for {self.user.username}"