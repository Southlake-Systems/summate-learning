"""
Split the address and social links into fields, move the shared form and fee note
here from the batches, and carry the two real banners over.

No banner was ever shown on the website, so they arrive as drafts for someone to
check. The placement and teach-with-us rows had no slot and are not carried over.
"""

import re

from django.db import migrations


def split_address(lines, legal_name):
    lines = [line.strip().strip(",") for line in lines if line.strip() and line.strip() != legal_name]
    out = {"address_line_1": "", "address_line_2": "", "area": "", "city": "", "state": "", "postal_code": ""}
    if not lines:
        return out
    last = lines.pop()
    pin = re.search(r"\b(\d{6})\b", last)
    out["postal_code"] = pin[1] if pin else ""
    places = [p.strip(" -") for p in re.sub(r"[-\s]*\d{6}", "", last).split(",") if p.strip(" -")]
    for field in ("state", "city", "area"):
        if places:
            out[field] = places.pop()
    out["address_line_1"] = lines[0] if lines else ""
    out["address_line_2"] = ", ".join(lines[1:])
    return out


def live_text(text, batch, long_date):
    text = text.replace(batch.name, "{batch}").replace(long_date, "{start_date}")
    return re.sub(rf"\b{batch.seats_total} seats\b", "{seats} seats", text)


def convert(apps, schema_editor):
    SiteSetting = apps.get_model("sitecontent", "SiteSetting")
    Banner = apps.get_model("sitecontent", "Banner")
    Batch = apps.get_model("courses", "CourseBatch")
    batch = Batch.objects.order_by("-is_current", "-course__flagship", "id").first()
    long_date = f"{batch.start_date.day} {batch.start_date:%B %Y}" if batch else ""

    for site in SiteSetting.objects.all():
        for field, value in split_address(site.old_address, site.legal_name).items():
            setattr(site, field, value)
        for link in site.old_social:
            field = str(link.get("label", "")).lower()
            if field in {"instagram", "linkedin", "threads", "facebook", "youtube", "x"}:
                setattr(site, field, str(link.get("href", ""))[:200])
        if batch:
            site.apply_url = batch.old_apply_url
            site.waitlist_url = batch.old_waitlist_url
            site.fee_note = live_text(batch.old_fee_note, batch, long_date)[:200]
        site.save()

    if batch:
        for other in Batch.objects.exclude(course=batch.course).select_related("course"):
            course = other.course
            for field in ("apply_url", "waitlist_url", "fee_note"):
                value = getattr(other, f"old_{field}")
                if value and value != getattr(batch, f"old_{field}"):
                    setattr(course, field, live_text(value, other, long_date)[:200] if field == "fee_note" else value)
            course.save()

    targets = {"announcement": "AnnouncementBanner", "promo": "PromoBanner"}
    for old in Banner.objects.filter(key__in=targets):
        def text(value, limit):
            return (live_text(value, batch, long_date) if batch else value)[:limit]

        fields = {"message": text(old.text, 110)} if old.key == "announcement" else {
            "kicker": old.kicker[:40], "title": text(old.title, 80), "body": text(old.body, 240),
        }
        apply = bool(batch and old.cta_url == batch.old_apply_url)
        apps.get_model("sitecontent", targets[old.key]).objects.create(
            name="Batch 1 announcement" if old.key == "announcement" else "Founding batch promo",
            button_label=text(old.cta_label, 28),
            button_action="apply" if apply else "link",
            course=batch.course if apply else None,
            link="" if apply or not old.cta_url.startswith("http") else old.cta_url,
            go_live_at=old.starts_at, expire_at=old.ends_at,
            live=False, has_unpublished_changes=True, **fields,
        )


class Migration(migrations.Migration):
    dependencies = [("sitecontent", "0003_new_fields"), ("courses", "0004_convert")]
    operations = [migrations.RunPython(convert, migrations.RunPython.noop)]
