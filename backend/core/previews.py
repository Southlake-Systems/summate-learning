"""Previews show a draft on the real website, using the website's own components."""

import secrets
from datetime import timedelta
from urllib.parse import urlencode

from django.conf import settings
from django.http import HttpResponse
from django.utils import timezone
from django.utils.html import format_html


class WebsitePreview:
    """Give a model `preview_kind` and `preview_payload()`; the website does the drawing."""

    preview_kind = ""

    def preview_payload(self):
        raise NotImplementedError

    def serve_preview(self, request, mode_name):
        from .models import PreviewPayload

        PreviewPayload.objects.filter(created_at__lt=timezone.now() - timedelta(hours=2)).delete()
        token = secrets.token_urlsafe(24)
        PreviewPayload.objects.create(token=token, kind=self.preview_kind, data=self.preview_payload())
        url = f"{settings.FRONTEND_URL}/preview?{urlencode({'token': token})}"
        return HttpResponse(
            format_html(
                '<!doctype html><meta charset="utf-8"><title>Preview</title>'
                '<meta http-equiv="refresh" content="0;url={}"><p><a href="{}">Open the preview</a></p>',
                url, url,
            )
        )
