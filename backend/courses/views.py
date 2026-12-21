from django.conf import settings
from django.http import HttpResponseRedirect
from django.utils import timezone
from rest_framework import status
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from core.permissions import IsStaffUser
from core.services.activity import log_activity
from core.services.revalidate import schedule_revalidate
from core.utils.api_response import error_response, success_response
from .models import ApplyClick, Course, CourseBatch
from .serializers import (
    ApplyClickSerializer,
    BatchManageSerializer,
    BatchPublicSerializer,
    CourseManageSerializer,
    CoursePublicSerializer,
)


def _current_batch(course):
    batches = list(course.batches.all())
    current = [b for b in batches if b.is_current]
    open_batches = [b for b in batches if b.status == "open"]
    return (current[0] if current else None) or (open_batches[0] if open_batches else None) or (batches[0] if batches else None)


def _public_course(course):
    data = CoursePublicSerializer(course).data
    batches = sorted(course.batches.all(), key=lambda b: (not b.is_current, b.sort_order, b.start_date))
    data["batches"] = BatchPublicSerializer(batches, many=True).data
    current = _current_batch(course)
    data["currentBatch"] = BatchPublicSerializer(current).data if current else None
    return data


class PublicCourseListView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        courses = Course.objects.exclude(status="closed")
        data = [_public_course(course) for course in courses]
        return success_response(data={"courses": data})


class PublicCourseDetailView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request, slug):
        course = Course.objects.filter(slug=slug).exclude(status="closed").first()
        if not course:
            return error_response("Course not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"course": _public_course(course)})


class ApplyThrottle(AnonRateThrottle):
    scope = "apply"


class ApplyRedirectView(APIView):
    authentication_classes = []
    permission_classes = []
    throttle_classes = [ApplyThrottle]

    def get(self, request, slug):
        course = Course.objects.filter(slug=slug).exclude(status="closed").first()
        if not course:
            return HttpResponseRedirect(f"{settings.FRONTEND_URL}/courses")
        batch = _current_batch(course)
        destination = ""
        if batch and batch.status == "open" and batch.apply_url:
            destination = batch.apply_url
        elif batch and batch.waitlist_url:
            destination = batch.waitlist_url
        elif batch and batch.status == "open" and batch.apply_url == "":
            destination = f"{settings.FRONTEND_URL}/courses/{course.slug}"
        else:
            destination = f"{settings.FRONTEND_URL}/courses/{course.slug}"

        utm = {
            key: value
            for key, value in request.query_params.items()
            if key.startswith("utm_") or key in {"source", "ref"}
        }
        ApplyClick.objects.create(
            course=course,
            batch=batch,
            course_slug=course.slug,
            batch_name=batch.name if batch else "",
            destination=destination,
            source=str(request.query_params.get("source", ""))[:80],
            utm=utm,
            referrer=str(request.headers.get("Referer", ""))[:500],
            user_agent=str(request.headers.get("User-Agent", ""))[:255],
        )
        return HttpResponseRedirect(destination)


class ManageCourseListView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        courses = Course.objects.all()
        return success_response(data={"courses": CourseManageSerializer(courses, many=True).data})

    def post(self, request):
        serializer = CourseManageSerializer(data=request.data)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        course = serializer.save()
        log_activity(request, "created", "course", course.pk, f"Created course {course.title}")
        schedule_revalidate(tags=["courses", f"course:{course.slug}"], paths=["/", "/courses", f"/courses/{course.slug}"])
        return success_response(data={"course": serializer.data}, code=status.HTTP_201_CREATED)


class ManageCourseDetailView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request, pk):
        course = Course.objects.filter(pk=pk).first()
        if not course:
            return error_response("Course not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"course": CourseManageSerializer(course).data})

    def patch(self, request, pk):
        course = Course.objects.filter(pk=pk).first()
        if not course:
            return error_response("Course not found.", code=status.HTTP_404_NOT_FOUND)
        old_slug = course.slug
        serializer = CourseManageSerializer(course, data=request.data, partial=True)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        course = serializer.save()
        log_activity(request, "updated", "course", course.pk, f"Updated course {course.title}")
        schedule_revalidate(
            tags=["courses", f"course:{old_slug}", f"course:{course.slug}"],
            paths=["/", "/courses", f"/courses/{old_slug}", f"/courses/{course.slug}"],
        )
        return success_response(data={"course": serializer.data})

    def delete(self, request, pk):
        course = Course.objects.filter(pk=pk).first()
        if not course:
            return error_response("Course not found.", code=status.HTTP_404_NOT_FOUND)
        slug = course.slug
        title = course.title
        course.delete()
        log_activity(request, "deleted", "course", pk, f"Deleted course {title}")
        schedule_revalidate(tags=["courses"], paths=["/", "/courses", f"/courses/{slug}"])
        return success_response(message="Course deleted")


class ManageBatchListView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        batches = CourseBatch.objects.select_related("course").all()
        course_id = request.query_params.get("course")
        if course_id:
            batches = batches.filter(course_id=course_id)
        return success_response(data={"batches": BatchManageSerializer(batches, many=True).data})

    def post(self, request):
        serializer = BatchManageSerializer(data=request.data)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        batch = serializer.save()
        if not CourseBatch.objects.filter(course=batch.course, is_current=True).exists():
            batch.is_current = True
            batch.save(update_fields=["is_current"])
        log_activity(request, "created", "batch", batch.pk, f"Created batch {batch.name} for {batch.course.slug}")
        schedule_revalidate(
            tags=["courses", f"course:{batch.course.slug}"],
            paths=["/", "/courses", f"/courses/{batch.course.slug}"],
        )
        return success_response(data={"batch": serializer.data}, code=status.HTTP_201_CREATED)


class ManageBatchDetailView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request, pk):
        batch = CourseBatch.objects.select_related("course").filter(pk=pk).first()
        if not batch:
            return error_response("Batch not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"batch": BatchManageSerializer(batch).data})

    def patch(self, request, pk):
        batch = CourseBatch.objects.select_related("course").filter(pk=pk).first()
        if not batch:
            return error_response("Batch not found.", code=status.HTTP_404_NOT_FOUND)
        serializer = BatchManageSerializer(batch, data=request.data, partial=True)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        batch = serializer.save()
        if batch.is_current:
            CourseBatch.objects.filter(course=batch.course, is_current=True).exclude(pk=batch.pk).update(is_current=False)
        log_activity(request, "updated", "batch", batch.pk, f"Updated batch {batch.name} for {batch.course.slug}")
        schedule_revalidate(
            tags=["courses", f"course:{batch.course.slug}"],
            paths=["/", "/courses", f"/courses/{batch.course.slug}"],
        )
        return success_response(data={"batch": serializer.data})

    def delete(self, request, pk):
        batch = CourseBatch.objects.select_related("course").filter(pk=pk).first()
        if not batch:
            return error_response("Batch not found.", code=status.HTTP_404_NOT_FOUND)
        slug = batch.course.slug
        name = batch.name
        batch.delete()
        log_activity(request, "deleted", "batch", pk, f"Deleted batch {name} for {slug}")
        schedule_revalidate(tags=["courses", f"course:{slug}"], paths=["/", "/courses", f"/courses/{slug}"])
        return success_response(message="Batch deleted")


class ManageBatchDuplicateView(APIView):
    permission_classes = [IsStaffUser]

    def post(self, request, pk):
        source = CourseBatch.objects.select_related("course").filter(pk=pk).first()
        if not source:
            return error_response("Batch not found.", code=status.HTTP_404_NOT_FOUND)
        from datetime import timedelta

        copy = CourseBatch.objects.create(
            course=source.course,
            name=str(request.data.get("name") or f"{source.name} (copy)")[:120],
            start_date=request.data.get("start_date") or source.start_date + timedelta(days=120),
            end_date=None,
            mode=source.mode,
            timetable_note=source.timetable_note,
            seats_total=source.seats_total,
            status="closed",
            apply_url=source.apply_url,
            waitlist_url=source.waitlist_url,
            fee_note=source.fee_note,
            show_seats=source.show_seats,
            is_current=False,
            sort_order=source.sort_order + 1,
        )
        log_activity(request, "duplicated", "batch", copy.pk, f"Duplicated batch {source.name} for {source.course.slug}")
        return success_response(data={"batch": BatchManageSerializer(copy).data}, code=status.HTTP_201_CREATED)


class ManageClickListView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        clicks = ApplyClick.objects.all()[:100]
        return success_response(data={"clicks": ApplyClickSerializer(clicks, many=True).data})
