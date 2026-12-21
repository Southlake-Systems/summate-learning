from datetime import timedelta

from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q
from django.utils.text import slugify
from modelcluster.fields import ParentalKey
from modelcluster.models import ClusterableModel
from wagtail.admin.panels import (
    FieldPanel,
    FieldRowPanel,
    HelpPanel,
    InlinePanel,
    MultiFieldPanel,
    ObjectList,
    TabbedInterface,
)
from wagtail.fields import StreamField
from wagtail.models import DraftStateMixin, Orderable, PreviewableMixin, RevisionMixin

from core.fields import LinesField
from core.live_text import HELP as LIVE_HELP
from core.live_text import check_live_text, validate_live_text
from core.previews import WebsitePreview

from . import status
from .blocks import CoursePageBlock
from .panels import BatchesPanel


class Mode(models.TextChoices):
    OFFLINE = "offline", "Offline (Kochi)"
    ONLINE = "online", "Online (live classes)"


class CourseCategory(models.Model):
    name = models.CharField(max_length=80, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "course category"
        verbose_name_plural = "course categories"

    def __str__(self):
        return self.name


class Theme(models.TextChoices):
    AMBER = "amber", "Amber"
    TEAL = "teal", "Teal"
    MINT = "mint", "Mint"
    CORAL = "coral", "Coral"


THEME_COLOURS = {
    Theme.AMBER: ("#F2A93B", "linear-gradient(135deg, #1C5E6E 0%, #F2A93B 55%, #9FDEAF 100%)"),
    Theme.TEAL: ("#1C5E6E", "linear-gradient(135deg, #1C5E6E 0%, #24707F 48%, #9FDEAF 100%)"),
    Theme.MINT: ("#9FDEAF", "linear-gradient(135deg, #1C5E6E 0%, #9FDEAF 50%, #9FDEAF 100%)"),
    Theme.CORAL: ("#F2A93B", "linear-gradient(135deg, #F2A93B 0%, #F28A6B 50%, #F2A93B 100%)"),
}


class Course(WebsitePreview, PreviewableMixin, DraftStateMixin, RevisionMixin, ClusterableModel):
    """What we teach. Dates and seats belong to its batches."""

    preview_kind = "course"

    title = models.CharField(max_length=80, help_text="Shown at the top of the course page and on cards.")
    short_title = models.CharField("short name", max_length=24, help_text="Used in menus, where space is tight.")
    slug = models.SlugField(
        "page address", max_length=160, unique=True, blank=True,
        help_text="The end of the page's link. Filled from the title if empty. Changing it later breaks shared links.",
    )
    category = models.ForeignKey(
        CourseCategory, null=True, on_delete=models.PROTECT, related_name="courses",
        help_text="Shown above the title on course cards.",
    )
    flagship = models.BooleanField(
        default=False, help_text="Shown first and largest. Only one course can be the flagship.",
    )
    sort_order = models.PositiveIntegerField("position", default=0, help_text="Lower numbers come first.")
    theme = models.CharField(max_length=16, choices=Theme.choices, default=Theme.TEAL, help_text="Colours of the course card.")

    tagline = models.CharField("summary", max_length=160, help_text="On course cards, and in search results unless you set another.")
    home_text = models.CharField(
        "home page text", max_length=200, blank=True,
        help_text="On the home page when this is the flagship. Uses the summary if empty.",
    )
    skills = LinesField(min_items=3, max_items=8, help_text="One per line, 3 to 8.")

    lede = models.TextField("introduction", blank=True, max_length=300, help_text="Under the title on the course page. Uses the summary if empty.")
    alternative = models.CharField(
        "other ways to take it", max_length=160, blank=True,
        help_text="One line beside the title, such as “Take it on its own, or as part of FDE.”",
    )
    batches_intro = models.TextField("batches introduction", blank=True, help_text="Above the offline and online cards.")
    batches_note = models.CharField("batches note", max_length=200, blank=True, help_text="Small print under the cards.")
    content = StreamField(
        CoursePageBlock(), blank=True, verbose_name="page sections",
        help_text="A course without sections is listed, but has no page of its own. " + LIVE_HELP,
    )

    apply_url = models.URLField(
        "application form", max_length=600, blank=True, help_text="Only if this course has its own form. Otherwise the form in Site settings is used.",
    )
    waitlist_url = models.URLField(
        "waitlist form", max_length=600, blank=True, help_text="Only if this course has its own form. Otherwise the form in Site settings is used.",
    )
    fee_note = models.CharField(
        max_length=200, blank=True, validators=[validate_live_text],
        help_text="Only if this course is different. Otherwise the note in Site settings is used. " + LIVE_HELP,
    )

    seo_title = models.CharField("search title", max_length=70, blank=True, help_text="Uses the course title if empty.")
    seo_description = models.TextField(
        "search description", max_length=300, blank=True, validators=[validate_live_text],
        help_text="Uses the summary if empty. " + LIVE_HELP,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    edit_handler = TabbedInterface([
        ObjectList([
            MultiFieldPanel([
                FieldPanel("title"),
                FieldRowPanel([FieldPanel("short_title"), FieldPanel("category")]),
                FieldPanel("slug"),
            ], heading="Name"),
            MultiFieldPanel([
                FieldPanel("tagline"),
                FieldPanel("skills"),
                FieldRowPanel([FieldPanel("theme"), FieldPanel("sort_order")]),
            ], heading="Course card"),
            MultiFieldPanel([FieldPanel("flagship"), FieldPanel("home_text")], heading="Flagship"),
        ], heading="Basics"),
        ObjectList([
            HelpPanel("<p>How the course is taught. Its length is written from these, and each batch's end date is worked out from them.</p>"),
            InlinePanel("deliveries", heading="Ways to take it", label="Delivery", min_num=1, max_num=2),
            FieldPanel("batches_intro"),
            FieldPanel("batches_note"),
        ], heading="Offline and online"),
        ObjectList([BatchesPanel(heading="Batches")], heading="Batches"),
        ObjectList([FieldPanel("lede"), FieldPanel("alternative"), FieldPanel("content")], heading="Course page"),
        ObjectList([
            FieldPanel("apply_url"), FieldPanel("waitlist_url"), FieldPanel("fee_note"),
        ], heading="Applications"),
        ObjectList([FieldPanel("seo_title"), FieldPanel("seo_description")], heading="Search"),
    ])

    class Meta:
        ordering = ["-flagship", "sort_order", "id"]
        constraints = [
            models.UniqueConstraint(fields=["flagship"], condition=Q(flagship=True), name="one_flagship_course"),
        ]

    def __str__(self):
        return self.title

    def clean(self):
        super().clean()
        if not self.slug:
            self.slug = slugify(self.title)[:160]
        if self.flagship:
            other = Course.objects.filter(flagship=True).exclude(pk=self.pk).first()
            if other:
                raise ValidationError({"flagship": f"{other} is the flagship. Turn it off there first."})
        check_live_text(self)
        if self.content:
            try:
                validate_live_text(self.content.get_prep_value())
            except ValidationError as error:
                raise ValidationError({"content": error.messages})

    # ---- Facts worked out from the fields above ----

    def _delivery(self, mode):
        return next((d for d in self.deliveries.all() if d.mode == mode), None)

    def weeks_for(self, mode):
        delivery = self._delivery(mode)
        return delivery.weeks if delivery else None

    @property
    def duration(self):
        weeks = {d.mode: d.weeks for d in self.deliveries.all()}
        if len(weeks) == 2:
            return f"{weeks['offline']} weeks offline · {weeks['online']} weeks online"
        return f"{next(iter(weeks.values()))} weeks" if weeks else ""

    @property
    def format(self):
        modes = {d.mode for d in self.deliveries.all()}
        if len(modes) == 2:
            return "Offline & online"
        return {"offline": "Offline", "online": "Live online"}.get(next(iter(modes), ""), "")

    @property
    def colours(self):
        return THEME_COLOURS[Theme(self.theme)]

    def live_batches(self):
        return [b for b in self.batches.all() if b.live]

    def main_batch(self, today=None):
        return status.main_batch(self.live_batches(), today)

    def preview_payload(self):
        from .api import course_payload

        return course_payload(self, main=self.main_batch() if self.pk else None)


class CourseDelivery(Orderable):
    course = ParentalKey(Course, related_name="deliveries", on_delete=models.CASCADE)
    mode = models.CharField(max_length=16, choices=Mode.choices)
    weeks = models.PositiveSmallIntegerField()
    pace = models.CharField(max_length=40, blank=True, help_text="Added after the weeks, such as “full-time”.")
    points = LinesField(blank=True, help_text="Days, times and who it suits. One per line.")
    recommended = models.BooleanField(default=False, help_text="Outlines this card on the course page.")

    panels = [
        FieldRowPanel([FieldPanel("mode"), FieldPanel("weeks"), FieldPanel("pace")]),
        FieldPanel("points"),
        FieldPanel("recommended"),
    ]

    class Meta(Orderable.Meta):
        constraints = [models.UniqueConstraint(fields=["course", "mode"], name="one_delivery_per_mode")]

    def clean(self):
        super().clean()
        if self.weeks is not None and not 1 <= self.weeks <= 104:
            raise ValidationError({"weeks": "Enter between 1 and 104 weeks."})


class CourseBatch(DraftStateMixin, RevisionMixin, models.Model):
    """One group: one course, one mode, one start date."""

    course = models.ForeignKey(Course, related_name="batches", on_delete=models.PROTECT)
    mode = models.CharField("taught", max_length=16, choices=Mode.choices)
    name = models.CharField(max_length=40, help_text="Shown on the website, such as “Batch 2”.")
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True, help_text="Worked out from the course length if empty.")

    applications_open_on = models.DateField(
        "applications open", null=True, blank=True, help_text="Opens as soon as the batch is published if empty.",
    )
    applications_close_on = models.DateField(
        "last day to apply", null=True, blank=True, help_text="The day before the start date if empty.",
    )
    applications_paused = models.BooleanField(
        "pause applications", default=False, help_text="Stops applications now, whatever the dates say.",
    )

    seats_total = models.PositiveSmallIntegerField("seats", default=30, help_text="Shown on the website.")
    seats_confirmed = models.PositiveSmallIntegerField(
        "seats taken", default=0,
        help_text="Update this as people enrol. Not shown on the website. When every seat is taken, Apply becomes Join the waitlist.",
    )
    cancelled = models.BooleanField(default=False, help_text="Removes it from the website and keeps the record.")
    internal_note = models.TextField("note for the team", blank=True, help_text="Never shown on the website.")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        MultiFieldPanel([
            FieldPanel("course"),
            FieldRowPanel([FieldPanel("name"), FieldPanel("mode")]),
        ], heading="Batch"),
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("start_date"), FieldPanel("end_date")]),
        ], heading="Classes"),
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("applications_open_on"), FieldPanel("applications_close_on")]),
            FieldRowPanel([FieldPanel("seats_total"), FieldPanel("seats_confirmed")]),
            FieldPanel("applications_paused"),
        ], heading="Applications and seats"),
        MultiFieldPanel([FieldPanel("cancelled"), FieldPanel("internal_note")], heading="For the team"),
    ]

    class Meta:
        ordering = ["start_date", "course__sort_order", "mode", "id"]
        verbose_name = "batch"
        verbose_name_plural = "batches"
        constraints = [
            models.UniqueConstraint(
                fields=["course", "mode", "name"], name="unique_batch_per_course_and_mode",
                violation_error_message="This course already has a batch with this name and mode.",
            ),
            models.CheckConstraint(condition=Q(seats_total__gte=1), name="batch_has_seats", violation_error_message="A batch needs at least 1 seat."),
        ]

    def __str__(self):
        return f"{self.name}, {self.course.short_title or self.course.title}, {self.get_mode_display().split(' ')[0].lower()}"

    def clean(self):
        super().clean()
        errors = {}
        start, close, opens = self.start_date, self.applications_close_on, self.applications_open_on
        if start and self.end_date and self.end_date <= start:
            errors["end_date"] = "Choose a date after the start date."
        if start and close and close >= start:
            errors["applications_close_on"] = "Applications must close before classes start."
        last_day = close or (start - timedelta(days=1) if start else None)
        if opens and last_day and opens > last_day:
            errors["applications_open_on"] = "Applications can't open after the last day to apply."
        if self.course_id and self.mode and not self.course.weeks_for(self.mode):
            errors["mode"] = f"{self.course} isn't taught this way. Add it under “Offline and online” on the course."
        if self.seats_total is not None and self.seats_confirmed is not None and self.seats_confirmed > self.seats_total:
            errors["seats_confirmed"] = f"This batch has {self.seats_total} seats."
        if errors:
            raise ValidationError(errors)

    @property
    def status(self):
        return status.batch_status(self)

    @property
    def closing_date(self):
        return status.closing_date(self)

    @property
    def ending_date(self):
        return status.ending_date(self)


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
        return f"{self.course_slug or 'unknown'} to {self.destination[:60]}"
