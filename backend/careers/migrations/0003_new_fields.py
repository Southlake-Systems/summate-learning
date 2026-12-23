import careers.models
import core.fields
import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('careers', '0002_keep_old_columns'),
        ('wagtailcore', '0098_apitoken'),
    ]

    operations = [
        migrations.CreateModel(
            name='Department',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=80, unique=True)),
            ],
            options={
                'ordering': ['name'],
            },
        ),
        migrations.CreateModel(
            name='Office',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(help_text="Shown as the job's location, such as “Kochi, Kerala”.", max_length=80, unique=True)),
                ('city', models.CharField(max_length=80)),
                ('state', models.CharField(max_length=80)),
            ],
            options={
                'ordering': ['name'],
            },
        ),
        migrations.AlterModelOptions(
            name='jobopening',
            options={'ordering': ['-first_published_at', '-id'], 'verbose_name': 'job'},
        ),
        migrations.AddField(
            model_name='jobopening',
            name='closes_on',
            field=models.DateField(default=careers.models.default_closing_date, help_text='The job leaves the website, and Google, after this day.', verbose_name='last day to apply'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='employment_type',
            field=models.CharField(choices=[('FULL_TIME', 'Full-time'), ('PART_TIME', 'Part-time'), ('CONTRACTOR', 'Contract'), ('INTERN', 'Internship'), ('TEMPORARY', 'Temporary')], default='FULL_TIME', max_length=16, verbose_name='employment'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='expire_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='expiry date/time'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='expired',
            field=models.BooleanField(default=False, editable=False, verbose_name='expired'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='first_published_at',
            field=models.DateTimeField(blank=True, db_index=True, null=True, verbose_name='first published at'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='go_live_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='go live date/time'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='has_unpublished_changes',
            field=models.BooleanField(default=False, editable=False, verbose_name='has unpublished changes'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='joining',
            field=models.CharField(choices=[('immediate', 'Immediately'), ('15_days', 'Within 15 days'), ('1_month', 'Within one month'), ('2_months', 'Within two months'), ('flexible', 'Flexible')], default='1_month', max_length=16),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='last_published_at',
            field=models.DateTimeField(editable=False, null=True, verbose_name='last published at'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='latest_revision',
            field=models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='latest revision'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='live',
            field=models.BooleanField(default=True, editable=False, verbose_name='live'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='live_revision',
            field=models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='live revision'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='salary_max',
            field=models.PositiveIntegerField(blank=True, help_text='Shown only when both are filled.', null=True, verbose_name='yearly salary to (₹)'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='salary_min',
            field=models.PositiveIntegerField(blank=True, null=True, verbose_name='yearly salary from (₹)'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='workplace',
            field=models.CharField(choices=[('onsite', 'In the office'), ('hybrid', 'Hybrid'), ('remote', 'Always remote')], default='onsite', help_text='Google lists “Always remote” jobs as work from home, so use it only when the job stays fully remote.', max_length=16),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='workplace_note',
            field=models.CharField(blank=True, help_text='Such as “remote at first”.', max_length=80),
        ),
        migrations.AlterField(
            model_name='jobopening',
            name='competencies',
            field=core.fields.LinesField(blank=True, default=list, help_text='One or two words per line.', verbose_name='key skills'),
        ),
        migrations.AlterField(
            model_name='jobopening',
            name='looking_for',
            field=core.fields.LinesField(default=list, help_text='One per line. At least 3.', min_items=3, verbose_name="what you're looking for"),
        ),
        migrations.AlterField(
            model_name='jobopening',
            name='nice_to_have',
            field=core.fields.LinesField(blank=True, default=list, help_text='One per line.'),
        ),
        migrations.AlterField(
            model_name='jobopening',
            name='responsibilities',
            field=core.fields.LinesField(default=list, help_text='One per line. At least 3.', min_items=3, verbose_name="what they'll do"),
        ),
        migrations.AlterField(
            model_name='jobopening',
            name='slug',
            field=models.SlugField(blank=True, help_text='Filled from the title if empty. Changing it later breaks shared links.', max_length=160, unique=True, verbose_name='page address'),
        ),
        migrations.AlterField(
            model_name='jobopening',
            name='summary',
            field=models.TextField(help_text='Two sentences on what this person will do.', max_length=400),
        ),
        migrations.AlterField(
            model_name='jobopening',
            name='title',
            field=models.CharField(help_text='The job name only. Leave out location, dates and salary.', max_length=100),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='department',
            field=models.ForeignKey(null=True, on_delete=django.db.models.deletion.PROTECT, related_name='jobs', to='careers.department'),
        ),
        migrations.AddField(
            model_name='jobopening',
            name='office',
            field=models.ForeignKey(blank=True, help_text='Needed unless the job is always remote.', null=True, on_delete=django.db.models.deletion.PROTECT, related_name='jobs', to='careers.office'),
        ),
    ]
