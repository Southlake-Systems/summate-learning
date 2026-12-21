from django.urls import path

from .views import ManageJobDetailView, ManageJobListView, PublicJobDetailView, PublicJobListView

urlpatterns = [
    path("", PublicJobListView.as_view(), name="public-jobs"),
    path("manage/jobs/", ManageJobListView.as_view(), name="manage-jobs"),
    path("manage/jobs/<int:pk>/", ManageJobDetailView.as_view(), name="manage-job-detail"),
    path("<slug:slug>/", PublicJobDetailView.as_view(), name="public-job-detail"),
]
