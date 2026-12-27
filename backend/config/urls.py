from django.conf import settings
from django.conf.urls.static import static
from django.urls import include, path
from django.views.generic import RedirectView
from wagtail.admin import urls as wagtailadmin_urls

urlpatterns = [
    path("", RedirectView.as_view(pattern_name="wagtailadmin_home")),
    path("cms/", include(wagtailadmin_urls)),
    path("", include("core.urls")),
    path("site/", include("sitecontent.urls")),
    path("courses/", include("courses.urls")),
    path("go/apply/", include("courses.apply_urls")),
    path("careers/", include("careers.urls")),
    path("blog/", include("blog.urls")),
]
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
