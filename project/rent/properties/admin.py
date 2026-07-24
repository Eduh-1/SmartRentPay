from django.contrib import admin
from .models import Property,MaintenanceRequest, Unit


# Register your models here.
admin.site.register(Property)
admin.site.register(MaintenanceRequest)
admin.site.register(Unit)