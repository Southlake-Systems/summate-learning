import core.fields
import core.live_text
import core.previews
import django.core.validators
import django.db.models.deletion
import wagtail.models.preview
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0003_new_fields'),
        ('sitecontent', '0002_keep_old_columns'),
        ('wagtailcore', '0098_apitoken'),
    ]

    operations = [
        migrations.CreateModel(
            name='AnnouncementBanner',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('live', models.BooleanField(default=True, editable=False, verbose_name='live')),
                ('has_unpublished_changes', models.BooleanField(default=False, editable=False, verbose_name='has unpublished changes')),
                ('first_published_at', models.DateTimeField(blank=True, db_index=True, null=True, verbose_name='first published at')),
                ('last_published_at', models.DateTimeField(editable=False, null=True, verbose_name='last published at')),
                ('go_live_at', models.DateTimeField(blank=True, null=True, verbose_name='go live date/time')),
                ('expire_at', models.DateTimeField(blank=True, null=True, verbose_name='expiry date/time')),
                ('expired', models.BooleanField(default=False, editable=False, verbose_name='expired')),
                ('name', models.CharField(help_text='Not shown on the website.', max_length=80, verbose_name='name for the team')),
                ('button_label', models.CharField(max_length=28, verbose_name='button text')),
                ('button_action', models.CharField(choices=[('apply', 'Apply for a course'), ('page', 'Open a page on this website'), ('whatsapp', 'Start a WhatsApp chat'), ('link', 'Open another website')], default='apply', max_length=16, verbose_name='the button will')),
                ('page', models.CharField(blank=True, choices=[('/courses', 'Courses'), ('/about', 'About'), ('/faculty', 'Faculty and mentors'), ('/circle', 'Summate Circle'), ('/careers', 'Careers'), ('/blogs', 'Blog'), ('/faq', 'FAQ'), ('/contact', 'Contact')], max_length=40)),
                ('link', models.URLField(blank=True, max_length=500, verbose_name='website address')),
                ('priority', models.PositiveSmallIntegerField(default=10, help_text='When several banners are live, the highest number shows. The newest wins a tie.')),
                ('is_fallback', models.BooleanField(default=False, help_text='Shows only when no other banner is live.', verbose_name='use as fallback')),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('message', models.CharField(help_text='Longer messages are cut off on phones. You can use {batch}, {start_date}, {start_date_short}, {last_day}, {seats}, {phone}.', max_length=110, validators=[core.live_text.validate_live_text])),
                ('course', models.ForeignKey(blank=True, help_text="Live details like {start_date} come from this course's next batch. If the button applies for it, the banner comes down when applications close.", null=True, on_delete=django.db.models.deletion.PROTECT, related_name='+', to='courses.course')),
                ('latest_revision', models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='latest revision')),
                ('live_revision', models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='live revision')),
            ],
            options={
                'verbose_name': 'announcement bar',
                'ordering': ['-live', 'is_fallback', '-priority', '-last_published_at'],
                'abstract': False,
            },
            bases=(core.previews.WebsitePreview, wagtail.models.preview.PreviewableMixin, models.Model),
        ),
        migrations.CreateModel(
            name='PromoBanner',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('live', models.BooleanField(default=True, editable=False, verbose_name='live')),
                ('has_unpublished_changes', models.BooleanField(default=False, editable=False, verbose_name='has unpublished changes')),
                ('first_published_at', models.DateTimeField(blank=True, db_index=True, null=True, verbose_name='first published at')),
                ('last_published_at', models.DateTimeField(editable=False, null=True, verbose_name='last published at')),
                ('go_live_at', models.DateTimeField(blank=True, null=True, verbose_name='go live date/time')),
                ('expire_at', models.DateTimeField(blank=True, null=True, verbose_name='expiry date/time')),
                ('expired', models.BooleanField(default=False, editable=False, verbose_name='expired')),
                ('name', models.CharField(help_text='Not shown on the website.', max_length=80, verbose_name='name for the team')),
                ('button_label', models.CharField(max_length=28, verbose_name='button text')),
                ('button_action', models.CharField(choices=[('apply', 'Apply for a course'), ('page', 'Open a page on this website'), ('whatsapp', 'Start a WhatsApp chat'), ('link', 'Open another website')], default='apply', max_length=16, verbose_name='the button will')),
                ('page', models.CharField(blank=True, choices=[('/courses', 'Courses'), ('/about', 'About'), ('/faculty', 'Faculty and mentors'), ('/circle', 'Summate Circle'), ('/careers', 'Careers'), ('/blogs', 'Blog'), ('/faq', 'FAQ'), ('/contact', 'Contact')], max_length=40)),
                ('link', models.URLField(blank=True, max_length=500, verbose_name='website address')),
                ('priority', models.PositiveSmallIntegerField(default=10, help_text='When several banners are live, the highest number shows. The newest wins a tie.')),
                ('is_fallback', models.BooleanField(default=False, help_text='Shows only when no other banner is live.', verbose_name='use as fallback')),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('kicker', models.CharField(blank=True, max_length=40, verbose_name='small heading')),
                ('title', models.CharField(max_length=80, validators=[core.live_text.validate_live_text])),
                ('body', models.TextField(blank=True, help_text='You can use {batch}, {start_date}, {start_date_short}, {last_day}, {seats}, {phone}.', max_length=240, validators=[core.live_text.validate_live_text], verbose_name='text')),
                ('course', models.ForeignKey(blank=True, help_text="Live details like {start_date} come from this course's next batch. If the button applies for it, the banner comes down when applications close.", null=True, on_delete=django.db.models.deletion.PROTECT, related_name='+', to='courses.course')),
                ('latest_revision', models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='latest revision')),
                ('live_revision', models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='live revision')),
            ],
            options={
                'verbose_name': 'home page promo',
                'ordering': ['-live', 'is_fallback', '-priority', '-last_published_at'],
                'abstract': False,
            },
            bases=(core.previews.WebsitePreview, wagtail.models.preview.PreviewableMixin, models.Model),
        ),
        migrations.AlterModelOptions(
            name='sitesetting',
            options={'verbose_name': 'site settings'},
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='address_line_1',
            field=models.CharField(default='', max_length=160, verbose_name='building and suite'),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='address_line_2',
            field=models.CharField(blank=True, max_length=160, verbose_name='street'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='apply_url',
            field=models.URLField(default='', help_text='Every Apply button opens this, unless a course has its own form.', max_length=600, verbose_name='application form'),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='area',
            field=models.CharField(blank=True, max_length=80),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='circle_url',
            field=models.URLField(blank=True, max_length=600, verbose_name='Summate Circle form'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='city',
            field=models.CharField(default='', max_length=80),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='facebook',
            field=models.URLField(blank=True, verbose_name='Facebook'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='fee_note',
            field=models.CharField(blank=True, help_text='Beside the fee details button on course pages. You can use {batch}, {start_date}, {start_date_short}, {last_day}, {seats}, {phone}.', max_length=200, validators=[core.live_text.validate_live_text]),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='instagram',
            field=models.URLField(blank=True, verbose_name='Instagram'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='linkedin',
            field=models.URLField(blank=True, verbose_name='LinkedIn'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='postal_code',
            field=models.CharField(default='', max_length=6, validators=[django.core.validators.RegexValidator('^\\d{6}$', 'Enter the 6 digits.')], verbose_name='PIN code'),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='state',
            field=models.CharField(default='', max_length=80),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='threads',
            field=models.URLField(blank=True, verbose_name='Threads'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='waitlist_url',
            field=models.URLField(blank=True, help_text='Used when a batch is full. WhatsApp is used if empty.', max_length=600, verbose_name='waitlist form'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='whatsapp',
            field=models.CharField(blank=True, help_text='Uses the phone number if empty.', max_length=40, validators=[django.core.validators.RegexValidator('^\\+\\d[\\d ]{8,16}$', 'Start with the country code, such as +91 92928 38222.')], verbose_name='WhatsApp number'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='x',
            field=models.URLField(blank=True, verbose_name='X'),
        ),
        migrations.AddField(
            model_name='sitesetting',
            name='youtube',
            field=models.URLField(blank=True, verbose_name='YouTube'),
        ),
        migrations.AlterField(
            model_name='sitesetting',
            name='careers_email',
            field=models.EmailField(help_text='Job applications are sent here.', max_length=254),
        ),
        migrations.AlterField(
            model_name='sitesetting',
            name='email',
            field=models.EmailField(max_length=254, verbose_name='general email'),
        ),
        migrations.AlterField(
            model_name='sitesetting',
            name='legal_name',
            field=models.CharField(help_text='In the footer, legal pages and job listings.', max_length=160),
        ),
        migrations.AlterField(
            model_name='sitesetting',
            name='phone',
            field=models.CharField(max_length=40, validators=[django.core.validators.RegexValidator('^\\+\\d[\\d ]{8,16}$', 'Start with the country code, such as +91 92928 38222.')]),
        ),
        migrations.AlterField(
            model_name='sitesetting',
            name='regions',
            field=core.fields.LinesField(default=list, help_text='One per line. Tells search engines where you teach.', verbose_name='states served'),
        ),
    ]
