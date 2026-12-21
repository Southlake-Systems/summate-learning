import datetime

import jwt
from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed


def _encode(user, token_type, lifetime):
    now = datetime.datetime.now(datetime.timezone.utc)
    payload = {
        "user_id": user.pk,
        "type": token_type,
        "iat": now,
        "exp": now + lifetime,
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")


def make_tokens(user):
    return {
        "access": _encode(user, "access", settings.JWT_ACCESS_LIFETIME),
        "refresh": _encode(user, "refresh", settings.JWT_REFRESH_LIFETIME),
    }


def decode_token(token, expected_type=None):
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
    except jwt.ExpiredSignatureError as exc:
        raise AuthenticationFailed("Session expired.") from exc
    except jwt.PyJWTError as exc:
        raise AuthenticationFailed("Invalid token.") from exc
    if expected_type and payload.get("type") != expected_type:
        raise AuthenticationFailed("Invalid token type.")
    return payload


class JWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return None
        token = header[7:].strip()
        if not token:
            return None
        payload = decode_token(token, expected_type="access")
        from user.models import User

        try:
            user = User.objects.get(pk=payload["user_id"])
        except User.DoesNotExist as exc:
            raise AuthenticationFailed("User not found.") from exc
        if not user.is_active:
            raise AuthenticationFailed("Account disabled.")
        return (user, token)

    def authenticate_header(self, request):
        return "Bearer"
