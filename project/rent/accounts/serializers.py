from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]
    )

    phone = serializers.CharField(required=False, allow_blank=True)
    full_name = serializers.CharField(required=True)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "full_name",
            "email",
            "password",
            "role",
            "phone",
        )
        extra_kwargs = {
            "username": {"required": False},
            "email": {"required": False},
        }

    def validate_full_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Full name is required.")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        full_name = validated_data.get("full_name", "").strip()

        username = validated_data.get("username")
        if not username:
            username = full_name.lower().replace(" ", "_")

        validated_data["username"] = username

        user = User(**validated_data)
        user.set_password(password)
        user.save()

        return user