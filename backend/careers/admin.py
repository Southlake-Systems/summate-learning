from django.contrib import admin

from .models import JobOpening


@admin.register(JobOpening)
class JobOpeningAdmin(admin.ModelAdmin):
    list_display = ("title", "area", "status", "posted_on", "expires_at", "remote")
    list_filter = ("status", "area", "remote")
    prepopulated_fields = {"slug": ("title",)}
    search_fields = ("title", "summary")
