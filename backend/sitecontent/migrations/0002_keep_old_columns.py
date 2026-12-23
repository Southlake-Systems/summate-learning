"""Move the old free-text columns aside so 0004 can read them. 0005 drops them."""

from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [("sitecontent", "0001_initial")]

    operations = [
        migrations.RenameField("sitesetting", name, f"old_{name}") for name in ("address", "social")
    ]
