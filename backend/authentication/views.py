from django.contrib.auth import authenticate
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from core.utils.api_response import error_response, success_response
from .authentication import decode_token, make_tokens


def user_payload(user):
    return {
        "id": user.pk,
        "username": user.username,
        "email": user.email,
        "name": user.get_full_name() or user.username,
        "is_staff": user.is_staff,
        "is_superuser": user.is_superuser,
        "groups": list(user.groups.values_list("name", flat=True)),
    }


class LoginThrottle(AnonRateThrottle):
    scope = "login"


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [LoginThrottle]

    def post(self, request):
        username = str(request.data.get("username", "")).strip()
        password = str(request.data.get("password", ""))
        if not username or not password:
            return error_response("Enter your username and password.", code=status.HTTP_400_BAD_REQUEST)
        user = authenticate(request, username=username, password=password)
        if user is None:
            return error_response("That username and password don't match.", code=status.HTTP_401_UNAUTHORIZED)
        if not user.is_staff:
            return error_response("This account doesn't have admin access.", code=status.HTTP_403_FORBIDDEN)
        return success_response(data={"tokens": make_tokens(user), "user": user_payload(user)})


class RefreshView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        refresh = str(request.data.get("refresh", "")).strip()
        if not refresh:
            return error_response("Missing refresh token.", code=status.HTTP_400_BAD_REQUEST)
        try:
            payload = decode_token(refresh, expected_type="refresh")
        except Exception as exc:
            return error_response(str(exc), code=status.HTTP_401_UNAUTHORIZED)
        from user.models import User

        try:
            user = User.objects.get(pk=payload["user_id"], is_active=True)
        except User.DoesNotExist:
            return error_response("User not found.", code=status.HTTP_401_UNAUTHORIZED)
        if not user.is_staff:
            return error_response("This account doesn't have admin access.", code=status.HTTP_403_FORBIDDEN)
        return success_response(data={"access": make_tokens(user)["access"]})


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return success_response(data={"user": user_payload(request.user)})


class LogoutView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        return success_response(message="Signed out")
