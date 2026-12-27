from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone
from django.utils.text import slugify
from wagtail.admin.panels import FieldPanel, FieldRowPanel, MultiFieldPanel
from wagtail.models import DraftStateMixin, PreviewableMixin, RevisionMixin

from core.fields import LinesField
from core.previews import WebsitePreview

BODY_HELP = (
    "Leave an empty line between paragraphs. Start a line with ## for a heading, ### for a smaller one, "
    "- for a bullet, 1. for a numbered list, or > for a quote. "
    "Write **bold**, `code` and [link text](https://example.com)."
)


class BlogPost(WebsitePreview, PreviewableMixin, DraftStateMixin, RevisionMixin, models.Model):
    preview_kind = "post"

    title = models.CharField(max_length=200)
    slug = models.SlugField(
        "page address", max_length=160, unique=True, blank=True, help_text="Filled from the title if empty. Changing it later breaks shared links.",
    )
    excerpt = models.TextField("summary", max_length=400, help_text="One or two sentences. Shown on the blog page and in Google.")
    # The website draws this small set of Markdown itself, so a post can never inject HTML.
    body = models.TextField("post", help_text=BODY_HELP)
    cover_upload = models.ForeignKey(
        "wagtailimages.Image", verbose_name="upload a cover image", null=True, blank=True, on_delete=models.SET_NULL, related_name="+",
        help_text="Upload or choose an image. Without one, the card shows the title's first letter.",
    )
    # Legacy links from the imported blog. Kept so existing posts keep their image;
    # editors now upload an image instead.
    cover_image = models.CharField(
        "cover image link", max_length=500, blank=True,
        help_text="Legacy cover image link. Not editable in the admin.",
        validators=[RegexValidator(r"^(https?://|/)[^\s\"\\]+$", "Start with https:// or /, with no spaces or quotes.")],
    )
    author = models.CharField(max_length=100, default="Summate Learning")
    author_link = models.URLField(
        "author profile link", max_length=500, blank=True,
        help_text="Where clicking the author's name goes. Leave empty to show the name as plain text.",
    )
    published_on = models.DateField(
        "date shown", default=timezone.localdate, help_text="Also sets the order, newest first. To publish later, set a schedule instead.",
    )
    tags = LinesField(blank=True, max_items=8, help_text="One per line, up to 8. The first one shows on the card.")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    panels = [
        MultiFieldPanel([FieldPanel("title"), FieldPanel("excerpt"), FieldPanel("body")], heading="Post"),
        MultiFieldPanel([
            FieldRowPanel([FieldPanel("author"), FieldPanel("published_on")]),
            FieldPanel("author_link"),
            FieldPanel("cover_upload"),
            FieldPanel("tags"),
            FieldPanel("slug"),
        ], heading="Details"),
    ]

    class Meta:
        ordering = ["-published_on", "-id"]
        verbose_name = "blog post"

    def __str__(self):
        return self.title

    def clean(self):
        super().clean()
        if not self.slug:
            self.slug = slugify(self.title)[:160].strip("-")

    def preview_payload(self):
        from .api import post_payload

        return post_payload(self)
