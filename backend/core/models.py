from django.core.serializers.json import DjangoJSONEncoder
from django.db import models


class PreviewPayload(models.Model):
    """A draft waiting to be shown on the website. Kept for two hours."""

    token = models.CharField(max_length=64, primary_key=True)
    kind = models.CharField(max_length=32)
    data = models.JSONField(encoder=DjangoJSONEncoder)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)


class ActivityLog(models.Model):
    """History from before the move to Wagtail, which keeps its own log."""

    actor = models.ForeignKey("user.User", null=True, blank=True, on_delete=models.SET_NULL)
    action = models.CharField(max_length=32)
    model_name = models.CharField(max_length=64)
    object_id = models.CharField(max_length=64, blank=True)
    summary = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.action} {self.model_name} {self.object_id}"
