import json
from pathlib import Path

from django.core.management.base import BaseCommand

from careers.models import JobOpening
from courses.models import Course, CourseBatch
from sitecontent.models import Banner, SiteSetting

SEED_FILE = Path(__file__).resolve().parents[3] / "seed" / "content.json"


class Command(BaseCommand):
    help = "Seed site content from backend/seed/content.json (idempotent)."

    def add_arguments(self, parser):
        parser.add_argument("--file", default=str(SEED_FILE))

    def handle(self, *args, **options):
        data = json.loads(Path(options["file"]).read_text())
        site = data.get("site", {})
        setting = SiteSetting.get_solo()
        for field, value in site.items():
            if hasattr(setting, field):
                setattr(setting, field, value)
        setting.save()

        for index, banner in enumerate(data.get("banners", [])):
            Banner.objects.update_or_create(
                key=banner["key"],
                defaults={
                    "enabled": banner.get("enabled", True),
                    "kicker": banner.get("kicker", ""),
                    "title": banner.get("title", ""),
                    "body": banner.get("body", ""),
                    "text": banner.get("text", ""),
                    "cta_label": banner.get("cta_label", ""),
                    "cta_url": banner.get("cta_url", ""),
                    "placeholder": banner.get("placeholder", False),
                    "sort_order": index,
                },
            )

        for index, course in enumerate(data.get("courses", [])):
            batch_data = course.pop("batch", None)
            course_obj, _ = Course.objects.update_or_create(
                slug=course["slug"],
                defaults={
                    "title": course.get("title", ""),
                    "short_title": course.get("short_title", ""),
                    "category": course.get("category", ""),
                    "tagline": course.get("tagline", ""),
                    "duration": course.get("duration", ""),
                    "format": course.get("format", ""),
                    "status": course.get("status", "open"),
                    "flagship": course.get("flagship", False),
                    "highlight": course.get("highlight", ""),
                    "skills": course.get("skills", []),
                    "accent": course.get("accent", ""),
                    "gradient": course.get("gradient", ""),
                    "sort_order": index,
                    "seo_title": course.get("seo_title", ""),
                    "seo_description": course.get("seo_description", ""),
                },
            )
            if batch_data and not course_obj.batches.exists():
                CourseBatch.objects.create(
                    course=course_obj,
                    name=batch_data.get("name", "Batch 1"),
                    start_date=batch_data["start_date"],
                    end_date=batch_data.get("end_date"),
                    mode=batch_data.get("mode", ""),
                    timetable_note=batch_data.get("timetable_note", ""),
                    seats_total=batch_data.get("seats_total", 30),
                    status=batch_data.get("status", "open"),
                    apply_url=batch_data.get("apply_url", ""),
                    waitlist_url=batch_data.get("waitlist_url", ""),
                    fee_note=batch_data.get("fee_note", ""),
                    show_seats=batch_data.get("show_seats", True),
                    is_current=True,
                    sort_order=0,
                )

        for index, job in enumerate(data.get("jobs", [])):
            JobOpening.objects.update_or_create(
                slug=job["slug"],
                defaults={
                    "title": job.get("title", ""),
                    "area": job.get("area", ""),
                    "location": job.get("location", ""),
                    "employment": job.get("employment", ""),
                    "joining": job.get("joining", ""),
                    "summary": job.get("summary", ""),
                    "status": job.get("status", "open"),
                    "posted_on": job.get("posted_on"),
                    "remote": job.get("remote", False),
                    "subject": job.get("subject", ""),
                    "responsibilities": job.get("responsibilities", []),
                    "looking_for": job.get("looking_for", []),
                    "nice_to_have": job.get("nice_to_have", []),
                    "competencies": job.get("competencies", []),
                    "sort_order": index,
                },
            )

        self.stdout.write(self.style.SUCCESS("Seeded site content."))
