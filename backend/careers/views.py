from django.utils import timezone
from rest_framework import status
from rest_framework.views import APIView

from core.utils.api_response import error_response, success_response

from .api import job_payload
from .models import JobOpening


def open_jobs():
    return JobOpening.objects.filter(live=True, closes_on__gte=timezone.localdate()).select_related("department", "office")


class JobListView(APIView):
    def get(self, request):
        return success_response(data={"jobs": [job_payload(job) for job in open_jobs()]})


class JobDetailView(APIView):
    def get(self, request, slug):
        job = open_jobs().filter(slug=slug).first()
        if not job:
            return error_response("Job not found.", code=status.HTTP_404_NOT_FOUND)
        return success_response(data={"job": job_payload(job)})
