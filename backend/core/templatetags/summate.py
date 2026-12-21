from django import template
from django.conf import settings

register = template.Library()


@register.simple_tag
def website_url():
    return settings.FRONTEND_URL
