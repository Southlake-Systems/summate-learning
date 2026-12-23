from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('sitecontent', '0004_convert'),
    ]

    operations = [
        migrations.DeleteModel(
            name='Banner',
        ),
        migrations.RemoveField(
            model_name='sitesetting',
            name='location',
        ),
        migrations.RemoveField(
            model_name='sitesetting',
            name='old_address',
        ),
        migrations.RemoveField(
            model_name='sitesetting',
            name='old_social',
        ),
        migrations.RemoveField(
            model_name='sitesetting',
            name='tagline',
        ),
    ]
