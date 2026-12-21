"""How the admin is arranged. The look lives in static/summate/admin.css."""

from django.templatetags.static import static
from django.urls import reverse
from django.utils.html import format_html
from wagtail import hooks
from wagtail.admin.menu import MenuItem

from .dashboard import AttentionPanel, CalendarPanel, ClicksPanel

# Built for websites made of Wagtail pages. Ours is a Next.js site, so these would lead nowhere.
UNUSED_MENU = {"explorer", "images", "documents", "help", "snippets"}
UNUSED_SETTINGS = {"workflows", "workflow-tasks", "collections", "sites", "redirects", "sitesetting", "site-settings"}
UNUSED_REPORTS = {"locked-pages", "workflows", "workflow-tasks", "aging-pages", "page-types-usage"}


@hooks.register("insert_global_admin_css")
def design_system():
    return format_html('<link rel="stylesheet" href="{}">', static("summate/admin.css"))


@hooks.register("register_admin_menu_item")
def overview_item():
    return MenuItem("Overview", reverse("wagtailadmin_home"), name="overview", icon_name="home", order=10)


def without(names):
    def hook(request, items):
        items[:] = [item for item in items if item.name not in names]
    return hook


hooks.register("construct_main_menu", without(UNUSED_MENU))
hooks.register("construct_settings_menu", without(UNUSED_SETTINGS))
hooks.register("construct_reports_menu", without(UNUSED_REPORTS))


@hooks.register("construct_homepage_panels")
def overview_panels(request, panels):
    panels[:] = [CalendarPanel(request), AttentionPanel(request), ClicksPanel(request)]


@hooks.register("construct_snippet_action_menu")
def publish_first(menu_items, request, context):
    """The main button is Publish for people who can. Save draft is one click below."""
    menu_items.sort(key=lambda item: item.name != "action-publish")
