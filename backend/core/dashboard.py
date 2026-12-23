"""The Overview screen: batches against the calendar, what needs attention, recent interest."""

from datetime import timedelta

from django.db.models import Count
from django.urls import reverse
from django.utils import timezone
from wagtail.admin.ui.components import Component


def edit_url(instance):
    return reverse(instance.snippet_viewset.get_url_name("edit"), args=[instance.pk])


def can_edit(user, model):
    return model.snippet_viewset.permission_policy.user_has_permission(user, "change")


def next_month(day):
    return (day.replace(day=1) + timedelta(days=32)).replace(day=1)


class Panel(Component):
    order = 0

    def __init__(self, request):
        self.request = request


class CalendarPanel(Panel):
    """Every batch that hasn't finished, as a bar across the months."""

    template_name = "summate/calendar.html"
    order = 10

    def get_context_data(self, parent_context=None):
        from courses.models import CourseBatch

        today = timezone.localdate()
        batches = CourseBatch.objects.filter(live=True, cancelled=False).select_related("course").prefetch_related("course__deliveries")
        rows = []
        for batch in batches:
            end = batch.ending_date or batch.start_date + timedelta(days=28)
            if end >= today:
                rows.append((batch, end))
        viewset = CourseBatch.snippet_viewset
        context = {
            "today": today,
            "add_url": reverse(viewset.get_url_name("add")) if viewset.permission_policy.user_has_permission(self.request.user, "add") else None,
            "can_edit": can_edit(self.request.user, CourseBatch),
        }
        if not rows:
            return context

        first = min([today, *(b.start_date for b, _ in rows)]).replace(day=1)
        last = next_month(max([today, *(end for _, end in rows)]))
        days = (last - first).days

        def at(day):
            return round((day - first).days / days * 100, 2)

        months, month = [], first
        while month < last:
            months.append({"date": month, "at": at(month), "year": month == first or month.month == 1})
            month = next_month(month)
        # Few enough months fit on a phone; otherwise show every second one there.
        for i, item in enumerate(months):
            item["minor"] = len(months) > 5 and i % 2 == 1
        groups = {}
        for batch, end in rows:
            groups.setdefault(batch.course, []).append({
                "batch": batch, "end": end, "status": batch.status, "url": edit_url(batch),
                "left": at(batch.start_date), "width": round(at(end + timedelta(days=1)) - at(batch.start_date), 2),
            })
        today_at = at(today)
        return {
            **context, "months": months, "groups": list(groups.items()), "today_at": today_at, "today_right": today_at > 85,
            "legend": list({r["status"].key: r["status"] for rs in groups.values() for r in rs}.values()),
        }


def attention_items(user, today=None):
    """Things only a person can fix, most urgent first."""
    from careers.models import JobOpening
    from courses.models import Course, CourseBatch
    from sitecontent.models import SiteSetting

    today = today or timezone.localdate()
    week = today + timedelta(days=7)
    items = []

    def add(title, detail, url):
        items.append({"title": title, "detail": detail, "url": url})

    if can_edit(user, CourseBatch):
        site = SiteSetting.load()
        for course in Course.objects.filter(live=True).prefetch_related("deliveries", "batches__course__deliveries"):
            main = course.main_batch(today)
            batches = CourseBatch.snippet_viewset
            if not main:
                if course.content:
                    add(f"{course} has no upcoming batch", "Its page asks people to message you instead of applying.",
                        f"{reverse(batches.get_url_name('add'))}?course={course.pk}")
                continue
            key = main.status.key
            if key == "open" and not (course.apply_url or site.apply_url):
                add(f"{course} has no application form", "Apply opens WhatsApp until you add a form.", edit_url(course))
            for batch in course.live_batches():
                state = batch.status.key
                if state == "open" and batch.closing_date <= week:
                    days = (batch.closing_date - today).days
                    when = "today" if days == 0 else "tomorrow" if days == 1 else f"in {days} days"
                    add(f"Applications for {batch} close {when}", f"{batch.seats_confirmed} of {batch.seats_total} seats taken.", edit_url(batch))
                elif state == "closed" and batch.applications_paused:
                    add(f"Applications for {batch} are paused", "Turn them back on, or leave it if that's intended.", edit_url(batch))
                elif state == "full" and not (course.waitlist_url or site.waitlist_url):
                    add(f"{batch} is full", "There is no waitlist form, so the button opens WhatsApp.", edit_url(batch))
    if can_edit(user, JobOpening):
        for job in JobOpening.objects.filter(live=True, closes_on__lte=week):
            if job.closes_on < today:
                add(f"{job} closed on {job.closes_on:%-d %b}", "It is off the website. Unpublish it, or extend the last day.", edit_url(job))
            else:
                add(f"{job} closes on {job.closes_on:%-d %b}", "Extend the last day if you are still hiring.", edit_url(job))
    return items


class AttentionPanel(Panel):
    template_name = "summate/attention.html"
    order = 20

    def get_context_data(self, parent_context=None):
        return {"items": attention_items(self.request.user)}


class ClicksPanel(Panel):
    """How many people pressed Apply. The form itself is outside this system."""

    template_name = "summate/clicks.html"
    order = 30

    def get_context_data(self, parent_context=None):
        from courses.models import ApplyClick

        since = timezone.now() - timedelta(days=30)
        rows = list(
            ApplyClick.objects.filter(created_at__gte=since).values("course__title", "course_slug")
            .annotate(total=Count("id")).order_by("-total")[:6]
        )
        most = max((r["total"] for r in rows), default=1)
        return {
            "rows": [
                {"name": r["course__title"] or r["course_slug"], "total": r["total"], "width": round(r["total"] / most * 100)} for r in rows
            ],
            "total": sum(r["total"] for r in rows),
        }


