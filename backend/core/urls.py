from django.urls import path

from .views import HealthView, PreviewView

urlpatterns = [
    path("health/", HealthView.as_view(), name="health"),
    path("preview/<str:token>/", PreviewView.as_view(), name="preview"),
]
