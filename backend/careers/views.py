from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView

from core.permissions import IsStaffUser
from core.services.activity import log_activity
from core.services.revalidate import schedule_revalidate
from core.utils.api_response import error_response, success_response
from .models import JobOpening
from .serializers import JobManageSerializer, JobPublicSerializer


def visible_jobs():
    now = timezone.now()
    jobs = JobOpening.objects.filter(status="open")
    return [job for job in jobs if job.is_visible(now)]


class PublicJobListView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return success_response(data={"jobs": JobPublicSerializer(visible_jobs(), many=True).data})


class PublicJobDetailView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request, slug):
        job = next((job for job in visible_jobs() if job.slug == slug), None)
        if not job:
            return error_response("Role not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"job": JobPublicSerializer(job).data})


class ManageJobListView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        jobs = JobOpening.objects.all()
        return success_response(data={"jobs": JobManageSerializer(jobs, many=True).data})

    def post(self, request):
        serializer = JobManageSerializer(data=request.data)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        job = serializer.save()
        log_activity(request, "created", "job", job.pk, f"Created role {job.title}")
        schedule_revalidate(tags=["careers", f"job:{job.slug}"], paths=["/careers", f"/careers/{job.slug}"])
        return success_response(data={"job": serializer.data}, code=status.HTTP_201_CREATED)


class ManageJobDetailView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request, pk):
        job = JobOpening.objects.filter(pk=pk).first()
        if not job:
            return error_response("Role not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"job": JobManageSerializer(job).data})

    def patch(self, request, pk):
        job = JobOpening.objects.filter(pk=pk).first()
        if not job:
            return error_response("Role not found.", code=status.HTTP_404_NOT_FOUND)
        old_slug = job.slug
        serializer = JobManageSerializer(job, data=request.data, partial=True)
        if not serializer.is_valid():
            return error_response("Fix the highlighted fields.", errors=serializer.errors)
        job = serializer.save()
        log_activity(request, "updated", "job", job.pk, f"Updated role {job.title}")
        schedule_revalidate(
            tags=["careers", f"job:{old_slug}", f"job:{job.slug}"],
            paths=["/careers", f"/careers/{old_slug}", f"/careers/{job.slug}"],
        )
        return success_response(data={"job": serializer.data})

    def delete(self, request, pk):
        job = JobOpening.objects.filter(pk=pk).first()
        if not job:
            return error_response("Role not found.", code=status.HTTP_404_NOT_FOUND)
        slug = job.slug
        title = job.title
        job.delete()
        log_activity(request, "deleted", "job", pk, f"Deleted role {title}")
        schedule_revalidate(tags=["careers"], paths=["/careers", f"/careers/{slug}"])
        return success_response(message="Role deleted")
