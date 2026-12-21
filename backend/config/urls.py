from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),
    path("", include("core.urls")),
    path("auth/", include("authentication.urls")),
    path("site/", include("sitecontent.urls")),
    path("courses/", include("courses.urls")),
    path("go/apply/", include("courses.apply_urls")),
    path("careers/", include("careers.urls")),
]
