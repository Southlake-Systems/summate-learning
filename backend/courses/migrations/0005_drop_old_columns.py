from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0004_convert'),
        ('sitecontent', '0004_convert'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='course',
            name='gradient',
        ),
        migrations.RemoveField(
            model_name='course',
            name='old_accent',
        ),
        migrations.RemoveField(
            model_name='course',
            name='old_category',
        ),
        migrations.RemoveField(
            model_name='course',
            name='old_duration',
        ),
        migrations.RemoveField(
            model_name='course',
            name='old_format',
        ),
        migrations.RemoveField(
            model_name='course',
            name='old_status',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='is_current',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='old_apply_url',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='old_fee_note',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='old_mode',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='old_status',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='old_waitlist_url',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='show_seats',
        ),
        migrations.RemoveField(
            model_name='coursebatch',
            name='sort_order',
        ),
        migrations.AddConstraint(
            model_name='coursebatch',
            constraint=models.UniqueConstraint(fields=('course', 'mode', 'name'), name='unique_batch_per_course_and_mode', violation_error_message='This course already has a batch with this name and mode.'),
        ),
        migrations.AddConstraint(
            model_name='coursebatch',
            constraint=models.CheckConstraint(condition=models.Q(('seats_total__gte', 1)), name='batch_has_seats', violation_error_message='A batch needs at least 1 seat.'),
        ),
        migrations.AddConstraint(
            model_name='course',
            constraint=models.UniqueConstraint(condition=models.Q(('flagship', True)), fields=('flagship',), name='one_flagship_course'),
        ),
        migrations.AddConstraint(
            model_name='coursedelivery',
            constraint=models.UniqueConstraint(fields=('course', 'mode'), name='one_delivery_per_mode'),
        ),
    ]
