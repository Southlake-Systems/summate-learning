from django.db import connection
from rest_framework import status
from rest_framework.views import APIView

from .models import PreviewPayload
from .utils.api_response import error_response, success_response


class HealthView(APIView):
    def get(self, request):
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return success_response(data={"status": "ok"})


class PreviewView(APIView):
    """A draft, for the website's preview page. The token is the permission."""

    def get(self, request, token):
        preview = PreviewPayload.objects.filter(pk=token).first()
        if not preview:
            return error_response("This preview has expired.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"kind": preview.kind, "payload": preview.data})
