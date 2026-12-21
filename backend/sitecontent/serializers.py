from rest_framework import serializers

from .models import Banner, SiteSetting


class SiteSettingSerializer(serializers.ModelSerializer):
    legalName = serializers.CharField(source="legal_name", required=False)
    careersEmail = serializers.EmailField(source="careers_email", required=False, allow_blank=True)

    class Meta:
        model = SiteSetting
        fields = [
            "name", "tagline", "legalName", "email", "careersEmail", "phone",
            "location", "address", "regions", "social", "updated_at",
        ]
        read_only_fields = ["updated_at"]


class BannerPublicSerializer(serializers.ModelSerializer):
    cta = serializers.CharField(source="cta_label")
    href = serializers.CharField(source="cta_url")
    startsAt = serializers.DateTimeField(source="starts_at", allow_null=True)
    endsAt = serializers.DateTimeField(source="ends_at", allow_null=True)

    class Meta:
        model = Banner
        fields = [
            "key", "enabled", "kicker", "title", "body", "text",
            "cta", "href", "startsAt", "endsAt", "placeholder",
        ]


class BannerManageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = [
            "id", "key", "enabled", "kicker", "title", "body", "text",
            "cta_label", "cta_url", "starts_at", "ends_at", "placeholder",
            "sort_order", "updated_at",
        ]
        read_only_fields = ["id", "updated_at"]

    def validate_cta_url(self, value):
        if value and not (value.startswith("https://") or value.startswith("http://") or value.startswith("/")):
            raise serializers.ValidationError("Use a full http(s) URL or a site path starting with /.")
        return value
