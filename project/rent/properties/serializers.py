from rest_framework import serializers
from django.db.models import Avg

from .models import (
    Property,
    Unit,
    PropertyImage,
    PropertyVideo,
    MaintenanceRequest
)

from reviews.models import Review


# ---------------------------------------------------
# PROPERTY IMAGE SERIALIZER
# ---------------------------------------------------
class PropertyImageSerializer(serializers.ModelSerializer):

    image = serializers.SerializerMethodField()

    class Meta:
        model = PropertyImage
        fields = ["id", "image", "is_cover"]

    def get_image(self, obj):
        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(obj.image.url)

        return obj.image.url


# ---------------------------------------------------
# PROPERTY VIDEO SERIALIZER
# ---------------------------------------------------
class PropertyVideoSerializer(serializers.ModelSerializer):

    video = serializers.SerializerMethodField()

    class Meta:
        model = PropertyVideo
        fields = ["id", "video"]

    def get_video(self, obj):
        request = self.context.get("request")

        if request:
            return request.build_absolute_uri(obj.video.url)

        return obj.video.url


# ---------------------------------------------------
# UNIT SERIALIZER
# ---------------------------------------------------
class UnitSerializer(serializers.ModelSerializer):

    property_name = serializers.CharField(source="property.name", read_only=True)

    class Meta:
        model = Unit
        fields = [
            "id",
            "property",
            "property_name",
            "unit_number",
            "rent_amount",
            "is_occupied",
            "tenant",
        ]


# ---------------------------------------------------
# PROPERTY SERIALIZER
# ---------------------------------------------------
class PropertySerializer(serializers.ModelSerializer):

    images = PropertyImageSerializer(many=True, read_only=True)
    videos = PropertyVideoSerializer(many=True, read_only=True)

    price = serializers.SerializerMethodField()
    cover_image = serializers.SerializerMethodField()

    average_rating = serializers.SerializerMethodField()
    total_reviews = serializers.SerializerMethodField()

    landlord_name = serializers.SerializerMethodField()
    landlord_phone = serializers.SerializerMethodField()

    units = UnitSerializer(many=True, read_only=True)

    class Meta:
        model = Property
        fields = [
            "id",
            "name",
            "location",
            "description",
            "latitude",
            "longitude",

            "images",
            "videos",
            "cover_image",

            "price",
            "average_rating",
            "total_reviews",

            "landlord_name",
            "landlord_phone",

            "units",

            "created_at",
        ]

        read_only_fields = ["landlord"]

    # ---------------------------------------------------
    # PROPERTY PRICE (first unit rent)
    # ---------------------------------------------------
    def get_price(self, obj):

        unit = obj.units.first()

        if unit:
            return unit.rent_amount

        return None

    # ---------------------------------------------------
    # PROPERTY RATINGS
    # ---------------------------------------------------
    def get_average_rating(self, obj):

        avg = Review.objects.filter(property=obj).aggregate(
            avg_rating=Avg("rating")
        )["avg_rating"]

        if avg:
            return round(avg, 2)

        return 0

    def get_total_reviews(self, obj):
        return Review.objects.filter(property=obj).count()

    # ---------------------------------------------------
    # LANDLORD INFO
    # ---------------------------------------------------
    def get_landlord_name(self, obj):

        landlord = obj.landlord

        if landlord.first_name or landlord.last_name:
            return f"{landlord.first_name} {landlord.last_name}".strip()

        return landlord.username

    def get_landlord_phone(self, obj):
        return getattr(obj.landlord, "phone", None)

    # ---------------------------------------------------
    # COVER IMAGE
    # ---------------------------------------------------
    def get_cover_image(self, obj):

        request = self.context.get("request")

        cover = obj.images.filter(is_cover=True).first()

        if not cover:
            cover = obj.images.first()

        if cover:
            if request:
                return request.build_absolute_uri(cover.image.url)

            return cover.image.url

        return None


# ---------------------------------------------------
# MAINTENANCE REQUEST SERIALIZER
# ---------------------------------------------------
class MaintenanceRequestSerializer(serializers.ModelSerializer):

    unit_number = serializers.CharField(source="unit.unit_number", read_only=True)
    property_name = serializers.CharField(source="unit.property.name", read_only=True)

    class Meta:
        model = MaintenanceRequest
        fields = [
           "id",
          "tenant",
           "unit",
         "unit_number",
         "property_name",
         "description",
          "status",
         "chat_room",
        "date_reported",
        ]

        read_only_fields = ["tenant", "unit", "status", "chat_room"]