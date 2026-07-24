from django.utils import timezone
from django.db import models
from django.conf import settings

from properties.models import Property, Unit
from leases.models import Lease


class Payment(models.Model):

    PAYMENT_TYPES = (
        ("rent", "Rent"),
        ("water", "Water"),
    )

    STATUS_CHOICES = (
        ("pending", "Pending"),
        ("paid", "Paid"),
        ("failed", "Failed"),
    )

    tenant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="payments"
    )

    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="payments"
    )

    unit = models.ForeignKey(
        Unit,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="unit_payments"
    )

    # 🔗 Connect payment to lease
    lease = models.ForeignKey(
        Lease,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="payments"
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    phone = models.CharField(
        max_length=15,
        blank=True,
        null=True
    )

    payment_type = models.CharField(
        max_length=10,
        choices=PAYMENT_TYPES,
        default="rent"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    mpesa_reference = models.CharField(
        max_length=255,
        blank=True,
        null=True,
        unique=True
    )

    mpesa_code = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(
        default=timezone.now
    )

    def save(self, *args, **kwargs):
        """
        Automatically attach lease if not provided.
        """
        if not self.lease and self.unit:
            lease = Lease.objects.filter(
                unit=self.unit,
                tenant=self.tenant,
                status="active"
            ).first()

            if lease:
                self.lease = lease

        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.payment_type.title()} - {self.amount} by {self.tenant.username}"

    class Meta:
        ordering = ["-created_at"]