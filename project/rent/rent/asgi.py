import os
import django

# VERY IMPORTANT: set Django settings before importing project code
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "rent.settings")

django.setup()

from channels.routing import ProtocolTypeRouter, URLRouter
from django.core.asgi import get_asgi_application

from chat.jwt_authentification import JwtAuthMiddleware
import chat.routing

application = ProtocolTypeRouter({
    "http": get_asgi_application(),

    "websocket": JwtAuthMiddleware(
        URLRouter(
            chat.routing.websocket_urlpatterns
        )
    ),
})