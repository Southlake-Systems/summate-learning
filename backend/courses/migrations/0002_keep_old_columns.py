"""Move the old free-text columns aside so 0004 can read them. 0005 drops them."""

from django.db import migrations


def rename(model, old, new):
    return migrations.RenameField(model, old, new)


class Migration(migrations.Migration):
    dependencies = [("courses", "0001_initial")]

    operations = [
        *(rename("course", f, f"old_{f}") for f in ("category", "duration", "format", "status", "accent")),
        rename("course", "highlight", "home_text"),
        *(rename("coursebatch", f, f"old_{f}") for f in ("mode", "status", "apply_url", "waitlist_url", "fee_note")),
        rename("coursebatch", "timetable_note", "internal_note"),
    ]
