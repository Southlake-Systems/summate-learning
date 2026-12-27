from datetime import date, timedelta
from unittest import mock

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.test import override_settings
from django.utils import timezone
from wagtail.test.utils.form_data import nested_form_data

from blog.models import BlogPost
from careers.models import JobOpening
from core.dashboard import attention_items
from core.models import PreviewPayload
from courses.models import Course, CourseBatch
from sitecontent.models import AnnouncementBanner, PromoBanner, SiteSetting

from .base import FDE, ContentTestCase


def url(model, action, *args):
    from django.urls import reverse

    return reverse(model.snippet_viewset.get_url_name(action), args=args)


class AdminTests(ContentTestCase):
    def sign_in(self, role=None):
        user = get_user_model().objects.create_user(username=role or "owner", password="x", is_superuser=not role, is_staff=not role)
        if role:
            user.groups.add(Group.objects.get(name=role))
        self.client.force_login(user)
        return user

    def batch_form(self, **values):
        return {"course": self.fde.pk, "mode": "offline", "name": "Batch 2", "start_date": "03 May 2090", "seats_total": 24, "seats_confirmed": 0, **values}

    def test_every_screen_opens(self):
        self.sign_in()
        models = (Course, CourseBatch, JobOpening, BlogPost, AnnouncementBanner, PromoBanner)
        paths = ["/cms/", "/cms/settings/sitecontent/sitesetting/%d/" % SiteSetting.load().pk, "/cms/reports/site-history/"]
        for model in models:
            paths += [url(model, "list"), url(model, "add"), url(model, "edit", model.objects.first().pk)]
        for path in paths:
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 200)

    def test_sign_in_is_needed(self):
        self.assertIn("/cms/login/", self.client.get(url(Course, "list")).url)

    def test_publishing_a_batch_changes_the_website(self):
        self.sign_in("Admissions")
        with override_settings(REVALIDATE_URL="https://site.test/r"), mock.patch("core.services.revalidate._post") as post:
            with self.captureOnCommitCallbacks(execute=True):
                response = self.client.post(url(CourseBatch, "add"), self.batch_form(**{"action-publish": "1"}))
        self.assertEqual(response.status_code, 302)
        post.assert_called()
        batch = CourseBatch.objects.get(name="Batch 2")
        self.assertEqual((batch.live, batch.start_date, batch.seats_total), (True, date(2090, 5, 3), 24))

    def test_a_draft_batch_stays_off_the_website(self):
        self.sign_in("Admissions")
        CourseBatch.objects.filter(course=self.fde).update(live=False)
        self.client.post(url(CourseBatch, "add"), self.batch_form())
        self.assertFalse(CourseBatch.objects.get(name="Batch 2").live)
        self.assertIsNone(self.course_data()["batch"])

    def test_mistakes_come_back_with_a_message(self):
        self.sign_in("Admissions")
        response = self.client.post(url(CourseBatch, "add"), self.batch_form(applications_close_on="04 May 2090", **{"action-publish": "1"}))
        self.assertContains(response, "Applications must close before classes start.")
        response = self.client.post(url(CourseBatch, "add"), self.batch_form(name="Batch 1", **{"action-publish": "1"}))
        self.assertContains(response, "This course already has a batch with this name and mode.")

    def course_form(self, *modes, **values):
        rows = [{"mode": mode, "weeks": 6, "pace": "", "points": "Evenings", "ORDER": i, "id": "", "DELETE": ""} for i, mode in enumerate(modes, 1)]
        return nested_form_data({
            "title": "Data Analyst", "short_title": "Data", "slug": "", "category": self.fde.category_id, "tagline": "Learn SQL.", "skills": "SQL\nPython\nBI",
            "theme": "teal", "sort_order": 9, "home_text": "", "lede": "", "alternative": "", "batches_intro": "", "batches_note": "",
            "apply_url": "", "waitlist_url": "", "fee_note": "", "seo_title": "", "seo_description": "", "content-count": "0",
            "deliveries": {"TOTAL_FORMS": len(rows), "INITIAL_FORMS": 0, "MIN_NUM_FORMS": 1, "MAX_NUM_FORMS": 2, **{str(i): row for i, row in enumerate(rows)}},
            **values,
        })

    def test_adding_a_course(self):
        self.sign_in("Marketing")
        response = self.client.post(url(Course, "add"), {**self.course_form("online"), "action-publish": "1"})
        self.assertEqual(response.status_code, 302)
        course = self.data("/courses/data-analyst/")["course"]
        self.assertEqual((course["duration"], course["format"], course["hasPage"], course["status"]), ("6 weeks", "Live online", False, "soon"))

    def test_the_same_mode_twice_is_refused(self):
        self.sign_in("Marketing")
        response = self.client.post(url(Course, "add"), {**self.course_form("online", "online"), "action-publish": "1"})
        self.assertContains(response, "Please correct the duplicate data")
        self.assertFalse(Course.objects.filter(slug="data-analyst").exists())

    def test_a_banner_keeps_only_what_its_button_uses(self):
        self.sign_in("Marketing")
        self.assertContains(self.client.get(url(PromoBanner, "add")), "Apply for {batch}")
        self.client.post(url(PromoBanner, "add"), {
            "name": "Open day", "title": "Come and see us", "button_label": "See courses", "button_action": "page",
            "page": "/courses", "course": self.fde.pk, "link": "https://left.test", "priority": 10, "action-publish": "1",
        })
        banner = PromoBanner.objects.get(name="Open day")
        self.assertEqual((banner.live, banner.page, banner.course, banner.link), (True, "/courses", None, ""))

    def test_roles_only_reach_their_own_work(self):
        reach = {
            "Marketing": {Course: True, AnnouncementBanner: True, BlogPost: True, JobOpening: False, CourseBatch: False},
            "Admissions": {CourseBatch: True, Course: False, JobOpening: False, AnnouncementBanner: False},
            "Hiring": {JobOpening: True, BlogPost: False, Course: False, CourseBatch: False, AnnouncementBanner: False},
        }
        for role, models in reach.items():
            self.sign_in(role)
            for model, allowed in models.items():
                with self.subTest(role=role, model=model.__name__):
                    self.assertEqual(self.client.get(url(model, "add")).status_code == 200, allowed)
            settings = self.client.get(f"/cms/settings/sitecontent/sitesetting/{SiteSetting.load().pk}/")
            self.assertEqual(settings.status_code == 200, role == "Marketing")

    def test_preview_sends_the_draft_to_the_website(self):
        self.sign_in("Marketing")
        self.fde.title = "Unpublished title"
        self.fde.save_revision()
        response = self.client.get(url(Course, "preview_on_edit", self.fde.pk) + "?mode=")
        self.assertEqual(response.status_code, 200)
        self.client.get(url(Course, "revisions_view", self.fde.pk, self.fde.latest_revision.pk))
        preview = PreviewPayload.objects.latest("created_at")
        data = self.data(f"/preview/{preview.token}/")
        self.assertEqual((data["kind"], data["payload"]["title"]), ("course", "Unpublished title"))
        self.assertNotEqual(self.course_data()["title"], "Unpublished title")
        self.assertEqual(self.client.get("/preview/wrong/").status_code, 404)


class AttentionTests(ContentTestCase):
    def titles(self):
        user = get_user_model()(is_superuser=True, is_active=True)
        return " | ".join(item["title"] for item in attention_items(user))

    def test_quiet_when_nothing_needs_doing(self):
        JobOpening.objects.update(closes_on=date(2090, 1, 1))
        self.assertEqual(self.titles(), "")

    def test_what_it_raises(self):
        today = timezone.localdate()
        CourseBatch.objects.filter(pk=self.offline.pk).update(start_date=today + timedelta(days=2))
        CourseBatch.objects.filter(pk=self.online.pk).update(applications_paused=True)
        CourseBatch.objects.exclude(course=self.fde).update(live=False)
        JobOpening.objects.update(closes_on=today - timedelta(days=1))
        titles = self.titles()
        for text in ("offline close tomorrow", "online are paused", "has no upcoming batch", "DevOps Trainer closed on"):
            self.assertIn(text, titles)
