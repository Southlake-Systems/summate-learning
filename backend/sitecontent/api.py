from core.live_text import details, fill
from courses.api import apply_button, whatsapp_link
from courses.models import Course

from .models import AnnouncementBanner, ButtonAction, PromoBanner, SiteSetting


def flagship_course():
    """Its next batch is the one site-wide text talks about."""
    return Course.objects.filter(live=True, flagship=True).first() or Course.objects.filter(live=True).first()


def banner_payload(banner):
    site = SiteSetting.load()
    course = banner.course or flagship_course()
    href = {
        ButtonAction.APPLY: f"/go/apply/{course.slug}" if course else "/courses",
        ButtonAction.PAGE: banner.page,
        ButtonAction.LINK: banner.link,
        ButtonAction.WHATSAPP: whatsapp_link(site, "Hi Summate Learning, I have a question."),
    }[banner.button_action]
    payload = {"button": {"label": banner.button_label, "href": href}}
    for field in ("message", "kicker", "title", "body"):
        if hasattr(banner, field):
            payload[field] = getattr(banner, field)
    return fill(payload, details(course.main_batch() if course else None, site.phone))


def site_payload():
    site = SiteSetting.load()
    course = flagship_course()
    batch = course.main_batch() if course else None
    announcement, promo = AnnouncementBanner.current(), PromoBanner.current()
    values = details(batch, site.phone)
    return {
        "site": {
            "name": site.name,
            "legalName": site.legal_name,
            "email": site.email,
            "careersEmail": site.careers_email,
            "phone": site.phone,
            "whatsapp": site.whatsapp or site.phone,
            "address": site.address,
            "postal": {
                "street": ", ".join(p for p in (site.address_line_1, site.address_line_2, site.area) if p),
                "city": site.city, "state": site.state, "postalCode": site.postal_code,
            },
            "regions": site.regions,
            "social": site.social,
            "circleUrl": site.circle_url,
        },
        "live": values,
        "startDate": batch.start_date.isoformat() if batch else None,
        "apply": apply_button(course, batch) if course else {"label": "See courses", "href": "/courses", "open": False},
        "banners": {
            "announcement": banner_payload(announcement) if announcement else None,
            "promo": banner_payload(promo) if promo else None,
        },
    }
