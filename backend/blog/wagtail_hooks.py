from wagtail.snippets.models import register_snippet
from wagtail.snippets.views.snippets import SnippetViewSet

from core.admin_ui import DayColumn, StateColumn, publish_state

from .models import BlogPost


class BlogPostViewSet(SnippetViewSet):
    model = BlogPost
    icon = "edit"
    menu_label = "Blog"
    menu_name = "blog"
    menu_order = 125
    add_to_admin_menu = True
    list_per_page = 50
    search_fields = ["title", "excerpt", "body"]
    list_filter = ["live"]
    list_display = [
        "title",
        StateColumn("state", publish_state, label="Website"),
        "author",
        DayColumn("published_on", label="Date shown", sort_key="published_on"),
    ]


register_snippet(BlogPostViewSet)
