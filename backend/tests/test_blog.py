import json
import tempfile
from io import StringIO
from unittest import mock

from django.contrib.auth import get_user_model
from django.contrib.auth.models import Group
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.test import override_settings
from wagtail.images import get_image_model
from wagtail.images.tests.utils import get_test_image_file
from wagtail.models import GroupCollectionPermission

from blog.models import BlogPost
from core.models import PreviewPayload

from .base import ContentTestCase
from .test_admin import url

LIVE = "what-a-12-week-course-can-do"
DRAFT = "inside-batch-one-project"


class BlogTests(ContentTestCase):
    def setUp(self):
        user = get_user_model().objects.create_user(username="writer", password="x")
        user.groups.add(Group.objects.get(name="Marketing"))
        self.client.force_login(user)

    def slugs(self):
        return [post["slug"] for post in self.data("/blog/")["posts"]]

    def form(self, **values):
        return {
            "title": "How we teach", "slug": "", "excerpt": "A short summary.", "body": "Hello.\n\n## Heading", "cover_image": "",
            "author": "Summate Learning", "author_link": "", "published_on": "20 Dec 2026", "tags": "AI\nCareers", **values,
        }

    def test_newest_first_without_drafts(self):
        self.assertEqual(self.slugs(), ["what-ai-augmented-means-in-a-developer-job", LIVE])
        self.assertEqual(self.client.get(f"/blog/{DRAFT}/").status_code, 404)
        post = self.data(f"/blog/{LIVE}/")["post"]
        self.assertEqual((post["publishedAt"], post["tags"]), ("2026-11-08", ["Learning", "Courses", "Careers"]))
        self.assertEqual(post["coverImage"], "/workspace-setup.webp")

    def test_writing_a_post(self):
        with override_settings(REVALIDATE_URL="https://site.test/r"), mock.patch("core.services.revalidate._post") as refresh:
            with self.captureOnCommitCallbacks(execute=True):
                response = self.client.post(url(BlogPost, "add"), self.form(author_link="https://summate.test/team", **{"action-publish": "1"}))
        self.assertEqual(response.status_code, 302)
        refresh.assert_called()
        post = self.data("/blog/how-we-teach/")["post"]
        self.assertEqual((post["tags"], post["publishedAt"]), (["AI", "Careers"], "2026-12-20"))
        self.assertEqual(post["authorLink"], "https://summate.test/team")
        self.assertEqual(post["content"].splitlines(), ["Hello.", "", "## Heading"])
        self.assertEqual(self.slugs()[0], "how-we-teach")

    def test_a_draft_stays_private_but_can_be_previewed(self):
        self.client.post(url(BlogPost, "add"), self.form())
        self.assertNotIn("how-we-teach", self.slugs())
        post = BlogPost.objects.get(slug="how-we-teach")
        self.client.get(url(BlogPost, "revisions_view", post.pk, post.latest_revision.pk))
        preview = self.data(f"/preview/{PreviewPayload.objects.latest('created_at').token}/")
        self.assertEqual((preview["kind"], preview["payload"]["title"]), ("post", "How we teach"))

    def test_cover_image_must_be_a_link_or_path(self):
        post = BlogPost.objects.get(slug=LIVE)
        for bad in ("hero.webp", "javascript:alert(1)", '/a"b.png'):
            post.cover_image = bad
            with self.subTest(bad=bad), self.assertRaises(ValidationError):
                post.full_clean()

    def test_an_uploaded_cover_image_is_used_instead_of_the_link(self):
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            image = get_image_model().objects.create(title="Cover", file=get_test_image_file())
            post = BlogPost.objects.get(slug=LIVE)
            post.cover_image = "https://example.com/old.jpg"
            post.cover_upload = image
            post.save()
            cover = self.data(f"/blog/{LIVE}/")["post"]["coverImage"]
            self.assertTrue(cover.startswith("/media/images/"), cover)
            self.assertIn("width-1600", cover)
            self.assertEqual(self.client.get(cover).status_code, 200)

    def test_writing_a_post_with_an_uploaded_cover_image(self):
        with tempfile.TemporaryDirectory() as media, override_settings(MEDIA_ROOT=media):
            image = get_image_model().objects.create(title="Cover", file=get_test_image_file())
            response = self.client.post(url(BlogPost, "add"), self.form(cover_upload=image.pk, **{"action-publish": "1"}))
            self.assertEqual(response.status_code, 302)
            post = BlogPost.objects.get(slug="how-we-teach")
            self.assertEqual(post.cover_upload, image)
            self.assertIn("width-1600", self.data("/blog/how-we-teach/")["post"]["coverImage"])

    def test_admin_only_offers_upload_for_cover_image(self):
        post = BlogPost.objects.get(slug=LIVE)
        html = self.client.get(url(BlogPost, "edit", post.pk)).content.decode()
        self.assertNotIn('name="cover_image"', html)
        self.assertIn('name="cover_upload"', html)
        self.assertIn('name="author_link"', html)

    def test_marketing_can_upload_and_choose_images(self):
        group = Group.objects.get(name="Marketing")
        for codename in ("add_image", "change_image", "choose_image"):
            with self.subTest(codename=codename):
                self.assertTrue(GroupCollectionPermission.objects.filter(group=group, permission__codename=codename).exists())

    def test_import_replaces_posts_only_when_asked(self):
        saved = json.dumps([{"slug": LIVE, "title": "From the studio", "content": "New text", "excerpt": "New", "status": "published"}])
        post = BlogPost.objects.get(slug=LIVE)
        post.save_revision()
        for flags, title in (([], post.title), (["--update"], "From the studio")):
            with mock.patch("sys.stdin", StringIO(saved)):
                call_command("import_blog", "-", *flags, stdout=StringIO())
            post.refresh_from_db()
            self.assertEqual(post.title, title)
        self.assertContains(self.client.get(url(BlogPost, "edit", post.pk)), "From the studio")
