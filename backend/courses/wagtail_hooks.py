import django_filters
from django.contrib import messages
from django.urls import reverse
from wagtail import hooks
from wagtail.admin.filters import WagtailFilterSet
from wagtail.admin.ui.tables import Column
from wagtail.admin.viewsets.model import ModelViewSet
from wagtail.snippets.models import register_snippet
from wagtail.snippets.views.snippets import CreateView, SnippetViewSet

from core.admin_ui import DayColumn, StateColumn, publish_state

from .models import Course, CourseBatch, CourseCategory, Mode


def batch_state(batch):
    if not batch.live:
        return publish_state(batch)
    return batch.status.label, batch.status.tone


def next_batch(course):
    batch = course.main_batch()
    if not batch:
        return "No batch planned"
    return f"{batch.name}, {batch.start_date:%-d %b %Y}"


class CourseViewSet(SnippetViewSet):
    model = Course
    icon = "openquote"
    menu_label = "Courses"
    menu_name = "courses"
    menu_order = 100
    add_to_admin_menu = True
    copy_view_enabled = False
    list_per_page = 50
    search_fields = ["title", "short_title", "tagline"]
    list_filter = ["category", "live"]
    list_display = [
        "title",
        StateColumn("state", publish_state, label="Website"),
        Column("next_batch", label="Next batch", accessor=next_batch),
        Column("duration", label="Length", accessor="duration"),
    ]

    def get_queryset(self, request):
        return Course.objects.select_related("category").prefetch_related("deliveries", "batches__course__deliveries")


class BatchFilterSet(WagtailFilterSet):
    status = django_filters.ChoiceFilter(
        label="Status", method="by_status", empty_label="All",
        choices=[
            ("open", "Taking applications"), ("full", "Full"), ("opening_soon", "Opening soon"),
            ("closed", "Applications closed"), ("running", "In progress"), ("completed", "Completed"),
            ("cancelled", "Cancelled"), ("draft", "Draft"),
        ],
    )

    def by_status(self, queryset, name, value):
        # Status is worked out from dates and seats, so it can't be a database column.
        keep = [b.pk for b in queryset if (b.status.key if b.live else "draft") == value]
        return queryset.filter(pk__in=keep)

    class Meta:
        model = CourseBatch
        fields = ["course", "mode"]


class BatchCreateView(CreateView):
    """Add batch on a course page arrives here with the course chosen."""

    def get_initial(self):
        initial = super().get_initial()
        course = Course.objects.filter(pk=self.request.GET.get("course") or None).first() if self.request.GET.get("course", "").isdigit() else None
        if course:
            count = len({b.name for b in course.batches.all()})
            initial.update(course=course, name=f"Batch {count + 1}")
        if self.request.GET.get("mode") in Mode.values:
            initial["mode"] = self.request.GET["mode"]
        return initial


class BatchViewSet(SnippetViewSet):
    model = CourseBatch
    icon = "calendar-alt"
    menu_label = "Batches"
    menu_name = "batches"
    menu_order = 110
    add_to_admin_menu = True
    add_view_class = BatchCreateView
    list_per_page = 50
    filterset_class = BatchFilterSet
    search_fields = ["name", "course__title", "course__short_title"]
    list_display = [
        "__str__",
        StateColumn("status", batch_state, label="Status"),
        DayColumn("start_date", label="Starts", sort_key="start_date"),
        DayColumn("closing_date", label="Last day to apply"),
        Column("seats", label="Seats taken", accessor=lambda b: f"{b.seats_confirmed} of {b.seats_total}"),
    ]

    def get_queryset(self, request):
        return CourseBatch.objects.select_related("course").prefetch_related("course__deliveries")


class CategoryViewSet(ModelViewSet):
    model = CourseCategory
    icon = "tag"
    menu_label = "Course categories"
    add_to_settings_menu = True
    form_fields = ["name"]
    list_display = ["name"]
    copy_view_enabled = False
    inspect_view_enabled = False


register_snippet(CourseViewSet)
register_snippet(BatchViewSet)


@hooks.register("register_admin_viewset")
def register_category_viewset():
    return CategoryViewSet("course_categories")


@hooks.register("after_create_snippet")
def suggest_first_batch(request, instance):
    if isinstance(instance, Course) and instance.live and not instance.batches.exists():
        messages.info(request, "People can apply once this course has a batch. Add one under Batches.")


def add_batch_url(course):
    return f"{reverse(CourseBatch.snippet_viewset.get_url_name('add'))}?course={course.pk}"
