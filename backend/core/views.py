from rest_framework.views import APIView

from core.utils.api_response import success_response


class HealthView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return success_response(data={"status": "ok"})
