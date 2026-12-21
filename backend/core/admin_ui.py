"""Pieces shared by the admin screens of every app."""

from datetime import datetime

from django.utils import timezone
from wagtail.admin.ui.tables import Column


class StateColumn(Column):
    """`get_state(instance)` returns (label, tone)."""

    cell_template_name = "summate/state_cell.html"

    def __init__(self, name, get_state, **kwargs):
        super().__init__(name, **kwargs)
        self.get_state = get_state

    def get_value(self, instance):
        label, tone = self.get_state(instance)
        return {"label": label, "tone": tone}


class DayColumn(Column):
    """A plain date. Wagtail's own column counts days from now instead."""

    def get_value(self, instance):
        value = super().get_value(instance)
        if isinstance(value, datetime):
            return f"{timezone.localtime(value):%-d %b %Y, %H:%M}"
        return f"{value:%-d %b %Y}" if value else ""


def publish_state(instance):
    """Published or not, for anything with drafts."""
    if not instance.live:
        return ("Scheduled", "attention") if instance.go_live_at else ("Draft", "off")
    return ("Published, with unpublished changes", "attention") if instance.has_unpublished_changes else ("Published", "live")
