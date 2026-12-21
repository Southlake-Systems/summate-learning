from django.db import models


class Course(models.Model):
    STATUS_CHOICES = [
        ("open", "Open for enrolment"),
        ("soon", "Coming soon"),
        ("closed", "Closed"),
    ]
    slug = models.SlugField(max_length=160, unique=True)
    title = models.CharField(max_length=200)
    short_title = models.CharField(max_length=80, blank=True)
    category = models.CharField(max_length=80, blank=True)
    tagline = models.TextField(blank=True)
    duration = models.CharField(max_length=120, blank=True)
    format = models.CharField(max_length=120, blank=True)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="open")
    flagship = models.BooleanField(default=False)
    highlight = models.TextField(blank=True)
    skills = models.JSONField(default=list, blank=True)
    accent = models.CharField(max_length=32, blank=True)
    gradient = models.CharField(max_length=255, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    seo_title = models.CharField(max_length=200, blank=True)
    seo_description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "id"]

    def __str__(self):
        return self.title


class CourseBatch(models.Model):
    STATUS_CHOICES = [
        ("open", "Open"),
        ("waitlist", "Waitlist only"),
        ("full", "Full"),
        ("closed", "Closed"),
    ]
    course = models.ForeignKey(Course, related_name="batches", on_delete=models.CASCADE)
    name = models.CharField(max_length=120)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    mode = models.CharField(max_length=120, blank=True)
    timetable_note = models.TextField(blank=True)
    seats_total = models.PositiveSmallIntegerField(default=30)
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default="open")
    apply_url = models.URLField(max_length=600, blank=True)
    waitlist_url = models.URLField(max_length=600, blank=True)
    fee_note = models.TextField(blank=True)
    show_seats = models.BooleanField(default=True)
    is_current = models.BooleanField(default=False)
    sort_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["sort_order", "start_date", "id"]

    def clean(self):
        from django.core.exceptions import ValidationError

        if self.end_date and self.end_date < self.start_date:
            raise ValidationError({"end_date": "End date can't be before the start date."})
        if self.is_current:
            qs = CourseBatch.objects.filter(course=self.course, is_current=True)
            if self.pk:
                qs = qs.exclude(pk=self.pk)
            if qs.exists():
                raise ValidationError({"is_current": "This course already has a current batch."})

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        if self.is_current:
            CourseBatch.objects.filter(course=self.course, is_current=True).exclude(pk=self.pk).update(is_current=False)

    def __str__(self):
        return f"{self.course.slug} — {self.name}"


class ApplyClick(models.Model):
    course = models.ForeignKey(Course, null=True, blank=True, on_delete=models.SET_NULL, related_name="clicks")
    batch = models.ForeignKey(CourseBatch, null=True, blank=True, on_delete=models.SET_NULL, related_name="clicks")
    course_slug = models.SlugField(max_length=160, blank=True)
    batch_name = models.CharField(max_length=120, blank=True)
    destination = models.CharField(max_length=600, blank=True)
    source = models.CharField(max_length=80, blank=True)
    utm = models.JSONField(default=dict, blank=True)
    referrer = models.CharField(max_length=500, blank=True)
    user_agent = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.course_slug or 'unknown'} -> {self.destination[:60]}"
