from django.urls import path

from .views import CourseDetailView, CourseListView

urlpatterns = [
    path("", CourseListView.as_view(), name="courses"),
    path("<slug:slug>/", CourseDetailView.as_view(), name="course"),
]
