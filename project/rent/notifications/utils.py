from pyfcm import FCMNotification
from django.conf import settings
from .models import Device, Notification

_push_service = None


def get_push_service():
    global _push_service
    if _push_service is None:
        _push_service = FCMNotification(api_key=settings.FCM_SERVER_KEY)
    return _push_service


def send_push(user, title, body, data=None):

    tokens = list(
        Device.objects.filter(user=user).values_list("token", flat=True)
    )

    if not tokens:
        return None

    push_service = get_push_service()

    return push_service.notify_multiple_devices(
        registration_ids=tokens,
        message_title=title,
        message_body=body,
        data_message=data or {}
    )


def notify(user, title, body, data=None, notification_type="system", reference_id=None):

    # save notification in database
    Notification.objects.create(
        user=user,
        message=body,
        type=notification_type,
        reference_id=reference_id
    )

    # send push notification
    send_push(user, title, body, data)