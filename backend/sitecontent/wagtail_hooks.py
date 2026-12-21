from django.urls import reverse
from wagtail import hooks
from wagtail.admin.menu import MenuItem
from wagtail.admin.ui.tables import Column
from wagtail.contrib.settings.registry import registry
from wagtail.permissions import ModelPermissionPolicy
from wagtail.snippets.models import register_snippet
from wagtail.snippets.views.snippets import CreateView, SnippetViewSet, SnippetViewSetGroup

from core.admin_ui import DayColumn, StateColumn, publish_state

from .api import flagship_course
from .models import AnnouncementBanner, PromoBanner, SiteSetting

registry.register(SiteSetting, icon="cogs")


def banner_state(banner):
    """Live isn't enough: only one banner shows in each place."""
    if not banner.live:
        return ("Finished", "off") if banner.expired else publish_state(banner)
    current = type(banner).current()
    if current and current.pk == banner.pk:
        return "Showing now", "live"
    if not banner.showable():
        return "Hidden, applications are closed", "attention"
    return "Waiting behind another banner", "off"


class BannerCreateView(CreateView):
    """Most banners ask people to apply for the flagship, so start there."""

    def get_initial(self):
        return {**super().get_initial(), "button_label": "Apply for {batch}", "course": flagship_course()}


class BannerViewSet(SnippetViewSet):
    add_view_class = BannerCreateView
    list_per_page = 50
    list_filter = ["live"]
    list_display = [
        "name",
        StateColumn("state", banner_state, label="Website"),
        Column("priority", label="Priority", accessor=lambda b: "Fallback" if b.is_fallback else b.priority),
        DayColumn("go_live_at", label="Starts"),
        DayColumn("expire_at", label="Ends"),
    ]


class AnnouncementViewSet(BannerViewSet):
    model = AnnouncementBanner
    icon = "comment"
    menu_label = "Announcement bar"
    search_fields = ["name", "message"]


class PromoViewSet(BannerViewSet):
    model = PromoBanner
    icon = "image"
    menu_label = "Home page promo"
    search_fields = ["name", "title", "body"]


class BannerGroup(SnippetViewSetGroup):
    items = (AnnouncementViewSet, PromoViewSet)
    menu_label = "Banners"
    menu_name = "banners"
    menu_icon = "comment"
    menu_order = 130
    add_to_admin_menu = True


register_snippet(BannerGroup)


class SiteSettingsMenuItem(MenuItem):
    def is_shown(self, request):
        return ModelPermissionPolicy(SiteSetting).user_has_permission(request.user, "change")


@hooks.register("register_admin_menu_item")
def site_settings_item():
    return SiteSettingsMenuItem(
        "Site settings", reverse("wagtailsettings:edit", args=["sitecontent", "sitesetting"]),
        name="summate-site-settings", icon_name="desktop", order=140,
    )
