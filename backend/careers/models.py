from django.db import models
from django.utils import timezone


class JobOpening(models.Model):
    STATUS_CHOICES = [("open", "Open"), ("closed", "Closed")]
    slug = models.SlugField(max_length=160, unique=True)
    title = models.CharField(max_length=200)
    area = models.CharField(max_length=120, blank=True)
    location = models.CharField(max_length=160, blank=True)
    employment = models.CharField(max_length=160, blank=True)
    joining = models.CharField(max_length=160, blank=True)
    summary = models.TextField(blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="open")
    posted_on = models.DateField(default=timezone.localdate)
    expires_at = models.DateTimeField(null=True, blank=True)
    remote = models.BooleanField(default=False)
    subject = models.CharField(max_length=200, blank=True)
    responsibilities = models.JSONField(default=list, blank=True)
    looking_for = models.JSONField(default=list, blank=True)
    nice_to_have = models.JSONField(default=list, blank=True)
    competencies = models.JSONField(default=list, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "-posted_on", "id"]

    def is_visible(self, now=None):
        now = now or timezone.now()
        if self.status != "open":
            return False
        if self.expires_at and self.expires_at <= now:
            return False
        return True

    def __str__(self):
        return self.title
