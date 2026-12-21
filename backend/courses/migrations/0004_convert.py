"""
Turn the old free text into structured facts.

- "24 weeks offline · 30 weeks online" becomes two deliveries.
- One batch for "Offline & online" becomes two, each with its own seats.
- Open and coming-soon courses stay live, except empty shells, which become drafts.
"""

import re

from django.db import migrations

THEMES = {"#F2A93B": "amber", "#1C5E6E": "teal", "#9FDEAF": "mint"}


def weeks_by_mode(duration, format_text):
    found = {mode: int(n) for n, mode in re.findall(r"(\d+)\s*weeks?\s*(offline|online)", duration.lower())}
    if found:
        return found
    number = re.search(r"\d+", duration)
    if not number:
        return {}
    text = format_text.lower()
    modes = [m for m in ("offline", "online") if m in text] or ["offline"]
    return {mode: int(number[0]) for mode in modes}


def convert(apps, schema_editor):
    Course = apps.get_model("courses", "Course")
    Category = apps.get_model("courses", "CourseCategory")
    Delivery = apps.get_model("courses", "CourseDelivery")

    for course in Course.objects.all():
        if course.old_category:
            course.category = Category.objects.get_or_create(name=course.old_category[:80])[0]
        course.theme = THEMES.get(course.old_accent.upper(), "teal")
        weeks = weeks_by_mode(course.old_duration, course.old_format)
        for order, (mode, count) in enumerate(sorted(weeks.items())):
            Delivery.objects.create(course=course, mode=mode, weeks=count, sort_order=order, points=[])
        course.live = bool(course.old_status != "closed" and weeks and course.tagline)
        course.has_unpublished_changes = not course.live
        if course.live:
            course.first_published_at = course.last_published_at = course.created_at
        course.save()

        for batch in course.batches.all():
            text = batch.old_mode.lower()
            modes = [m for m in ("offline", "online") if m in text] or list(weeks)[:1] or ["offline"]
            batch.applications_paused = batch.old_status in ("closed", "waitlist")
            batch.seats_confirmed = batch.seats_total if batch.old_status == "full" else 0
            batch.first_published_at = batch.last_published_at = batch.created_at
            batch.mode = modes[0]
            batch.save()
            for mode in modes[1:]:
                batch.pk = None
                batch._state.adding = True
                batch.mode = mode
                batch.save()


class Migration(migrations.Migration):
    dependencies = [("courses", "0003_new_fields")]
    operations = [migrations.RunPython(convert, migrations.RunPython.noop)]
