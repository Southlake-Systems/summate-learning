from core.models import ActivityLog


def log_activity(request, action, model_name, object_id="", summary=""):
    actor = getattr(request, "user", None)
    if actor is not None and not getattr(actor, "is_authenticated", False):
        actor = None
    ActivityLog.objects.create(
        actor=actor,
        action=action,
        model_name=model_name,
        object_id=str(object_id or ""),
        summary=summary[:255],
    )
