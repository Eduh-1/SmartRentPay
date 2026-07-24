from .models import ChatRoom
from accounts.models import User


def get_or_create_chatroom(user1, user2):

    # find rooms containing both users
    rooms = ChatRoom.objects.filter(participants=user1).filter(participants=user2)

    if rooms.exists():
        return rooms.first()

    # create new room
    room = ChatRoom.objects.create()

    room.participants.add(user1, user2)

    return room