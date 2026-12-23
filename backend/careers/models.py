from datetime import timedelta

from django.core.exceptions import ValidationError
from django.db import models
from django.utils import timezone
from django.utils.text import slugify
from wagtail.admin.panels import FieldPanel, FieldRowPanel, MultiFieldPanel
from wagtail.models import DraftStateMixin, PreviewableMixin, RevisionMixin

from core.fields import LinesField
from core.previews import WebsitePreview


class Department(models.Model):
    name = models.CharField(max_length=80, unique=True)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Office(models.Model):
    name = models.CharField(max_length=80, unique=True, help_text="Shown as the job's location, such as “Kochi, Kerala”.")
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name


class Employment(models.TextChoices):
    """Values are Google's job posting types."""

    FULL_TIME = "FULL_TIME", "Full-time"
    PART_TIME = "PART_TIME", "Part-time"
    CONTRACTOR = "CONTRACTOR", "Contract"
    INTERN = "INTERN", "Internship"
    TEMPORARY = "TEMPORARY", "Temporary"


class Workplace(models.TextChoices):
    ONSITE = "onsite", "In the office"
    HYBRID = "hybrid", "Hybrid"
    REMOTE = "remote", "Always remote"


class Joining(models.TextChoices):
    IMMEDIATE = "immediate", "Immediately"
    DAYS_15 = "15_days", "Within 15 days"
    MONTH_1 = "1_month", "Within one month"
    MONTH_2 = "2_months", "Within two months"
    FLEXIBLE = "flexible", "Flexible"


def default_closing_date():
    return timezone.localdate() + timedelta(days=60)


class JobOpening(WebsitePreview, PreviewableMixin, DraftStateMixin, RevisionMixin, models.Model):
    preview_kind = "job"

    title = models.CharField(max_length=100, help_text="The job name only. Leave out location, dates and salary.")
    slug = models.SlugField(
        "page address", max_length=160, unique=True, blank=True, help_text="Filled from the title if empty. Changing it later breaks shared links.",
    )
    department = models.ForeignKey(Department, null=True, on_delete=models.PROTECT, related_name="jobs")
    summary = models.TextField(max_length=400, help_text="Two sentences on what this person will do.")
    closes_on = models.DateField(
        "last day to apply", default=default_closing_date, help_text="The job leaves the website, and Google, after this day.",
    )

    employment_type = models.CharField("employment", max_length=16, choices=Employment.choices, default=Employment.FULL_TIME)
    workplace = models.CharField(
        max_length=16, choices=Workplace.choices, default=Workplace.ONSITE,
        help_text="Google lists “Always remote” jobs as work from home, so use it only when the job stays fully remote.",
    )
    workplace_note = models.CharField(max_length=80, blank=True, help_text="Such as “remote at first”.")
    office = models.ForeignKey(
        Office, null=True, blank=True, on_delete=models.PROTECT, related_name="jobs", help_text="Needed unless the job is always remote.",
    )
    joining = models.CharField(max_length=16, choices=Joining.choices, default=Joining.MONTH_1)
    salary_min = models.PositiveIntegerField("yearly salary from (₹)", null=True, blank=True)
    salary_max = models.PositiveIntegerField("yearly salary to (₹)", null=True, blank=True, help_text="Shown only when both are filled.")

    responsibilities = LinesField("what they'll do", min_items=3, help_text="One per line. At least 3.")
    looking_for = LinesField("what you're looking for", min_items=3, help_text="One per line. At least 3.")
    nice_to_have = LinesField(blank=True, help_text="One per line.")
    competencies = LinesField("key skills", blank=True, help_text="One or two words per line.")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        MultiFieldPanel([
            FieldPanel("title"),
            FieldRowPanel([FieldPanel("department"), FieldPanel("closes_on")]),
            FieldPanel("summary"),
            FieldPanel("slug"),
        ], heading="Job"),
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("employment_type"), FieldPanel("joining")]),
            FieldRowPanel([FieldPanel("workplace"), FieldPanel("office")]),
            FieldPanel("workplace_note"),
            FieldRowPanel([FieldPanel("salary_min"), FieldPanel("salary_max")]),
        ], heading="Working arrangement"),
        MultiFieldPanel([
            FieldPanel("responsibilities"), FieldPanel("looking_for"), FieldPanel("nice_to_have"), FieldPanel("competencies"),
        ], heading="Details"),
    ]

    class Meta:
        ordering = ["-first_published_at", "-id"]
        verbose_name = "job"

    def __str__(self):
        return self.title

    def clean(self):
        super().clean()
        if not self.slug:
            self.slug = slugify(self.title)[:160]
        errors = {}
        if self.workplace != Workplace.REMOTE and not self.office_id:
            errors["office"] = "Choose the office, or set the workplace to Always remote."
        if (self.salary_min is None) != (self.salary_max is None):
            errors["salary_max"] = "Fill in both salary figures, or neither."
        elif self.salary_min is not None and self.salary_max < self.salary_min:
            errors["salary_max"] = "This must be at least the lower figure."
        if errors:
            raise ValidationError(errors)

    @property
    def is_open(self):
        return self.live and self.closes_on >= timezone.localdate()

    @property
    def posted_on(self):
        return timezone.localtime(self.first_published_at or timezone.now()).date()

    @property
    def location(self):
        if self.workplace == Workplace.REMOTE:
            text = "Remote, India"
        elif self.workplace == Workplace.HYBRID:
            text = f"{self.office}, hybrid"
        else:
            text = str(self.office)
        return f"{text} ({self.workplace_note})" if self.workplace_note else text

    def preview_payload(self):
        from .api import job_payload

        return job_payload(self)
