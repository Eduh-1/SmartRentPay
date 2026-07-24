from django.forms import ValidationError
from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django_filters.rest_framework import DjangoFilterBackend

from notifications.models import Notification
from chat.services import get_or_create_chatroom

from .models import (
    Property,
    Unit,
    MaintenanceRequest,
    PropertyImage,
    PropertyVideo
)

from .serializers import (
    PropertySerializer,
    UnitSerializer,
    MaintenanceRequestSerializer
)

from accounts.permissions import IsLandlord, IsTenant


# ------------------------------------------------
# PROPERTY VIEWSET
# ------------------------------------------------
class PropertyViewSet(viewsets.ModelViewSet):

    serializer_class = PropertySerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]

    search_fields = ["name", "description", "location"]
    ordering_fields = ["created_at"]
    ordering = ["-created_at"]

    queryset = Property.objects.filter(is_available=True)

    # -----------------------------
    # QUERYSET
    # -----------------------------
    def get_queryset(self):

       queryset = Property.objects.prefetch_related(
           "images",
           "videos",
            "units"
       ).select_related("landlord").filter(is_available=True).distinct()

       user = self.request.user

       if not user.is_authenticated:
          return queryset

       if user.role == "landlord":
          return queryset.filter(landlord=user)

       return queryset

    # -----------------------------
    # PERMISSIONS
    # -----------------------------
    def get_permissions(self):

        if self.action in [
            "create",
            "update",
            "partial_update",
            "destroy",
            "upload_image",
            "upload_video",
            "set_cover",
            "delete_image",
            "delete_video",
        ]:
            return [IsLandlord()]

        return [permissions.AllowAny()]

    # -----------------------------
    # AUTO ASSIGN LANDLORD
    # -----------------------------
    def perform_create(self, serializer):

        property_obj = serializer.save(
        landlord=self.request.user
       )

        rent_amount = self.request.data.get("rent_amount")

        if rent_amount:

           Unit.objects.create(
            property=property_obj,
            unit_number="A1",
            rent_amount=rent_amount,
            is_occupied=False
           )

    def get_serializer_context(self):
        return {"request": self.request}

    # ------------------------------------------------
    # UPLOAD IMAGE
    # ------------------------------------------------
    @action(detail=True, methods=["post"])
    def upload_image(self, request, pk=None):

        property_obj = self.get_object()
        image = request.FILES.get("image")

        if not image:
            return Response(
                {"error": "No image file provided"},
                status=status.HTTP_400_BAD_REQUEST
            )

        is_first = not property_obj.images.exists()

        PropertyImage.objects.create(
            property=property_obj,
            image=image,
            is_cover=is_first
        )

        return Response(
            {"message": "Image uploaded successfully"},
            status=status.HTTP_201_CREATED
        )

    # ------------------------------------------------
    # UPLOAD VIDEO
    # ------------------------------------------------
    @action(detail=True, methods=["post"])
    def upload_video(self, request, pk=None):

        property_obj = self.get_object()
        video = request.FILES.get("video")

        if not video:
            return Response(
                {"error": "No video file provided"},
                status=status.HTTP_400_BAD_REQUEST
            )

        PropertyVideo.objects.create(
            property=property_obj,
            video=video
        )

        return Response(
            {"message": "Video uploaded successfully"},
            status=status.HTTP_201_CREATED
        )

    # ------------------------------------------------
    # SET COVER IMAGE
    # ------------------------------------------------
    @action(detail=True, methods=["post"])
    def set_cover(self, request, pk=None):

        property_obj = self.get_object()
        image_id = request.data.get("image_id")

        if not image_id:
            return Response(
                {"error": "image_id is required"},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            image = PropertyImage.objects.get(
                id=image_id,
                property=property_obj
            )
        except PropertyImage.DoesNotExist:
            return Response(
                {"error": "Image not found"},
                status=status.HTTP_404_NOT_FOUND
            )

        PropertyImage.objects.filter(
            property=property_obj
        ).update(is_cover=False)

        image.is_cover = True
        image.save()

        return Response({"message": "Cover image updated"})

    # ------------------------------------------------
    # DELETE IMAGE
    # ------------------------------------------------
    @action(detail=True, methods=["delete"], url_path="delete_image/(?P<image_id>[^/.]+)")
    def delete_image(self, request, pk=None, image_id=None):

        property_obj = self.get_object()

        try:
            image = PropertyImage.objects.get(
                id=image_id,
                property=property_obj
            )
            image.delete()

            return Response(
                {"message": "Image deleted"},
                status=status.HTTP_204_NO_CONTENT
            )

        except PropertyImage.DoesNotExist:
            return Response(
                {"error": "Image not found"},
                status=status.HTTP_404_NOT_FOUND
            )

    # ------------------------------------------------
    # DELETE VIDEO
    # ------------------------------------------------
    @action(detail=True, methods=["delete"], url_path="delete_video/(?P<video_id>[^/.]+)")
    def delete_video(self, request, pk=None, video_id=None):

        property_obj = self.get_object()

        try:
            video = PropertyVideo.objects.get(
                id=video_id,
                property=property_obj
            )

            video.delete()

            return Response(
                {"message": "Video deleted"},
                status=status.HTTP_204_NO_CONTENT
            )

        except PropertyVideo.DoesNotExist:
            return Response(
                {"error": "Video not found"},
                status=status.HTTP_404_NOT_FOUND
            )


# ------------------------------------------------
# UNIT VIEWSET
# ------------------------------------------------
class UnitViewSet(viewsets.ModelViewSet):

    serializer_class = UnitSerializer
    queryset = Unit.objects.all()

    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):

        user = self.request.user

        if user.role == "landlord":
            return Unit.objects.filter(property__landlord=user)

        return Unit.objects.all()

    def get_permissions(self):

        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsLandlord()]

        return [permissions.IsAuthenticated()]


# ------------------------------------------------
# MAINTENANCE VIEWSET
# ------------------------------------------------
class MaintenanceViewSet(viewsets.ModelViewSet):

    serializer_class = MaintenanceRequestSerializer
    queryset = MaintenanceRequest.objects.all()

    permission_classes = [permissions.IsAuthenticated]

    # -----------------------------
    # QUERYSET
    # -----------------------------
    def get_queryset(self):

        user = self.request.user

        if user.role == "tenant":
            return MaintenanceRequest.objects.filter(tenant=user)

        if user.role == "landlord":
            return MaintenanceRequest.objects.filter(
                unit__property__landlord=user
            )

        return MaintenanceRequest.objects.none()

    # -----------------------------
    # PERMISSIONS
    # -----------------------------
    def get_permissions(self):

        if self.action == "create":
            return [IsTenant()]

        if self.action in ["update", "partial_update"]:
            return [IsLandlord()]

        return [permissions.IsAuthenticated()]

    # -----------------------------
    # CREATE REQUEST
    # -----------------------------


    def perform_create(self, serializer):

      tenant = self.request.user

        # get the tenant's unit
      unit = Unit.objects.filter(tenant=tenant).first()
    
      if not unit:
          raise ValidationError("You are not assigned to any unit.")

       # save request with correct tenant + unit
      maintenance = serializer.save(
           tenant=tenant,
           unit=unit
       )

      landlord = unit.property.landlord

         # create chat room
      room = get_or_create_chatroom(tenant, landlord)

         # attach chat room
      maintenance.chat_room = room
      maintenance.save()

      Notification.objects.create(
        user=landlord,
        message=f"New maintenance request from {tenant.username}",
        type="maintenance",
        reference_id=maintenance.id
      )
    # -----------------------------
    # UPDATE STATUS
    # -----------------------------
    def perform_update(self, serializer):

        maintenance = serializer.save()

        Notification.objects.create(
            user=maintenance.tenant,
            message=f"Your maintenance request status changed to {maintenance.status}",
            type="maintenance",
            reference_id=maintenance.id
        )
    def destroy(self, request, *args, **kwargs):

        maintenance = self.get_object()

        if request.user != maintenance.tenant:
            return Response({"error": "Not allowed"}, status=403)

        if maintenance.status != "pending":
            return Response(
                {"error": "Only pending requests can be deleted"},
               status=400
          )

        maintenance.delete()

        return Response({"message": "Request deleted"}, status=204)