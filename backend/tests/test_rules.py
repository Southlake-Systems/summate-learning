from datetime import date

from django.core.exceptions import ValidationError
from django.db.models import ProtectedError
from django.test import SimpleTestCase

from careers.models import JobOpening
from core.live_text import details, fill
from courses.models import Course, CourseBatch
from sitecontent.models import AnnouncementBanner

from .base import ContentTestCase


class LiveTextTests(SimpleTestCase):
    def test_fill(self):
        values = details(None, "+91 1")
        self.assertEqual(fill("{batch} is next. {batch}, or {batch}.", values), "Our next batch is next. Our next batch, or our next batch.")
        self.assertEqual(fill({"a": ["{phone}", 3]}, values), {"a": ["+91 1", 3]})
        self.assertEqual(fill("{unknown}", values), "{unknown}")


class ValidationTests(ContentTestCase):
    def refuses(self, instance, field):
        with self.assertRaises(ValidationError) as caught:
            instance.full_clean()
        self.assertIn(field, caught.exception.message_dict)

    def test_batch(self):
        def batch(**values):
            return CourseBatch(**{"course": self.fde, "mode": "offline", "name": "Batch 9", "start_date": date(2090, 6, 1), **values})

        batch().full_clean()
        self.refuses(batch(end_date=date(2090, 5, 1)), "end_date")
        self.refuses(batch(applications_close_on=date(2090, 6, 1)), "applications_close_on")
        self.refuses(batch(applications_open_on=date(2090, 6, 1)), "applications_open_on")
        self.refuses(batch(seats_total=10, seats_confirmed=11), "seats_confirmed")
        self.refuses(batch(name="Batch 1"), "__all__")
        self.refuses(batch(seats_total=0), "__all__")
        self.fde.deliveries.filter(mode="offline").delete()
        self.refuses(batch(course=Course.objects.get(pk=self.fde.pk)), "mode")

    def test_course(self):
        other = Course.objects.exclude(pk=self.fde.pk).first()
        other.flagship = True
        self.refuses(other, "flagship")
        self.fde.lede = "Starts {start_dat}"
        self.refuses(self.fde, "lede")

    def test_banner_needs_what_its_button_opens(self):
        for action, field in (("apply", "course"), ("page", "page"), ("link", "link")):
            self.refuses(AnnouncementBanner(name="a", message="a", button_label="a", button_action=action), field)
        self.refuses(AnnouncementBanner(name="a", message="a", button_label="{oops}", button_action="whatsapp"), "button_label")

    def test_job(self):
        job = JobOpening.objects.first()
        job.full_clean()
        job.salary_min = 500000
        self.refuses(job, "salary_max")
        job.salary_min, job.office, job.workplace = None, None, "onsite"
        self.refuses(job, "office")

    def test_a_course_with_batches_cannot_be_deleted(self):
        with self.assertRaises(ProtectedError):
            self.fde.delete()
