from rest_framework import serializers
from django.utils.timesince import timesince
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):

    time_ago = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = (
             "id",
            "message",
            "type",
            "reference_id",
            "is_read",
            "created_at",
            "time_ago"
        )
        read_only_fields = ("user", "created_at")

    def get_time_ago(self, obj):
        return timesince(obj.created_at) + " ago"