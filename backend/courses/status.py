"""
Batch status is calculated here and nowhere else.

Staff enter facts (dates, seats, paused, cancelled). The admin, the API and the
website all show the answer this gives, so they can't disagree.
"""

from dataclasses import dataclass
from datetime import timedelta

from django.utils import timezone


@dataclass(frozen=True)
class Status:
    key: str
    label: str
    tone: str  # live, attention or off. Matches the design system.


CANCELLED = Status("cancelled", "Cancelled", "off")
COMPLETED = Status("completed", "Completed", "off")
RUNNING = Status("running", "In progress", "off")
OPENING_SOON = Status("opening_soon", "Opening soon", "attention")
CLOSED = Status("closed", "Applications closed", "off")
FULL = Status("full", "Full", "attention")
OPEN = Status("open", "Taking applications", "live")

#: A batch people may still join, now or later.
UPCOMING = {"open", "full", "opening_soon", "closed"}


def closing_date(batch):
    """Last day to apply. Applications can't stay open once classes have begun."""
    return batch.applications_close_on or batch.start_date - timedelta(days=1)


def ending_date(batch):
    """The date staff entered, or worked out from the course length."""
    if batch.end_date:
        return batch.end_date
    weeks = batch.course.weeks_for(batch.mode)
    return batch.start_date + timedelta(weeks=weeks) - timedelta(days=1) if weeks else None


def batch_status(batch, today=None):
    """The first rule that matches wins. All dates are India time."""
    today = today or timezone.localdate()
    if batch.cancelled:
        return CANCELLED
    end = ending_date(batch)
    if end and today > end:
        return COMPLETED
    if today >= batch.start_date:
        return RUNNING
    if batch.applications_open_on and today < batch.applications_open_on:
        return OPENING_SOON
    if batch.applications_paused or today > closing_date(batch):
        return CLOSED
    if batch.seats_confirmed >= batch.seats_total:
        return FULL
    return OPEN


def main_batch(batches, today=None):
    """
    The batch a course page talks about: the earliest open one, or else the
    earliest that hasn't started. A closed batch never hides an open one.
    """
    ranked = []
    for batch in batches:
        key = batch_status(batch, today).key
        if key in UPCOMING:
            order = {"open": 0, "opening_soon": 1, "full": 2, "closed": 3}[key]
            ranked.append((order, batch.start_date, batch.mode != "offline", batch.pk or 0, batch))
    return min(ranked, key=lambda r: r[:4])[4] if ranked else None
