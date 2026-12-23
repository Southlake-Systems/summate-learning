from django.urls import path

from .views import ApplyRedirectView

urlpatterns = [
    path("<slug:slug>/", ApplyRedirectView.as_view(), name="apply-redirect"),
]
