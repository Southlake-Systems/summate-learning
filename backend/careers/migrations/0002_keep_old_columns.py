"""Move the old free-text columns aside so 0004 can read them. 0005 drops them."""

from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("careers", "0001_initial")]

    operations = [
        migrations.RenameField("jobopening", name, f"old_{name}")
        for name in ("area", "location", "employment", "joining", "status", "posted_on", "expires_at", "remote")
    ]
