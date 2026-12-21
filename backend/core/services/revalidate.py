import json
import logging
import threading

from django.conf import settings
from django.db import transaction

logger = logging.getLogger(__name__)


def _post(tags, paths):
    url = settings.REVALIDATE_URL
    if not url:
        return
    try:
        from urllib.request import Request, urlopen

        payload = json.dumps({"tags": list(tags), "paths": list(paths)}).encode()
        req = Request(
            url,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "X-Revalidate-Secret": settings.REVALIDATE_SECRET,
            },
            method="POST",
        )
        with urlopen(req, timeout=3) as response:
            logger.info("Revalidated %s -> %s", tags, response.status)
    except Exception as exc:  # pragma: no cover - best effort
        logger.warning("Revalidate webhook failed: %s", exc)


def schedule_revalidate(tags=(), paths=()):
    """Tell the Next site to drop cached content after the transaction commits."""
    if not settings.REVALIDATE_URL:
        return
    tags = tuple(tags)
    paths = tuple(paths)

    def run():
        threading.Thread(target=_post, args=(tags, paths), daemon=True).start()

    transaction.on_commit(run)
