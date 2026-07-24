from django.db import models
from django.utils import timezone
from django.core.exceptions import ValidationError
from django.db.models import Q

from accounts.models import User
from properties.models import Property, Unit



class Lease(models.Model):

    STATUS_CHOICES = (
        ("pending", "Pending"),
        ("active", "Active"),
        ("rejected", "Rejected"),
        ("terminated", "Terminated"),
    )

    tenant = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="tenant_leases"
    )

    landlord = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="landlord_leases"
    )

    property_obj = models.ForeignKey(Property, on_delete=models.CASCADE)

    unit = models.ForeignKey(Unit, on_delete=models.CASCADE)

    rent_amount = models.DecimalField(max_digits=10, decimal_places=2)

    start_date = models.DateField()

    end_date = models.DateField()

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def clean(self):

        if self.end_date <= self.start_date:
            raise ValidationError("End date must be after start date")

    def save(self, *args, **kwargs):

      if not self.landlord and self.property_obj:
          self.landlord = self.property_obj.landlord

      super().save(*args, **kwargs)

    @property
    def is_active(self):
        return self.status == "active"

    def __str__(self):
        return f"Lease: {self.property_obj.name} for {self.tenant.username}"
    
    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["unit"],
                condition=Q(status="active"),
                name="unique_active_lease_per_unit"
            )
        ]