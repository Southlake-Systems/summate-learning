"""Anything that changes what the public sees refreshes the website."""

from django.db.models.signals import post_delete, post_save
from wagtail.log_actions import log
from wagtail.signals import published, unpublished

from .services.revalidate import refresh_website


def log_settings(instance, created, raw=False, **kwargs):
    if not raw and not created:
        log(instance, "wagtail.edit")


def connect():
    from blog.models import BlogPost
    from careers.models import Department, JobOpening, Office
    from courses.models import Course, CourseBatch, CourseCategory
    from sitecontent.models import AnnouncementBanner, PromoBanner, SiteSetting

    drafted = (Course, CourseBatch, JobOpening, BlogPost, AnnouncementBanner, PromoBanner)
    plain = (CourseCategory, Department, Office, SiteSetting)
    for model in drafted:
        published.connect(refresh_website, sender=model)
        unpublished.connect(refresh_website, sender=model)
    for model in plain:
        post_save.connect(refresh_website, sender=model)
    for model in (*drafted, *plain):
        post_delete.connect(refresh_website, sender=model)
    # Wagtail logs edits to everything except settings.
    post_save.connect(log_settings, sender=SiteSetting)
