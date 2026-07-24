from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404

from .models import ChatRoom, Message
from .serializers import ChatRoomSerializer, MessageSerializer


class ChatRoomViewSet(viewsets.ModelViewSet):

    serializer_class = ChatRoomSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """
        Only return rooms where the user is a participant
        """
        return ChatRoom.objects.filter(
            participants=self.request.user
        ).prefetch_related("participants")


    def perform_create(self, serializer):
        """
        Ensure creator is automatically added as participant
        """
        room = serializer.save()

        if self.request.user not in room.participants.all():
            room.participants.add(self.request.user)


    @action(detail=True, methods=["get"])
    def messages(self, request, pk=None):
        """
        Get all messages for a chat room
        """

        room = get_object_or_404(ChatRoom, pk=pk)

        if not room.participants.filter(id=request.user.id).exists():
            return Response({"detail": "Forbidden"}, status=403)

        qs = room.messages.select_related(
            "sender"
        ).order_by("created_at")

        page = self.paginate_queryset(qs)

        if page is not None:
            serializer = MessageSerializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = MessageSerializer(qs, many=True)
        return Response(serializer.data)


class MessageViewSet(viewsets.ModelViewSet):

    serializer_class = MessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        """
        Only messages from rooms the user belongs to
        """
        return Message.objects.filter(
            room__participants=self.request.user
        ).select_related(
            "sender", "room"
        ).order_by("created_at")


    def perform_create(self, serializer):
        """
        Ensure user belongs to the room
        """

        room = serializer.validated_data["room"]

        if not room.participants.filter(id=self.request.user.id).exists():
            raise PermissionDenied("You are not a participant of this room")

        serializer.save(sender=self.request.user)