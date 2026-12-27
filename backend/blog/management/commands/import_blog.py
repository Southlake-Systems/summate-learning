"""
Load blog posts from the JSON the old blog studio saved.

With no arguments it loads the starting posts in backend/seed/blog.json. Posts
already in the CMS are left alone unless --update is given.
"""

import json
import sys
from datetime import datetime
from pathlib import Path

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from blog.models import BlogPost
from core.services.revalidate import refresh_website

SEED_FILE = Path(__file__).resolve().parents[3] / "seed" / "blog.json"


def moment(value):
    parsed = datetime.fromisoformat(value) if value else timezone.now()
    return parsed if timezone.is_aware(parsed) else timezone.make_aware(parsed)


class Command(BaseCommand):
    help = __doc__

    def add_arguments(self, parser):
        parser.add_argument("file", nargs="?", default=str(SEED_FILE), help="A JSON file, or - to read standard input.")
        parser.add_argument("--update", action="store_true", help="Overwrite posts that have the same page address.")

    @transaction.atomic
    def handle(self, *args, **options):
        raw = sys.stdin.read() if options["file"] == "-" else Path(options["file"]).read_text()
        added = updated = 0
        for data in json.loads(raw):
            post = BlogPost.objects.filter(slug=data["slug"]).first()
            if post and not options["update"]:
                continue
            added, updated = (added, updated + 1) if post else (added + 1, updated)
            self.save(post or BlogPost(slug=data["slug"]), data)
        if added or updated:
            refresh_website()
        self.stdout.write(self.style.SUCCESS(f"Blog posts: {added} added, {updated} updated."))

    def save(self, post, data):
        live = data.get("status") != "draft"
        shown = moment(data.get("publishedAt") or data.get("createdAt"))
        post.title = data["title"]
        post.excerpt = data.get("excerpt", "")
        post.body = data["content"]
        post.cover_image = data.get("coverImage", "")
        post.author = data.get("author") or "Summate Learning"
        post.author_link = data.get("authorLink", "")
        post.tags = data.get("tags", [])
        post.published_on = shown.date()  # The old site showed this date in UTC.
        post.live, post.has_unpublished_changes = live, not live
        if live:
            post.first_published_at = post.first_published_at or shown
            post.last_published_at = moment(data.get("updatedAt"))
        # The editor opens the latest revision, so an older one must not hide this text.
        post.latest_revision = post.live_revision = None
        post.save()
