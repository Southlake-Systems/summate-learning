"""
Tell the website its content changed.

Best effort with retries. If every try fails the website still refreshes by
itself within five minutes, so a missed call delays a change but never loses it.
"""

import json
import logging
import threading
import time
from urllib.request import Request, urlopen

from django.conf import settings
from django.db import transaction

logger = logging.getLogger(__name__)
WAITS = (0, 2, 10)


def _post():
    request = Request(
        settings.REVALIDATE_URL,
        data=json.dumps({"tags": ["content"]}).encode(),
        headers={"Content-Type": "application/json", "X-Revalidate-Secret": settings.REVALIDATE_SECRET},
        method="POST",
    )
    for wait in WAITS:
        time.sleep(wait)
        try:
            with urlopen(request, timeout=5):
                return
        except Exception as error:  # noqa: BLE001 - any failure is retried
            logger.warning("Website refresh failed: %s", error)
    logger.error("Website refresh gave up. It will catch up within five minutes.")


def refresh_website(**kwargs):
    """Runs after the change is saved. Accepts signal arguments."""
    if settings.REVALIDATE_URL:
        # Not a daemon: publish_scheduled must finish the call before it exits.
        transaction.on_commit(lambda: threading.Thread(target=_post).start())
