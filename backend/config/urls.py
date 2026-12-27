from django.conf import settings
from django.urls import include, path
from django.views.generic import RedirectView
from django.views.static import serve
from wagtail.admin import urls as wagtailadmin_urls


def media(request, path):
    return serve(request, path, document_root=settings.MEDIA_ROOT)


urlpatterns = [
    path("", RedirectView.as_view(pattern_name="wagtailadmin_home")),
    path("cms/", include(wagtailadmin_urls)),
    path("", include("core.urls")),
    path("site/", include("sitecontent.urls")),
    path("courses/", include("courses.urls")),
    path("go/apply/", include("courses.apply_urls")),
    path("careers/", include("careers.urls")),
    path("blog/", include("blog.urls")),
    path("media/<path:path>", media),
]
