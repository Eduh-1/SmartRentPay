import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import ChatRoom, Message

User = get_user_model()


class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):

        self.room_name = self.scope['url_route']['kwargs']['room_name']
        self.room_group_name = f'chat_{self.room_name}'

        user = self.scope.get('user')

        if user is None or user.is_anonymous:
            await self.close()
            return

        is_member = await database_sync_to_async(self._is_member)(
            user.id,
            int(self.room_name)
        )

        if not is_member:
            await self.close()
            return

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()

        # mark messages read when user opens chat
        await self.mark_messages_read(int(self.room_name), user.id)

    def _is_member(self, user_id, room_id):
        try:
            room = ChatRoom.objects.get(id=room_id)
            return room.participants.filter(id=user_id).exists()
        except ChatRoom.DoesNotExist:
            return False


    async def disconnect(self, close_code):

        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )


    async def receive(self, text_data=None, bytes_data=None):

        try:
            data = json.loads(text_data)
        except:
            return

        text = data.get('message')

        if not text:
            return

        user = self.scope['user']

        msg = await database_sync_to_async(self._create_message)(
            int(self.room_name),
            user.id,
            text
        )

        payload = {
            "id": msg.id,
            "room": msg.room.id,
            "sender": msg.sender.id,
            "sender_username": msg.sender.username,
            "text": msg.text,
            "created_at": str(msg.created_at),
        }

        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "chat_message",
                "message": payload
            }
        )


    def _create_message(self, room_id, user_id, text):

        room = ChatRoom.objects.get(id=room_id)
        user = User.objects.get(id=user_id)

        return Message.objects.create(
            room=room,
            sender=user,
            text=text
        )


    async def chat_message(self, event):

        await self.send(text_data=json.dumps(event["message"]))


    @database_sync_to_async
    def mark_messages_read(self, room_id, user_id):

        Message.objects.filter(
            room_id=room_id
        ).exclude(
            sender_id=user_id
        ).update(is_read=True)