from django.urls import path

from .views import HealthView
from .views_activity import ActivityLogView

urlpatterns = [
    path("", HealthView.as_view(), name="health"),
    path("manage/activity/", ActivityLogView.as_view(), name="manage-activity"),
]
