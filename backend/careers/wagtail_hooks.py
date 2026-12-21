from django.utils import timezone
from wagtail import hooks
from wagtail.admin.ui.tables import Column
from wagtail.admin.viewsets.model import ModelViewSet
from wagtail.snippets.models import register_snippet
from wagtail.snippets.views.snippets import SnippetViewSet

from core.admin_ui import DayColumn, StateColumn, publish_state

from .models import Department, JobOpening, Office


def job_state(job):
    if job.live and job.closes_on < timezone.localdate():
        return "Closed", "off"
    return publish_state(job)


class JobViewSet(SnippetViewSet):
    model = JobOpening
    icon = "group"
    menu_label = "Jobs"
    menu_name = "jobs"
    menu_order = 120
    add_to_admin_menu = True
    list_per_page = 50
    search_fields = ["title", "summary"]
    list_filter = ["department", "live"]
    list_display = [
        "title",
        StateColumn("state", job_state, label="Website"),
        "department",
        Column("location", label="Location", accessor="location"),
        DayColumn("closes_on", label="Last day to apply", sort_key="closes_on"),
    ]

    def get_queryset(self, request):
        return JobOpening.objects.select_related("department", "office")


register_snippet(JobViewSet)


class DepartmentViewSet(ModelViewSet):
    model = Department
    icon = "tag"
    menu_label = "Departments"
    add_to_settings_menu = True
    form_fields = ["name"]
    list_display = ["name"]
    copy_view_enabled = False


class OfficeViewSet(ModelViewSet):
    model = Office
    icon = "site"
    menu_label = "Offices"
    add_to_settings_menu = True
    form_fields = ["name", "city", "state"]
    list_display = ["name", "city", "state"]
    copy_view_enabled = False


@hooks.register("register_admin_viewset")
def register_lookups():
    return [DepartmentViewSet("departments"), OfficeViewSet("offices")]
