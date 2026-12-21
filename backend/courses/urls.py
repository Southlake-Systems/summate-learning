from django.urls import path

from .views import (
    ManageBatchDetailView,
    ManageBatchDuplicateView,
    ManageBatchListView,
    ManageClickListView,
    ManageCourseDetailView,
    ManageCourseListView,
    PublicCourseDetailView,
    PublicCourseListView,
)

urlpatterns = [
    path("", PublicCourseListView.as_view(), name="public-courses"),
    path("<slug:slug>/", PublicCourseDetailView.as_view(), name="public-course-detail"),
    path("manage/courses/", ManageCourseListView.as_view(), name="manage-courses"),
    path("manage/courses/<int:pk>/", ManageCourseDetailView.as_view(), name="manage-course-detail"),
    path("manage/batches/", ManageBatchListView.as_view(), name="manage-batches"),
    path("manage/batches/<int:pk>/", ManageBatchDetailView.as_view(), name="manage-batch-detail"),
    path("manage/batches/<int:pk>/duplicate/", ManageBatchDuplicateView.as_view(), name="manage-batch-duplicate"),
    path("manage/clicks/", ManageClickListView.as_view(), name="manage-clicks"),
]
