from rest_framework import serializers
from .models import ChatRoom, Message


class MessageSerializer(serializers.ModelSerializer):

    sender_username = serializers.CharField(
        source="sender.username",
        read_only=True
    )

    class Meta:
        model = Message
        fields = [
            "id",
            "room",
            "sender",
            "sender_username",
            "text",
            "file",
            "is_read",
            "created_at",
        ]
        read_only_fields = ["id", "sender", "created_at", "sender_username"]

    def create(self, validated_data):

        request = self.context["request"]
        validated_data["sender"] = request.user
        return super().create(validated_data)


class ChatRoomSerializer(serializers.ModelSerializer):

    participants_detail = serializers.SerializerMethodField()
    other_user = serializers.SerializerMethodField()

    class Meta:
        model = ChatRoom
        fields = [
            "id",
            "participants",
            "participants_detail",
            "other_user",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def get_participants_detail(self, obj):
        return list(
            obj.participants.values("id", "username")
        )

    def get_other_user(self, obj):
        request = self.context.get("request")
        user = request.user if request else None

        if not user:
            return None

        other = obj.participants.exclude(id=user.id).first()

        if not other:
            return None

        return {
            "id": other.id,
            "username": other.username,
        }