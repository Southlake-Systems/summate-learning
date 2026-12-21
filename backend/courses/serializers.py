from rest_framework import serializers

from .models import ApplyClick, Course, CourseBatch


class BatchPublicSerializer(serializers.ModelSerializer):
    startDate = serializers.DateField(source="start_date")
    endDate = serializers.DateField(source="end_date", allow_null=True)
    timetableNote = serializers.CharField(source="timetable_note")
    seatsTotal = serializers.IntegerField(source="seats_total")
    applyUrl = serializers.CharField(source="apply_url")
    waitlistUrl = serializers.CharField(source="waitlist_url")
    feeNote = serializers.CharField(source="fee_note")
    showSeats = serializers.BooleanField(source="show_seats")
    isCurrent = serializers.BooleanField(source="is_current")

    class Meta:
        model = CourseBatch
        fields = [
            "id", "name", "startDate", "endDate", "mode", "timetableNote",
            "seatsTotal", "status", "applyUrl", "waitlistUrl", "feeNote",
            "showSeats", "isCurrent",
        ]


class CoursePublicSerializer(serializers.ModelSerializer):
    shortTitle = serializers.CharField(source="short_title")
    highlight = serializers.CharField()
    seoTitle = serializers.CharField(source="seo_title")
    seoDescription = serializers.CharField(source="seo_description")
    batches = BatchPublicSerializer(many=True, read_only=True)

    class Meta:
        model = Course
        fields = [
            "id", "slug", "title", "shortTitle", "category", "tagline",
            "duration", "format", "status", "flagship", "highlight", "skills",
            "accent", "gradient", "sort_order", "seoTitle", "seoDescription",
            "batches", "updated_at",
        ]


def _validate_http_url(value, allow_blank=True):
    if not value and allow_blank:
        return value
    if not (value.startswith("https://") or value.startswith("http://")):
        raise serializers.ValidationError("Enter a full http(s) URL.")
    return value


class CourseManageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = [
            "id", "slug", "title", "short_title", "category", "tagline",
            "duration", "format", "status", "flagship", "highlight", "skills",
            "accent", "gradient", "sort_order", "seo_title", "seo_description",
            "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_skills(self, value):
        if not isinstance(value, list) or any(not isinstance(item, str) for item in value):
            raise serializers.ValidationError("Skills must be a list of text items.")
        return [item.strip() for item in value if item.strip()]


class BatchManageSerializer(serializers.ModelSerializer):
    course_slug = serializers.CharField(source="course.slug", read_only=True)
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = CourseBatch
        fields = [
            "id", "course", "course_slug", "course_title", "name", "start_date",
            "end_date", "mode", "timetable_note", "seats_total", "status",
            "apply_url", "waitlist_url", "fee_note", "show_seats", "is_current",
            "sort_order", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_apply_url(self, value):
        return _validate_http_url(value)

    def validate_waitlist_url(self, value):
        return _validate_http_url(value)

    def validate(self, attrs):
        start = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if start and end and end < start:
            raise serializers.ValidationError({"end_date": "End date can't be before the start date."})
        return attrs


class ApplyClickSerializer(serializers.ModelSerializer):
    class Meta:
        model = ApplyClick
        fields = [
            "id", "course_slug", "batch_name", "destination", "source", "utm",
            "referrer", "created_at",
        ]
