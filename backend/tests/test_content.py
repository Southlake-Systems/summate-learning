import json
from io import StringIO

from django.core.management import call_command

from blog.models import BlogPost
from careers.models import JobOpening
from core.management.commands.seed_content import SEED_FILE
from courses.models import Course, CourseBatch, CourseDelivery

from .base import FDE, ContentTestCase


class StartingContentTests(ContentTestCase):
    def test_every_record_passes_its_own_rules(self):
        for model in (Course, CourseDelivery, CourseBatch, JobOpening, BlogPost):
            for item in model.objects.all():
                with self.subTest(item=str(item)):
                    item.full_clean()

    def test_loading_again_keeps_staff_edits(self):
        Course.objects.filter(pk=self.fde.pk).update(tagline="Edited by staff")
        CourseBatch.objects.filter(pk=self.offline.pk).update(seats_total=12)
        before = {model: model.objects.count() for model in (Course, CourseBatch, CourseDelivery, JobOpening, BlogPost)}
        call_command("seed_content", stdout=StringIO())
        self.fde.refresh_from_db()
        self.offline.refresh_from_db()
        self.assertEqual((self.fde.tagline, self.offline.seats_total), ("Edited by staff", 12))
        self.assertEqual({model: model.objects.count() for model in before}, before)

    def test_page_text_survives_the_editor_format(self):
        """Sections go into blocks and come back out as the website expects them."""
        source = next(c for c in json.loads(SEED_FILE.read_text())["courses"] if c["slug"] == FDE)["sections"]
        detail = self.course_data()["detail"]
        self.assertEqual(set(detail), set(source))
        self.assertEqual(len(detail["faqs"]), len(source["faqs"]))

    def test_closed_jobs_leave_the_website(self):
        job = JobOpening.objects.first()
        JobOpening.objects.filter(pk=job.pk).update(closes_on="2020-01-01")
        self.assertNotIn(job.slug, [j["slug"] for j in self.data("/careers/")["jobs"]])
        self.assertEqual(self.client.get(f"/careers/{job.slug}/").status_code, 404)
