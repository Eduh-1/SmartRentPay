from django.db import models
from django.utils import timezone
from accounts.models import User
from properties.models import Property


class Review(models.Model):
    tenant = models.ForeignKey(User, on_delete=models.CASCADE, related_name="reviews")
    property = models.ForeignKey(Property, on_delete=models.CASCADE, related_name="reviews")
    rating = models.IntegerField(default=1)
    comment = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        unique_together = ('tenant', 'property')  # One review per tenant per property

    def __str__(self):
        return f"{self.property.name} Review - {self.rating} Stars"
