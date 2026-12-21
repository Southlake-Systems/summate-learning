from django.urls import path

from .views import (
    ManageBannerDetailView,
    ManageBannerListView,
    ManageSiteView,
    PublicSiteView,
)

urlpatterns = [
    path("", PublicSiteView.as_view(), name="public-site"),
    path("manage/site/", ManageSiteView.as_view(), name="manage-site"),
    path("manage/banners/", ManageBannerListView.as_view(), name="manage-banners"),
    path("manage/banners/<int:pk>/", ManageBannerDetailView.as_view(), name="manage-banner-detail"),
]
