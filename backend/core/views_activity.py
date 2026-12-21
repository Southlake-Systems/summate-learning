from rest_framework.views import APIView

from core.models import ActivityLog
from core.permissions import IsStaffUser
from core.utils.api_response import success_response


class ActivityLogView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        entries = ActivityLog.objects.select_related("actor").all()[:200]
        data = [
            {
                "id": entry.pk,
                "actor": entry.actor.username if entry.actor else "system",
                "action": entry.action,
                "model": entry.model_name,
                "object_id": entry.object_id,
                "summary": entry.summary,
                "created_at": entry.created_at,
            }
            for entry in entries
        ]
        return success_response(data={"activity": data})
