"""Turn the old free-text location, employment and joining into choices."""

import re
from datetime import datetime, time, timedelta

from django.db import migrations
from django.utils import timezone

EMPLOYMENT = [("part", "PART_TIME"), ("intern", "INTERN"), ("contract", "CONTRACTOR"), ("temporary", "TEMPORARY")]
JOINING = [("immediate", "immediate"), ("15", "15_days"), ("one month", "1_month"), ("two month", "2_months"), ("flexible", "flexible")]


def match(text, options, default):
    return next((value for word, value in options if word in text.lower()), default)


def convert(apps, schema_editor):
    Job = apps.get_model("careers", "JobOpening")
    Department = apps.get_model("careers", "Department")
    Office = apps.get_model("careers", "Office")
    for job in Job.objects.all():
        if job.old_area:
            job.department = Department.objects.get_or_create(name=job.old_area[:80])[0]
        place = job.old_location.lower()
        if "kochi" in place or not job.old_remote:
            job.office = Office.objects.get_or_create(name="Kochi, Kerala", defaults={"city": "Kochi", "state": "Kerala"})[0]
        if "hybrid" in place:
            job.workplace = "hybrid"
            if "remote" in place:
                job.workplace_note = "remote at first"
        elif job.old_remote and not re.search("kochi", place):
            job.workplace = "remote"
        else:
            job.workplace = "onsite"
        job.employment_type = match(job.old_employment, EMPLOYMENT, "FULL_TIME")
        job.joining = match(job.old_joining, JOINING, "1_month")
        # The website told Google 90 days after posting when no date was set.
        job.closes_on = timezone.localdate(job.old_expires_at) if job.old_expires_at else job.old_posted_on + timedelta(days=90)
        job.live = job.old_status == "open"
        job.has_unpublished_changes = not job.live
        job.first_published_at = job.last_published_at = timezone.make_aware(datetime.combine(job.old_posted_on, time(9)))
        job.save()


class Migration(migrations.Migration):
    dependencies = [("careers", "0003_new_fields")]
    operations = [migrations.RunPython(convert, migrations.RunPython.noop)]
