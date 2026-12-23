import json

from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone
from wagtail.admin.panels import FieldPanel, FieldRowPanel, MultiFieldPanel, PublishingPanel
from wagtail.contrib.settings.models import BaseGenericSetting
from wagtail.models import DraftStateMixin, PreviewableMixin, RevisionMixin

from core.fields import LinesField
from core.live_text import HELP as LIVE_HELP
from core.live_text import check_live_text, validate_live_text
from core.previews import WebsitePreview

phone_validator = RegexValidator(r"^\+\d[\d ]{8,16}$", "Start with the country code, such as +91 92928 38222.")


class SiteSetting(BaseGenericSetting):
    name = models.CharField(max_length=120, default="Summate Learning")
    legal_name = models.CharField(max_length=160, help_text="In the footer, legal pages and job listings.")

    phone = models.CharField(max_length=40, validators=[phone_validator])
    whatsapp = models.CharField("WhatsApp number", max_length=40, blank=True, validators=[phone_validator], help_text="Uses the phone number if empty.")
    email = models.EmailField("general email")
    careers_email = models.EmailField(help_text="Job applications are sent here.")

    address_line_1 = models.CharField("building and suite", max_length=160)
    address_line_2 = models.CharField("street", max_length=160, blank=True)
    area = models.CharField(max_length=80, blank=True)
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)
    postal_code = models.CharField("PIN code", max_length=6, validators=[RegexValidator(r"^\d{6}$", "Enter the 6 digits.")])
    regions = LinesField("states served", help_text="One per line. Tells search engines where you teach.")

    apply_url = models.URLField("application form", max_length=600, help_text="Every Apply button opens this, unless a course has its own form.")
    waitlist_url = models.URLField(
        "waitlist form", max_length=600, blank=True, help_text="Used when a batch is full. WhatsApp is used if empty.",
    )
    circle_url = models.URLField("Summate Circle form", max_length=600, blank=True)
    fee_note = models.CharField(
        max_length=200, blank=True, validators=[validate_live_text], help_text="Beside the fee details button on course pages. " + LIVE_HELP,
    )

    instagram = models.URLField("Instagram", blank=True)
    linkedin = models.URLField("LinkedIn", blank=True)
    threads = models.URLField("Threads", blank=True)
    facebook = models.URLField("Facebook", blank=True)
    youtube = models.URLField("YouTube", blank=True)
    x = models.URLField("X", blank=True)

    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        MultiFieldPanel([FieldRowPanel([FieldPanel("name"), FieldPanel("legal_name")])], heading="Organisation"),
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("phone"), FieldPanel("whatsapp")]),
            FieldRowPanel([FieldPanel("email"), FieldPanel("careers_email")]),
        ], heading="Contact"),
        MultiFieldPanel([
            FieldPanel("address_line_1"), FieldPanel("address_line_2"),
            FieldRowPanel([FieldPanel("area"), FieldPanel("city")]),
            FieldRowPanel([FieldPanel("state"), FieldPanel("postal_code")]),
            FieldPanel("regions"),
        ], heading="Address"),
        MultiFieldPanel([
            FieldPanel("apply_url"), FieldPanel("waitlist_url"), FieldPanel("circle_url"), FieldPanel("fee_note"),
        ], heading="Applications"),
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("instagram"), FieldPanel("linkedin")]),
            FieldRowPanel([FieldPanel("youtube"), FieldPanel("facebook")]),
            FieldRowPanel([FieldPanel("threads"), FieldPanel("x")]),
        ], heading="Social links"),
    ]

    class Meta:
        verbose_name = "site settings"

    @property
    def address(self):
        place = ", ".join(part for part in (self.area, self.city, self.state) if part)
        lines = [self.legal_name, f"{self.address_line_1}," if self.address_line_1 else "",
                 f"{self.address_line_2}," if self.address_line_2 else "", f"{place} - {self.postal_code}"]
        return [line for line in lines if line]

    @property
    def social(self):
        fields = ("instagram", "linkedin", "threads", "facebook", "youtube", "x")
        return [
            {"label": self._meta.get_field(f).verbose_name, "href": getattr(self, f)} for f in fields if getattr(self, f)
        ]


class ButtonAction(models.TextChoices):
    APPLY = "apply", "Apply for a course"
    PAGE = "page", "Open a page on this website"
    WHATSAPP = "whatsapp", "Start a WhatsApp chat"
    LINK = "link", "Open another website"


class SitePage(models.TextChoices):
    COURSES = "/courses", "Courses"
    ABOUT = "/about", "About"
    FACULTY = "/faculty", "Faculty and mentors"
    CIRCLE = "/circle", "Summate Circle"
    CAREERS = "/careers", "Careers"
    BLOGS = "/blogs", "Blog"
    FAQ = "/faq", "FAQ"
    CONTACT = "/contact", "Contact"


def shown_for(field, action):
    """Show a field only while the button does the thing it belongs to."""
    return FieldPanel(field, attrs={"data-w-rules-target": "show", "data-w-rules": json.dumps({"button_action": [action]})})


class BannerBase(WebsitePreview, PreviewableMixin, DraftStateMixin, RevisionMixin, models.Model):
    name = models.CharField("name for the team", max_length=80, help_text="Not shown on the website.")
    button_label = models.CharField("button text", max_length=28)
    button_action = models.CharField("the button will", max_length=16, choices=ButtonAction.choices, default=ButtonAction.APPLY)
    course = models.ForeignKey(
        "courses.Course", null=True, blank=True, on_delete=models.PROTECT, related_name="+",
        help_text="Live details like {start_date} come from this course's next batch. If the button applies for it, the banner comes down when applications close.",
    )
    page = models.CharField(max_length=40, choices=SitePage.choices, blank=True)
    link = models.URLField("website address", max_length=500, blank=True)
    priority = models.PositiveSmallIntegerField(
        default=10, help_text="When several banners are live, the highest number shows. The newest wins a tie.",
    )
    is_fallback = models.BooleanField("use as fallback", default=False, help_text="Shows only when no other banner is live.")
    updated_at = models.DateTimeField(auto_now=True)

    button_panels = [
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("button_label"), FieldPanel("button_action")]),
            shown_for("course", "apply"), shown_for("page", "page"), shown_for("link", "link"),
        ], heading="Button", attrs={"data-controller": "w-rules", "data-action": "change->w-rules#resolve"}),
        MultiFieldPanel([FieldPanel("priority"), FieldPanel("is_fallback")], heading="If several are live"),
        PublishingPanel(),
    ]

    class Meta:
        abstract = True
        ordering = ["-live", "is_fallback", "-priority", "-last_published_at"]

    def __str__(self):
        return self.name

    def clean(self):
        super().clean()
        needed = {ButtonAction.APPLY: ("course", self.course_id), ButtonAction.PAGE: ("page", self.page), ButtonAction.LINK: ("link", self.link)}
        field, value = needed.get(self.button_action, (None, True))
        # The form hides these, so nothing chosen earlier may linger in them.
        if self.button_action != ButtonAction.APPLY:
            self.course = None
        if self.button_action != ButtonAction.PAGE:
            self.page = ""
        if self.button_action != ButtonAction.LINK:
            self.link = ""
        check_live_text(self)
        if not value:
            raise ValidationError({field: "Choose one for this button." if field != "link" else "Enter the address for this button."})

    def showable(self, today=None):
        """Published, and any course it asks people to apply for is taking applications."""
        if not self.live or (self.expire_at and self.expire_at <= timezone.now()):
            return False
        if self.button_action == ButtonAction.APPLY and self.course:
            batch = self.course.main_batch(today)
            return bool(self.course.live and batch and batch.status.key == "open")
        return True

    @classmethod
    def current(cls):
        """Ordering puts normal banners by priority first, and fallbacks last."""
        rows = cls.objects.filter(live=True).select_related("course").order_by("is_fallback", "-priority", "-last_published_at")
        return next((banner for banner in rows if banner.showable()), None)

    def preview_payload(self):
        from .api import banner_payload

        return banner_payload(self)


class AnnouncementBanner(BannerBase):
    """The strip above the menu on every page."""

    preview_kind = "announcement"

    message = models.CharField(max_length=110, validators=[validate_live_text], help_text="Longer messages are cut off on phones. " + LIVE_HELP)

    panels = [MultiFieldPanel([FieldPanel("name"), FieldPanel("message")], heading="Message"), *BannerBase.button_panels]

    class Meta(BannerBase.Meta):
        abstract = False
        verbose_name = "announcement bar"


class PromoBanner(BannerBase):
    """The wide block on the home page."""

    preview_kind = "promo"

    kicker = models.CharField("small heading", max_length=40, blank=True)
    title = models.CharField(max_length=80, validators=[validate_live_text])
    body = models.TextField("text", max_length=240, blank=True, validators=[validate_live_text], help_text=LIVE_HELP)

    panels = [
        MultiFieldPanel([FieldPanel("name"), FieldPanel("kicker"), FieldPanel("title"), FieldPanel("body")], heading="Message"),
        *BannerBase.button_panels,
    ]

    class Meta(BannerBase.Meta):
        abstract = False
        verbose_name = "home page promo"
