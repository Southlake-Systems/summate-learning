from courses.models import ApplyClick, Course, CourseBatch
from sitecontent.models import AnnouncementBanner, SiteSetting

from .base import FDE, ContentTestCase


class ApiTests(ContentTestCase):
    def apply(self, **headers):
        return self.client.get(f"/go/apply/{FDE}/?utm_source=insta&other=1", headers=headers)

    def test_seats_and_dates_are_per_batch(self):
        CourseBatch.objects.filter(pk=self.offline.pk).update(seats_total=24, applications_close_on="2090-01-02")
        cards = {d["mode"]: d["batch"] for d in self.course_data()["deliveries"]}
        self.assertEqual((cards["offline"]["seats"], cards["offline"]["lastDayLabel"]), (24, "2 January 2090"))
        self.assertEqual((cards["online"]["seats"], cards["online"]["lastDayLabel"]), (30, "9 January 2090"))

    def test_seats_taken_and_team_notes_stay_private(self):
        CourseBatch.objects.update(seats_total=4000, seats_confirmed=1301, internal_note="ring the bank")
        for path in ("/courses/", f"/courses/{FDE}/", "/site/"):
            body = self.client.get(path).content.decode()
            self.assertNotIn("ring the bank", body)
            self.assertNotRegex(body, r":\s*(1301|2699)\b")  # Taken and left; too big to be a database ID.

    def test_live_details_reach_the_page(self):
        body = self.client.get(f"/courses/{FDE}/").content.decode()
        self.assertIn("10 January 2090", body)
        self.assertNotRegex(body, r"\{[a-z_]+\}")

    def test_no_batches(self):
        CourseBatch.objects.update(live=False)
        course = self.course_data()
        self.assertIsNone(course["batch"])
        self.assertEqual(course["apply"]["label"], "Ask about the next batch")
        self.assertEqual(self.data("/site/")["live"]["batch"], "our next batch")

    def test_drafts_stay_private(self):
        Course.objects.filter(pk=self.fde.pk).update(live=False)
        self.assertEqual(self.client.get(f"/courses/{FDE}/").status_code, 404)
        self.assertNotIn(FDE, [c["slug"] for c in self.data("/courses/")["courses"]])
        self.assertEqual(self.client.get(f"/go/apply/{FDE}/").url, "https://site.test/courses")
        self.data("/site/")

    def test_apply_goes_to_the_right_form_and_is_counted(self):
        site = SiteSetting.load()
        response = self.apply()
        self.assertEqual((response.status_code, response.url), (302, site.apply_url))
        click = ApplyClick.objects.get()
        self.assertEqual((click.course, click.utm), (self.fde, {"utm_source": "insta"}))

        Course.objects.filter(pk=self.fde.pk).update(apply_url="https://forms.test/fde")
        self.assertEqual(self.apply().url, "https://forms.test/fde")

    def test_full_and_closed_batches(self):
        CourseBatch.objects.update(seats_confirmed=30)
        self.assertEqual(self.course_data()["apply"], {"label": "Join the waitlist", "href": f"/go/apply/{FDE}", "open": False})
        self.assertIn("wa.me", self.apply().url)
        SiteSetting.objects.update(waitlist_url="https://forms.test/wait")
        self.assertEqual(self.apply().url, "https://forms.test/wait")
        CourseBatch.objects.update(applications_paused=True)
        self.assertIn("wa.me", self.apply().url)

    def test_a_prefetch_is_not_a_click(self):
        self.apply(purpose="prefetch")
        self.apply(sec_purpose="prefetch;prerender")
        self.assertEqual(ApplyClick.objects.count(), 0)


class BannerTests(ContentTestCase):
    def banner(self, name, **values):
        return AnnouncementBanner.objects.create(**{
            "name": name, "message": name, "button_label": "Go", "button_action": "page", "page": "/courses", "live": True, **values,
        })

    def shown(self):
        banner = self.data("/site/")["banners"]["announcement"]
        return banner and banner["message"]

    def test_starting_banners_are_drafts(self):
        self.assertEqual(self.data("/site/")["banners"], {"announcement": None, "promo": None})

    def test_priority_then_fallback(self):
        self.banner("fallback", is_fallback=True, priority=99)
        self.assertEqual(self.shown(), "fallback")
        self.banner("normal")
        self.assertEqual(self.shown(), "normal")
        self.banner("urgent", priority=20)
        self.assertEqual(self.shown(), "urgent")

    def test_apply_banner_comes_down_when_applications_close(self):
        self.banner("{batch} starts {start_date}", button_action="apply", course=self.fde)
        self.assertEqual(self.shown(), "Batch 1 starts 10 January 2090")
        CourseBatch.objects.update(applications_paused=True)
        self.assertIsNone(self.shown())
