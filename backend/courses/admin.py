from django.contrib import admin

from .models import ApplyClick, Course, CourseBatch


class CourseBatchInline(admin.TabularInline):
    model = CourseBatch
    extra = 0


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "status", "flagship", "sort_order")
    list_filter = ("status", "flagship")
    prepopulated_fields = {"slug": ("title",)}
    search_fields = ("title", "slug")
    inlines = [CourseBatchInline]


@admin.register(CourseBatch)
class CourseBatchAdmin(admin.ModelAdmin):
    list_display = ("course", "name", "start_date", "status", "seats_total", "is_current")
    list_filter = ("status", "is_current", "course")


@admin.register(ApplyClick)
class ApplyClickAdmin(admin.ModelAdmin):
    list_display = ("course_slug", "batch_name", "destination", "source", "created_at")
    list_filter = ("course_slug",)
    readonly_fields = [f.name for f in ApplyClick._meta.fields]
