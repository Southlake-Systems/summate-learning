from django.db import models


class SiteSetting(models.Model):
    name = models.CharField(max_length=120, default="Summate Learning")
    tagline = models.TextField(blank=True)
    legal_name = models.CharField(max_length=160, blank=True)
    email = models.EmailField(blank=True)
    careers_email = models.EmailField(blank=True)
    phone = models.CharField(max_length=40, blank=True)
    location = models.CharField(max_length=160, blank=True)
    address = models.JSONField(default=list, blank=True)
    regions = models.JSONField(default=list, blank=True)
    social = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "site setting"

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def __str__(self):
        return self.name


class Banner(models.Model):
    KEY_CHOICES = [
        ("announcement", "Announcement bar"),
        ("promo", "Mid-page promo"),
        ("placement", "Placement / hiring"),
        ("mentor_recruit", "Teach with us"),
    ]
    key = models.CharField(max_length=32, choices=KEY_CHOICES, unique=True)
    enabled = models.BooleanField(default=True)
    kicker = models.CharField(max_length=120, blank=True)
    title = models.CharField(max_length=200, blank=True)
    body = models.TextField(blank=True)
    text = models.TextField(blank=True)
    cta_label = models.CharField(max_length=80, blank=True)
    cta_url = models.CharField(max_length=500, blank=True)
    starts_at = models.DateTimeField(null=True, blank=True)
    ends_at = models.DateTimeField(null=True, blank=True)
    placeholder = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "key"]

    def is_active(self, now=None):
        from django.utils import timezone

        now = now or timezone.now()
        if not self.enabled:
            return False
        if self.starts_at and self.starts_at > now:
            return False
        if self.ends_at and self.ends_at <= now:
            return False
        return True

    def __str__(self):
        return self.get_key_display()
