from django.conf import settings
from django.http import HttpResponseRedirect
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from core.utils.api_response import error_response, success_response
from sitecontent.models import SiteSetting

from .api import apply_destination, course_payload
from .models import ApplyClick, Course


def published_courses():
    return Course.objects.filter(live=True).select_related("category").prefetch_related("deliveries", "batches__course__deliveries")


class CourseListView(APIView):
    def get(self, request):
        site = SiteSetting.load()
        courses = [course_payload(c, main=c.main_batch(), site=site) for c in published_courses()]
        for course in courses:
            course.pop("detail")
        return success_response(data={"courses": courses})


class CourseDetailView(APIView):
    def get(self, request, slug):
        course = published_courses().filter(slug=slug).first()
        if not course:
            return error_response("Course not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"course": course_payload(course, main=course.main_batch())})


class ApplyThrottle(AnonRateThrottle):
    scope = "apply"


class ApplyRedirectView(APIView):
    """Counts the click, then sends the person to the right form."""

    throttle_classes = [ApplyThrottle]

    def get(self, request, slug):
        course = published_courses().filter(slug=slug).first()
        if not course:
            return HttpResponseRedirect(f"{settings.FRONTEND_URL}/courses")
        batch = course.main_batch()
        destination = apply_destination(course, batch, SiteSetting.load())
        params = request.query_params
        if "prefetch" in f"{request.headers.get('Purpose', '')} {request.headers.get('Sec-Purpose', '')}":
            return HttpResponseRedirect(destination)  # The browser looked ahead. Nobody clicked.
        ApplyClick.objects.create(
            course=course,
            batch=batch,
            course_slug=course.slug,
            batch_name=batch.name if batch else "",
            destination=destination[:600],
            source=str(params.get("source", ""))[:80],
            utm={k: v[:200] for k, v in params.items() if k.startswith("utm_") or k in {"source", "ref"}},
            referrer=str(request.headers.get("Referer", ""))[:500],
            user_agent=str(request.headers.get("User-Agent", ""))[:255],
        )
        return HttpResponseRedirect(destination)
