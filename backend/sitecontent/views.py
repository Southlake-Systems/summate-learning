from rest_framework import status
from rest_framework.views import APIView

from core.permissions import IsStaffUser
from core.services.activity import log_activity
from core.services.revalidate import schedule_revalidate
from core.utils.api_response import error_response, success_response
from .models import Banner, SiteSetting
from .serializers import BannerManageSerializer, BannerPublicSerializer, SiteSettingSerializer

FEATURED_KEYS = {
    "announcement": "announcement",
    "promo": "promo",
    "placement": "placement",
    "mentor_recruit": "mentorRight",
}


class PublicSiteView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        setting = SiteSetting.get_solo()
        banners = Banner.objects.all()
        by_key = {}
        for key, out_key in {
            "announcement": "announcement",
            "promo": "promo",
            "placement": "placement",
            "mentor_recruit": "mentorRecruit",
        }.items():
            banner = next((b for b in banners if b.key == key), None)
            if banner and banner.is_active():
                by_key[out_key] = BannerPublicSerializer(banner).data
        return success_response(data={"site": SiteSettingSerializer(setting).data, "banners": by_key})


class ManageSiteView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        setting = SiteSetting.get_solo()
        return success_response(data={"site": SiteSettingSerializer(setting).data})

    def patch(self, request):
        setting = SiteSetting.get_solo()
        serializer = SiteSettingSerializer(setting, data=request.data, partial=True)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        serializer.save()
        log_activity(request, "updated", "site_setting", setting.pk, "Updated site settings")
        schedule_revalidate(tags=["site"], paths=["/"])
        return success_response(data={"site": serializer.data})


class ManageBannerListView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        banners = Banner.objects.all()
        return success_response(data={"banners": BannerManageSerializer(banners, many=True).data})

    def post(self, request):
        serializer = BannerManageSerializer(data=request.data)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        banner = serializer.save()
        log_activity(request, "created", "banner", banner.pk, f"Created banner {banner.key}")
        schedule_revalidate(tags=["site"], paths=["/"])
        return success_response(data={"banner": serializer.data}, code=status.HTTP_201_CREATED)


class ManageBannerDetailView(APIView):
    permission_classes = [IsStaffUser]

    def _get(self, pk):
        return Banner.objects.filter(pk=pk).first()

    def get(self, request, pk):
        banner = self._get(pk)
        if not banner:
            return error_response("Banner not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"banner": BannerManageSerializer(banner).data})

    def patch(self, request, pk):
        banner = self._get(pk)
        if not banner:
            return error_response("Banner not found.", code=status.HTTP_404_NOT_FOUND)
        serializer = BannerManageSerializer(banner, data=request.data, partial=True)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        serializer.save()
        log_activity(request, "updated", "banner", banner.pk, f"Updated banner {banner.key}")
        schedule_revalidate(tags=["site"], paths=["/"])
        return success_response(data={"banner": serializer.data})

    def delete(self, request, pk):
        banner = self._get(pk)
        if not banner:
            return error_response("Banner not found.", code=status.HTTP_404_NOT_FOUND)
        key = banner.key
        banner.delete()
        log_activity(request, "deleted", "banner", pk, f"Deleted banner {key}")
        schedule_revalidate(tags=["site"], paths=["/"])
        return success_response(message="Banner deleted")
