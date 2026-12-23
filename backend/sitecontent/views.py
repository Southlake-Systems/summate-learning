from rest_framework.views import APIView

from core.utils.api_response import success_response

from .api import site_payload


class SiteView(APIView):
    def get(self, request):
        return success_response(data=site_payload())
