from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    tenant_name = serializers.SerializerMethodField()
    property_name = serializers.SerializerMethodField()

    class Meta:
        model = Payment
        fields = [
            "id",
            "tenant",
            "tenant_name",
            "property",
            "property_name",
            "unit",
            "amount",
            "phone",
            "payment_type",
            "status",
            "mpesa_reference",
            "mpesa_code",
            "date",
            "created_at",
        ]
        read_only_fields = (
            "tenant",
            "status",
            "mpesa_reference",
            "mpesa_code",
            "created_at",
        )

    def get_tenant_name(self, obj):
        if obj.tenant:
            full_name = f"{obj.tenant.first_name} {obj.tenant.last_name}".strip()
            return full_name or obj.tenant.username
        return None

    def get_property_name(self, obj):
        return obj.property.name if obj.property else None

    def create(self, validated_data):
        request = self.context.get("request")
        if request and hasattr(request, "user"):
            validated_data["tenant"] = request.user
        return super().create(validated_data)