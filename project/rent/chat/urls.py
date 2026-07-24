from rest_framework import routers
from django.urls import path, include
from .views import ChatRoomViewSet, MessageViewSet

router = routers.DefaultRouter()
router.register(r'rooms', ChatRoomViewSet, basename='chatroom')
router.register(r'messages', MessageViewSet, basename='message')

urlpatterns = [
    path('', include(router.urls)),
]
