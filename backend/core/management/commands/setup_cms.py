"""Create the staff roles. Safe to run on every deploy; it never removes people."""

from django.contrib.auth.models import Group, Permission
from django.core.management import call_command
from django.core.management.base import BaseCommand
from wagtail.models import Collection, GroupCollectionPermission

ACCESS = "wagtailadmin.access_admin"


def model_permissions(label, *actions):
    app, model = label.split(".")
    return [f"{app}.{action}_{model}" for action in actions]


EDIT = ("add", "change", "publish")
ROLES = {
    # Courses, the blog, banners and the site's own details.
    "Marketing": [
        *model_permissions("courses.course", *EDIT),
        *model_permissions("courses.coursecategory", "add", "change"),
        *model_permissions("courses.coursebatch", "view"),
        *model_permissions("blog.blogpost", *EDIT, "delete"),
        *model_permissions("sitecontent.announcementbanner", *EDIT, "delete"),
        *model_permissions("sitecontent.promobanner", *EDIT, "delete"),
        *model_permissions("sitecontent.sitesetting", "change"),
    ],
    # Dates, seats and whether applications are open.
    "Admissions": [
        *model_permissions("courses.coursebatch", *EDIT),
        *model_permissions("courses.course", "view"),
    ],
    "Hiring": [
        *model_permissions("careers.jobopening", *EDIT),
        *model_permissions("careers.department", "add", "change"),
        *model_permissions("careers.office", "add", "change"),
    ],
}
# Wagtail's image library checks collection permissions, not just model ones.
COLLECTION_ROLES = {
    "Marketing": model_permissions("wagtailimages.image", "add", "change", "choose"),
}


class Command(BaseCommand):
    help = __doc__

    def handle(self, *args, **options):
        for name, wanted in ROLES.items():
            group, _ = Group.objects.get_or_create(name=name)
            found = {
                f"{p.content_type.app_label}.{p.codename}": p
                for p in Permission.objects.select_related("content_type").filter(codename__in=[w.split(".")[1] for w in (*wanted, ACCESS)])
            }
            missing = [w for w in (*wanted, ACCESS) if w not in found]
            if missing:
                self.stderr.write(f"{name}: unknown permissions {', '.join(missing)}")
            group.permissions.set([found[w] for w in (*wanted, ACCESS) if w in found])
        for name, wanted in COLLECTION_ROLES.items():
            group = Group.objects.get(name=name)
            root = Collection.get_first_root_node()
            for label in wanted:
                app, codename = label.split(".")
                permission = Permission.objects.get(content_type__app_label=app, codename=codename)
                GroupCollectionPermission.objects.get_or_create(group=group, collection=root, permission=permission)
        # Wagtail makes these for its own pages, which this site doesn't use.
        Group.objects.filter(name__in=["Editors", "Moderators"], user__isnull=True).delete()
        # So Wagtail knows which records are in use before anyone deletes one.
        call_command("rebuild_references_index", verbosity=0)
        self.stdout.write(self.style.SUCCESS("Roles are ready: " + ", ".join(ROLES)))
