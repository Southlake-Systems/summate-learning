from datetime import date, datetime, timedelta, timezone
from unittest import mock

from courses.models import CourseBatch
from courses.status import batch_status, main_batch

from .base import ContentTestCase

START = date(2090, 1, 10)


class StatusTests(ContentTestCase):
    def batch(self, **values):
        return CourseBatch(course=self.fde, mode="offline", name="X", **{"start_date": START, "seats_total": 30, **values})

    def test_rules(self):
        before = START - timedelta(days=30)
        cases = [
            ({}, before, "open"),
            ({}, START - timedelta(days=1), "open"),  # the default last day still counts
            ({}, START, "running"),
            ({"applications_close_on": before}, before, "open"),
            ({"applications_close_on": before}, before + timedelta(days=1), "closed"),
            ({"applications_open_on": before}, before - timedelta(days=1), "opening_soon"),
            ({"applications_open_on": before}, before, "open"),
            ({"applications_paused": True}, before, "closed"),
            ({"seats_confirmed": 29}, before, "open"),
            ({"seats_confirmed": 30}, before, "full"),
            ({"seats_confirmed": 30, "applications_paused": True}, before, "closed"),
            ({"cancelled": True}, before, "cancelled"),
            # 24 weeks, so the last day is 26 June.
            ({}, date(2090, 6, 26), "running"),
            ({}, date(2090, 6, 27), "completed"),
            ({"end_date": date(2090, 7, 5)}, date(2090, 7, 5), "running"),
        ]
        for values, today, expected in cases:
            with self.subTest(values=values, today=today):
                self.assertEqual(batch_status(self.batch(**values), today).key, expected)

    def test_days_change_at_midnight_in_india(self):
        batch = self.batch()
        # 18:29 UTC on the 9th is 23:59 in Kochi. A minute later it's the 10th.
        for utc, expected in ((datetime(2090, 1, 9, 18, 29, tzinfo=timezone.utc), "open"), (datetime(2090, 1, 9, 18, 30, tzinfo=timezone.utc), "running")):
            with mock.patch("django.utils.timezone.now", return_value=utc):
                self.assertEqual(batch.status.key, expected)

    def test_a_closed_batch_never_hides_an_open_one(self):
        today = date(2089, 12, 1)
        closed, later = self.batch(applications_paused=True), self.batch(start_date=date(2090, 5, 1))
        full = self.batch(seats_confirmed=30)
        self.assertIs(main_batch([closed, full, later], today), later)
        self.assertIs(main_batch([closed, full], today), full)
        self.assertIsNone(main_batch([self.batch(cancelled=True)], today))
