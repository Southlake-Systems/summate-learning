from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('careers', '0004_convert'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='jobopening',
            name='old_area',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='old_employment',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='old_expires_at',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='old_joining',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='old_location',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='old_posted_on',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='old_remote',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='old_status',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='sort_order',
        ),
        migrations.RemoveField(
            model_name='jobopening',
            name='subject',
        ),
    ]
