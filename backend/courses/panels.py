from django.urls import reverse
from wagtail.admin.panels import Panel


class BatchesPanel(Panel):
    """The course's batches, listed on the course so nobody has to go looking."""

    class BoundPanel(Panel.BoundPanel):
        template_name = "courses/batches_panel.html"

        def get_context_data(self, parent_context=None):
            from .models import CourseBatch
            from .wagtail_hooks import add_batch_url, batch_state

            context = super().get_context_data(parent_context)
            viewset = CourseBatch.snippet_viewset
            rows = []
            if self.instance.pk:
                for batch in self.instance.batches.all():
                    label, tone = batch_state(batch)
                    rows.append({
                        "batch": batch, "label": label, "tone": tone,
                        "url": reverse(viewset.get_url_name("edit"), args=[batch.pk]),
                    })
                if viewset.permission_policy.user_has_permission(self.request.user, "add"):
                    context["add_url"] = add_batch_url(self.instance)
            context["rows"] = rows
            context["saved"] = bool(self.instance.pk)
            context["can_edit"] = viewset.permission_policy.user_has_permission(self.request.user, "change")
            return context
