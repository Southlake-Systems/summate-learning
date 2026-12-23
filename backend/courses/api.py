"""What the website receives. Status, labels and links are decided here."""

from urllib.parse import quote

from core.live_text import details, fill, long_date
from sitecontent.models import SiteSetting

from .blocks import page_detail
from .status import closing_date, ending_date

BUTTONS = {
    "open": "Apply for {batch}",
    "full": "Join the waitlist",
}


def whatsapp_link(site, message):
    digits = "".join(ch for ch in (site.whatsapp or site.phone) if ch.isdigit())
    return f"https://wa.me/{digits}?text={quote(message)}"


def apply_destination(course, batch, site):
    """Where the Apply button really goes. Used by the tracked redirect."""
    key = batch.status.key if batch else None
    if key == "open":
        return course.apply_url or site.apply_url
    if key == "full" and (course.waitlist_url or site.waitlist_url):
        return course.waitlist_url or site.waitlist_url
    return whatsapp_link(site, f"Hi Summate, please tell me about the next {course.title} batch.")


def apply_button(course, batch):
    key = batch.status.key if batch else None
    label = BUTTONS.get(key, "Ask about the next batch").replace("{batch}", batch.name if batch else "")
    return {"label": label, "href": f"/go/apply/{course.slug}", "open": key == "open"}


def batch_payload(batch):
    status = batch.status
    end = ending_date(batch)
    return {
        "id": batch.pk,
        "name": batch.name,
        "mode": batch.mode,
        "startDate": batch.start_date.isoformat(),
        "startLabel": long_date(batch.start_date),
        "endDate": end.isoformat() if end else None,
        "lastDay": closing_date(batch).isoformat(),
        "lastDayLabel": long_date(closing_date(batch)),
        "seats": batch.seats_total,
        "status": status.key,
        "statusLabel": status.label,
    }


def course_payload(course, main=None, site=None):
    from .status import UPCOMING, main_batch

    site = site or SiteSetting.load()
    batches = [b for b in course.live_batches() if b.status.key in UPCOMING] if course.pk else []
    accent, gradient = course.colours
    detail = page_detail(course.content) if course.content else None
    deliveries = []
    for delivery in course.deliveries.all():
        batch = main_batch([b for b in batches if b.mode == delivery.mode])
        deliveries.append({
            "mode": delivery.mode,
            "tag": "Offline · Kochi" if delivery.mode == "offline" else "Online · Live classes",
            "title": f"{delivery.weeks} weeks" + (f", {delivery.pace}" if delivery.pace else ""),
            "weeks": delivery.weeks,
            "points": delivery.points,
            "highlight": delivery.recommended,
            "batch": batch_payload(batch) if batch else None,
        })
    payload = {
        "id": course.pk,
        "slug": course.slug,
        "title": course.title,
        "shortTitle": course.short_title,
        "category": course.category.name if course.category_id else "",
        "tagline": course.tagline,
        "highlight": course.home_text or course.tagline,
        "duration": course.duration,
        "format": course.format,
        # "soon" is a course with nothing to read or apply for yet.
        "status": "open" if detail or (main and main.status.key == "open") else "soon",
        "flagship": course.flagship,
        "skills": course.skills,
        "accent": accent,
        "gradient": gradient,
        "lede": course.lede or course.tagline,
        "alt": course.alternative,
        "batchesIntro": course.batches_intro,
        "batchesNote": course.batches_note,
        "feeNote": course.fee_note or site.fee_note,
        "seo": {"title": course.seo_title or course.title, "description": course.seo_description or course.tagline},
        "hasPage": bool(detail),
        "detail": detail,
        "deliveries": deliveries,
        "batch": batch_payload(main) if main else None,
        "apply": apply_button(course, main),
    }
    return fill(payload, details(main, site.phone))
