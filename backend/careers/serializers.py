from rest_framework import serializers

from .models import JobOpening


class JobPublicSerializer(serializers.ModelSerializer):
    postedOn = serializers.DateField(source="posted_on")
    lookingFor = serializers.JSONField(source="looking_for")
    niceToHave = serializers.JSONField(source="nice_to_have")

    class Meta:
        model = JobOpening
        fields = [
            "slug", "title", "area", "location", "employment", "joining", "summary",
            "postedOn", "lookingFor", "responsibilities", "niceToHave", "competencies",
            "subject", "remote",
        ]


class JobManageSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobOpening
        fields = [
            "id", "slug", "title", "area", "location", "employment", "joining",
            "summary", "status", "posted_on", "expires_at", "remote", "subject",
            "responsibilities", "looking_for", "nice_to_have", "competencies",
            "sort_order", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_list(self, value, field):
        if not isinstance(value, list) or any(not isinstance(item, str) for item in value):
            raise serializers.ValidationError(f"{field} must be a list of text items.")
        return [item.strip() for item in value if item.strip()]

    def validate_responsibilities(self, value):
        return self.validate_list(value, "Responsibilities")

    def validate_looking_for(self, value):
        return self.validate_list(value, "Looking for")

    def validate_nice_to_have(self, value):
        return self.validate_list(value, "Nice to have")

    def validate_competencies(self, value):
        return self.validate_list(value, "Competencies")
