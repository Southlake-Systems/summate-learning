"""
Load backend/seed/content.json: the content that used to live in the website's code.

It only fills gaps. Anything already in the database, including staff edits, is
left alone, so it is safe to run more than once.
"""

import json
from datetime import date, datetime, time, timedelta
from pathlib import Path

from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from careers.models import Department, JobOpening, Office
from courses.blocks import stream_from_detail
from courses.models import Course, CourseBatch, CourseCategory, CourseDelivery
from sitecontent.models import AnnouncementBanner, PromoBanner, SiteSetting

SEED_FILE = Path(__file__).resolve().parents[3] / "seed" / "content.json"


def fill_blanks(instance, values):
    """Set only the fields that are still empty."""
    for field, value in values.items():
        if value and not getattr(instance, field):
            setattr(instance, field, value)


class Command(BaseCommand):
    help = "Load the starting content. Fills gaps only."

    def add_arguments(self, parser):
        parser.add_argument("--file", default=str(SEED_FILE))

    @transaction.atomic
    def handle(self, *args, **options):
        data = json.loads(Path(options["file"]).read_text())
        self.now = timezone.now()
        self.site(data["site"])
        for order, course in enumerate(data["courses"]):
            self.course(order, course, data["batch"])
        self.jobs(data["jobs"], data["office"])
        self.banners(data)
        call_command("import_blog", stdout=self.stdout)
        self.stdout.write(self.style.SUCCESS("Starting content is loaded."))

    def site(self, values):
        site = SiteSetting.load()
        fill_blanks(site, values)
        site.save()

    def course(self, order, data, batch):
        deliveries, sections = data.pop("deliveries"), data.pop("sections", None)
        category = CourseCategory.objects.get_or_create(name=data.pop("category"))[0]
        theme, flagship = data.pop("theme"), data.pop("flagship")
        course = Course.objects.filter(slug=data["slug"]).first()
        created = course is None
        if created:
            flagship = flagship and not Course.objects.filter(flagship=True).exists()
            course = Course(
                slug=data["slug"], theme=theme, flagship=flagship, sort_order=order,
                live=True, first_published_at=self.now, last_published_at=self.now,
            )
        course.category = course.category or category
        fill_blanks(course, data)
        if sections and not course.content:
            course.content = stream_from_detail(sections)
        course.save()

        existing = {d.mode: d for d in CourseDelivery.objects.filter(course=course)}
        for position, values in enumerate(deliveries):
            row = existing.get(values["mode"])
            if row is None:
                if created or not existing:
                    CourseDelivery.objects.create(course=course, sort_order=position, **values)
            elif not row.points and not row.pace:
                row.points, row.pace, row.recommended = values["points"], values["pace"], values["recommended"]
                row.save()

        if created and sections:
            for values in deliveries:
                CourseBatch.objects.create(
                    course=course, mode=values["mode"], name=batch["name"], seats_total=batch["seats_total"],
                    start_date=date.fromisoformat(batch["start_date"]),
                    live=True, first_published_at=self.now, last_published_at=self.now,
                )

    def jobs(self, jobs, office):
        for data in jobs:
            if JobOpening.objects.filter(slug=data["slug"]).exists():
                continue
            posted = date.fromisoformat(data.pop("posted_on"))
            published = timezone.make_aware(datetime.combine(posted, time(9)))
            JobOpening.objects.create(
                **{**data, "department": Department.objects.get_or_create(name=data["department"])[0]},
                office=Office.objects.get_or_create(name=office["name"], defaults=office)[0],
                closes_on=posted + timedelta(days=90),
                live=True, first_published_at=published, last_published_at=published,
            )

    def banners(self, data):
        """Drafts: someone should look at them before they go on the website."""
        course = Course.objects.filter(flagship=True).first()
        for model, key in ((AnnouncementBanner, "announcement"), (PromoBanner, "promo")):
            if not model.objects.exists():
                model.objects.create(**data[key], course=course, live=False, has_unpublished_changes=True)
