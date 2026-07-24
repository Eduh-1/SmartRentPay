from rest_framework import serializers
from .models import Lease


class LeaseSerializer(serializers.ModelSerializer):

    class Meta:
        model = Lease
        fields = "__all__"
        read_only_fields = ("status", "landlord")

    def validate(self, data):

        property_obj = data["property"]
        unit = data["unit"]

        if unit.property != property_obj:
            raise serializers.ValidationError(
                "Selected unit does not belong to this property"
            )

        if Lease.objects.filter(unit=unit, status="active").exists():
            raise serializers.ValidationError(
                "This unit already has an active lease"
            )

        return data

    def create(self, validated_data):

        property_obj = validated_data["property"]

        validated_data["landlord"] = property_obj.landlord
        validated_data["status"] = "pending"

        return super().create(validated_data)