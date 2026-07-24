from rest_framework.permissions import BasePermission


class IsLandlord(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "landlord"
        )

    def has_object_permission(self, request, view, obj):

        # Case 1: object is Property
        if hasattr(obj, "landlord"):
            return obj.landlord == request.user

        # Case 2: object is Unit
        if hasattr(obj, "property"):
            return obj.property.landlord == request.user

        # Case 3: object is MaintenanceRequest or similar
        if hasattr(obj, "unit"):
            return obj.unit.property.landlord == request.user

        return False



class IsTenant(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.role == "tenant"
        )

    def has_object_permission(self, request, view, obj):

        # Case 1: payment or lease
        if hasattr(obj, "tenant"):
            return obj.tenant == request.user

        # Case 2: maintenance request
        if hasattr(obj, "unit"):
            return obj.unit.tenant == request.user

        return False