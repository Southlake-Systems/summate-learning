"""Tests run on the real starting content, so they cover what staff will edit."""

from datetime import date
from io import StringIO

from django.conf import settings
from django.core.management import call_command
from django.test import TestCase, override_settings

from courses.models import Course, CourseBatch

FDE = "ai-augmented-forward-deployed-engineer"


PLAIN_STATIC = {**settings.STORAGES, "staticfiles": {"BACKEND": "django.contrib.staticfiles.storage.StaticFilesStorage"}}


@override_settings(REVALIDATE_URL="", FRONTEND_URL="https://site.test", STORAGES=PLAIN_STATIC)
class ContentTestCase(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_content", verbosity=0, stdout=StringIO())
        call_command("setup_cms", verbosity=0, stdout=StringIO())
        cls.fde = Course.objects.get(slug=FDE)
        # Far enough ahead that these tests don't expire.
        CourseBatch.objects.update(start_date=date(2090, 1, 10))
        cls.offline = cls.fde.batches.get(mode="offline")
        cls.online = cls.fde.batches.get(mode="online")

    def data(self, path):
        response = self.client.get(path)
        self.assertEqual(response.status_code, 200, path)
        return response.json()["data"]

    def course_data(self):
        return self.data(f"/courses/{FDE}/")["course"]
