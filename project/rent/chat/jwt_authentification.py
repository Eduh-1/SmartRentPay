from urllib.parse import parse_qs
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import UntypedToken
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from django.contrib.auth.models import AnonymousUser
from channels.db import database_sync_to_async
from django.conf import settings
import jwt

User = get_user_model()


@database_sync_to_async
def get_user(user_id):
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return AnonymousUser()


class JwtAuthMiddleware:

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):

        query_string = scope.get("query_string", b"").decode()
        qs = parse_qs(query_string)

        token_list = qs.get("token") or qs.get("access_token") or qs.get("access")

        if token_list:
            token = token_list[0]

            try:
                UntypedToken(token)

                decoded = jwt.decode(
                    token,
                    settings.SECRET_KEY,
                    algorithms=["HS256"],
                    options={"verify_exp": False},
                )

                user_id = decoded.get("user_id")

                if user_id:
                    scope["user"] = await get_user(user_id)
                else:
                    scope["user"] = AnonymousUser()

            except (InvalidToken, TokenError, Exception):
                scope["user"] = AnonymousUser()

        else:
            scope["user"] = AnonymousUser()

        return await self.app(scope, receive, send)