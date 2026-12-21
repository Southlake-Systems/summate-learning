import core.fields
import core.live_text
import django.db.models.deletion
import modelcluster.fields
import wagtail.fields
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('courses', '0002_keep_old_columns'),
        ('wagtailcore', '0098_apitoken'),
    ]

    operations = [
        migrations.CreateModel(
            name='CourseCategory',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('name', models.CharField(max_length=80, unique=True)),
            ],
            options={
                'verbose_name': 'course category',
                'verbose_name_plural': 'course categories',
                'ordering': ['name'],
            },
        ),
        migrations.CreateModel(
            name='CourseDelivery',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('sort_order', models.IntegerField(blank=True, editable=False, null=True)),
                ('mode', models.CharField(choices=[('offline', 'Offline (Kochi)'), ('online', 'Online (live classes)')], max_length=16)),
                ('weeks', models.PositiveSmallIntegerField()),
                ('pace', models.CharField(blank=True, help_text='Added after the weeks, such as “full-time”.', max_length=40)),
                ('points', core.fields.LinesField(blank=True, default=list, help_text='Days, times and who it suits. One per line.')),
                ('recommended', models.BooleanField(default=False, help_text='Outlines this card on the course page.')),
            ],
            options={
                'ordering': ['sort_order'],
                'abstract': False,
            },
        ),
        migrations.AlterModelOptions(
            name='course',
            options={'ordering': ['-flagship', 'sort_order', 'id']},
        ),
        migrations.AlterModelOptions(
            name='coursebatch',
            options={'ordering': ['start_date', 'course__sort_order', 'mode', 'id'], 'verbose_name': 'batch', 'verbose_name_plural': 'batches'},
        ),
        migrations.AddField(
            model_name='course',
            name='alternative',
            field=models.CharField(blank=True, help_text='One line beside the title, such as “Take it on its own, or as part of FDE.”', max_length=160, verbose_name='other ways to take it'),
        ),
        migrations.AddField(
            model_name='course',
            name='apply_url',
            field=models.URLField(blank=True, help_text='Only if this course has its own form. Otherwise the form in Site settings is used.', max_length=600, verbose_name='application form'),
        ),
        migrations.AddField(
            model_name='course',
            name='batches_intro',
            field=models.TextField(blank=True, help_text='Above the offline and online cards.', verbose_name='batches introduction'),
        ),
        migrations.AddField(
            model_name='course',
            name='batches_note',
            field=models.CharField(blank=True, help_text='Small print under the cards.', max_length=200, verbose_name='batches note'),
        ),
        migrations.AddField(
            model_name='course',
            name='content',
            field=wagtail.fields.StreamField([('glance', 1), ('outcomes', 3), ('role', 9), ('upsell', 11), ('freshers', 16), ('pathway', 26), ('phases', 32), ('syllabus', 41), ('week', 48), ('comparison', 54), ('tools', 56), ('steps', 58), ('faqs', 63)], blank=True, block_lookup={0: ('wagtail.blocks.TextBlock', (), {'label': 'Text', 'rows': 4}), 1: ('wagtail.blocks.StructBlock', [[('body', 0)]], {}), 2: ('courses.blocks.Lines', (), {'label': 'What learners leave with'}), 3: ('wagtail.blocks.StructBlock', [[('items', 2)]], {}), 4: ('wagtail.blocks.CharBlock', (), {'max_length': 100}), 5: ('wagtail.blocks.TextBlock', (), {'label': 'Text', 'rows': 3}), 6: ('courses.blocks.Lines', (), {'label': 'Roles after the course'}), 7: ('courses.blocks.Lines', (), {'label': 'Roles with experience'}), 8: ('wagtail.blocks.TextBlock', (), {'required': False, 'rows': 2}), 9: ('wagtail.blocks.StructBlock', [[('title', 4), ('body', 5), ('roles', 6), ('later', 7), ('note', 8)]], {}), 10: ('courses.blocks.Lines', (), {}), 11: ('wagtail.blocks.StructBlock', [[('title', 4), ('points', 10)]], {}), 12: ('wagtail.blocks.TextBlock', (), {'label': 'Introduction', 'rows': 3}), 13: ('wagtail.blocks.TextBlock', (), {'label': 'Roles paragraph', 'rows': 3}), 14: ('wagtail.blocks.TextBlock', (), {'label': 'What sets them apart', 'rows': 3}), 15: ('courses.blocks.Lines', (), {'label': 'Path', 'rows': 3}), 16: ('wagtail.blocks.StructBlock', [[('title', 4), ('intro', 12), ('roles', 13), ('edge', 14), ('path', 15)]], {}), 17: ('wagtail.blocks.TextBlock', (), {'label': 'Introduction', 'rows': 2}), 18: ('wagtail.blocks.CharBlock', (), {'label': 'Length or label', 'max_length': 40}), 19: ('wagtail.blocks.CharBlock', (), {'max_length': 80}), 20: ('wagtail.blocks.TextBlock', (), {'label': 'Text', 'rows': 2}), 21: ('wagtail.blocks.ChoiceBlock', [], {'choices': [('solo', 'Can be taken on its own'), ('part', 'Only part of a larger course'), ('total', 'The whole program')]}), 22: ('wagtail.blocks.BooleanBlock', (), {'label': 'This is the course on this page', 'required': False}), 23: ('wagtail.blocks.StructBlock', [[('weeks', 18), ('title', 19), ('body', 20), ('kind', 21), ('here', 22)]], {}), 24: ('wagtail.blocks.ListBlock', (23,), {'label': 'Steps'}), 25: ('courses.blocks.Lines', (), {'required': False, 'rows': 3}), 26: ('wagtail.blocks.StructBlock', [[('title', 4), ('lede', 17), ('blocks_', 24), ('notes', 25)]], {}), 27: ('wagtail.blocks.CharBlock', (), {'help_text': 'For example: Weeks 1–3', 'max_length': 40}), 28: ('wagtail.blocks.CharBlock', (), {'max_length': 160}), 29: ('courses.blocks.Lines', (), {'rows': 3}), 30: ('wagtail.blocks.StructBlock', [[('name', 19), ('weeks', 27), ('summary', 28), ('points', 29)]], {}), 31: ('wagtail.blocks.ListBlock', (30,), {'label': 'Phases'}), 32: ('wagtail.blocks.StructBlock', [[('title', 4), ('lede', 17), ('items', 31)]], {}), 33: ('wagtail.blocks.CharBlock', (), {'default': 'Topics', 'max_length': 40}), 34: ('wagtail.blocks.CharBlock', (), {'label': 'Second track heading', 'max_length': 40, 'required': False}), 35: ('wagtail.blocks.CharBlock', (), {'max_length': 20}), 36: ('wagtail.blocks.TextBlock', (), {'rows': 2}), 37: ('wagtail.blocks.TextBlock', (), {'help_text': 'Only for courses with two tracks.', 'required': False, 'rows': 2}), 38: ('wagtail.blocks.TextBlock', (), {'label': "You'll deliver", 'rows': 2}), 39: ('wagtail.blocks.StructBlock', [[('week', 35), ('topics', 36), ('second_track', 37), ('deliverable', 38)]], {}), 40: ('wagtail.blocks.ListBlock', (39,), {'collapsed': True, 'label': 'Weeks'}), 41: ('wagtail.blocks.StructBlock', [[('topics_heading', 33), ('second_heading', 34), ('rows', 40)]], {}), 42: ('wagtail.blocks.CharBlock', (), {'help_text': 'For example: Offline batch', 'label': 'Batch type', 'max_length': 40}), 43: ('wagtail.blocks.CharBlock', (), {'max_length': 120}), 44: ('wagtail.blocks.StructBlock', [[('title', 43), ('body', 20)]], {}), 45: ('wagtail.blocks.ListBlock', (44,), {'label': 'Parts of the week'}), 46: ('wagtail.blocks.StructBlock', [[('mode', 42), ('items', 45)]], {}), 47: ('wagtail.blocks.ListBlock', (46,), {'label': 'Batch types'}), 48: ('wagtail.blocks.StructBlock', [[('patterns', 47)]], {}), 49: ('wagtail.blocks.CharBlock', (), {'max_length': 60}), 50: ('wagtail.blocks.CharBlock', (), {'label': 'Most courses', 'max_length': 160}), 51: ('wagtail.blocks.CharBlock', (), {'label': 'Summate', 'max_length': 160}), 52: ('wagtail.blocks.StructBlock', [[('area', 49), ('traditional', 50), ('batch', 51)]], {}), 53: ('wagtail.blocks.ListBlock', (52,), {}), 54: ('wagtail.blocks.StructBlock', [[('rows', 53)]], {}), 55: ('courses.blocks.Lines', (), {'label': 'Tools', 'rows': 8}), 56: ('wagtail.blocks.StructBlock', [[('items', 55)]], {}), 57: ('wagtail.blocks.ListBlock', (44,), {'label': 'Steps'}), 58: ('wagtail.blocks.StructBlock', [[('items', 57)]], {}), 59: ('wagtail.blocks.CharBlock', (), {'label': 'Question', 'max_length': 200}), 60: ('wagtail.blocks.TextBlock', (), {'label': 'Answer', 'rows': 3}), 61: ('wagtail.blocks.StructBlock', [[('q', 59), ('a', 60)]], {}), 62: ('wagtail.blocks.ListBlock', (61,), {'collapsed': True, 'label': 'Questions'}), 63: ('wagtail.blocks.StructBlock', [[('items', 62)]], {})}, help_text='A course without sections is listed, but has no page of its own. You can use {batch}, {start_date}, {start_date_short}, {last_day}, {seats}, {phone}.', verbose_name='page sections'),
        ),
        migrations.AddField(
            model_name='course',
            name='expire_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='expiry date/time'),
        ),
        migrations.AddField(
            model_name='course',
            name='expired',
            field=models.BooleanField(default=False, editable=False, verbose_name='expired'),
        ),
        migrations.AddField(
            model_name='course',
            name='fee_note',
            field=models.CharField(blank=True, help_text='Only if this course is different. Otherwise the note in Site settings is used. You can use {batch}, {start_date}, {start_date_short}, {last_day}, {seats}, {phone}.', max_length=200, validators=[core.live_text.validate_live_text]),
        ),
        migrations.AddField(
            model_name='course',
            name='first_published_at',
            field=models.DateTimeField(blank=True, db_index=True, null=True, verbose_name='first published at'),
        ),
        migrations.AddField(
            model_name='course',
            name='go_live_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='go live date/time'),
        ),
        migrations.AddField(
            model_name='course',
            name='has_unpublished_changes',
            field=models.BooleanField(default=False, editable=False, verbose_name='has unpublished changes'),
        ),
        migrations.AddField(
            model_name='course',
            name='last_published_at',
            field=models.DateTimeField(editable=False, null=True, verbose_name='last published at'),
        ),
        migrations.AddField(
            model_name='course',
            name='latest_revision',
            field=models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='latest revision'),
        ),
        migrations.AddField(
            model_name='course',
            name='lede',
            field=models.TextField(blank=True, help_text='Under the title on the course page. Uses the summary if empty.', max_length=300, verbose_name='introduction'),
        ),
        migrations.AddField(
            model_name='course',
            name='live',
            field=models.BooleanField(default=True, editable=False, verbose_name='live'),
        ),
        migrations.AddField(
            model_name='course',
            name='live_revision',
            field=models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='live revision'),
        ),
        migrations.AddField(
            model_name='course',
            name='theme',
            field=models.CharField(choices=[('amber', 'Amber'), ('teal', 'Teal'), ('mint', 'Mint'), ('coral', 'Coral')], default='teal', help_text='Colours of the course card.', max_length=16),
        ),
        migrations.AddField(
            model_name='course',
            name='waitlist_url',
            field=models.URLField(blank=True, help_text='Only if this course has its own form. Otherwise the form in Site settings is used.', max_length=600, verbose_name='waitlist form'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='applications_close_on',
            field=models.DateField(blank=True, help_text='The day before the start date if empty.', null=True, verbose_name='last day to apply'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='applications_open_on',
            field=models.DateField(blank=True, help_text='Opens as soon as the batch is published if empty.', null=True, verbose_name='applications open'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='applications_paused',
            field=models.BooleanField(default=False, help_text='Stops applications now, whatever the dates say.', verbose_name='pause applications'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='cancelled',
            field=models.BooleanField(default=False, help_text='Removes it from the website and keeps the record.'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='expire_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='expiry date/time'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='expired',
            field=models.BooleanField(default=False, editable=False, verbose_name='expired'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='first_published_at',
            field=models.DateTimeField(blank=True, db_index=True, null=True, verbose_name='first published at'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='go_live_at',
            field=models.DateTimeField(blank=True, null=True, verbose_name='go live date/time'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='has_unpublished_changes',
            field=models.BooleanField(default=False, editable=False, verbose_name='has unpublished changes'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='last_published_at',
            field=models.DateTimeField(editable=False, null=True, verbose_name='last published at'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='latest_revision',
            field=models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='latest revision'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='live',
            field=models.BooleanField(default=True, editable=False, verbose_name='live'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='live_revision',
            field=models.ForeignKey(blank=True, editable=False, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name='+', to='wagtailcore.revision', verbose_name='live revision'),
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='mode',
            field=models.CharField(choices=[('offline', 'Offline (Kochi)'), ('online', 'Online (live classes)')], default='', max_length=16, verbose_name='taught'),
            preserve_default=False,
        ),
        migrations.AddField(
            model_name='coursebatch',
            name='seats_confirmed',
            field=models.PositiveSmallIntegerField(default=0, help_text='Update this as people enrol. Not shown on the website. When every seat is taken, Apply becomes Join the waitlist.', verbose_name='seats taken'),
        ),
        migrations.AlterField(
            model_name='course',
            name='flagship',
            field=models.BooleanField(default=False, help_text='Shown first and largest. Only one course can be the flagship.'),
        ),
        migrations.AlterField(
            model_name='course',
            name='home_text',
            field=models.CharField(blank=True, help_text='On the home page when this is the flagship. Uses the summary if empty.', max_length=200, verbose_name='home page text'),
        ),
        migrations.AlterField(
            model_name='course',
            name='seo_description',
            field=models.TextField(blank=True, help_text='Uses the summary if empty. You can use {batch}, {start_date}, {start_date_short}, {last_day}, {seats}, {phone}.', max_length=300, validators=[core.live_text.validate_live_text], verbose_name='search description'),
        ),
        migrations.AlterField(
            model_name='course',
            name='seo_title',
            field=models.CharField(blank=True, help_text='Uses the course title if empty.', max_length=70, verbose_name='search title'),
        ),
        migrations.AlterField(
            model_name='course',
            name='short_title',
            field=models.CharField(help_text='Used in menus, where space is tight.', max_length=24, verbose_name='short name'),
        ),
        migrations.AlterField(
            model_name='course',
            name='skills',
            field=core.fields.LinesField(default=list, help_text='One per line, 3 to 8.', max_items=8, min_items=3),
        ),
        migrations.AlterField(
            model_name='course',
            name='slug',
            field=models.SlugField(blank=True, help_text="The end of the page's link. Filled from the title if empty. Changing it later breaks shared links.", max_length=160, unique=True, verbose_name='page address'),
        ),
        migrations.AlterField(
            model_name='course',
            name='sort_order',
            field=models.PositiveIntegerField(default=0, help_text='Lower numbers come first.', verbose_name='position'),
        ),
        migrations.AlterField(
            model_name='course',
            name='tagline',
            field=models.CharField(help_text='On course cards, and in search results unless you set another.', max_length=160, verbose_name='summary'),
        ),
        migrations.AlterField(
            model_name='course',
            name='title',
            field=models.CharField(help_text='Shown at the top of the course page and on cards.', max_length=80),
        ),
        migrations.AlterField(
            model_name='coursebatch',
            name='course',
            field=models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name='batches', to='courses.course'),
        ),
        migrations.AlterField(
            model_name='coursebatch',
            name='end_date',
            field=models.DateField(blank=True, help_text='Worked out from the course length if empty.', null=True),
        ),
        migrations.AlterField(
            model_name='coursebatch',
            name='internal_note',
            field=models.TextField(blank=True, help_text='Never shown on the website.', verbose_name='note for the team'),
        ),
        migrations.AlterField(
            model_name='coursebatch',
            name='name',
            field=models.CharField(help_text='Shown on the website, such as “Batch 2”.', max_length=40),
        ),
        migrations.AlterField(
            model_name='coursebatch',
            name='seats_total',
            field=models.PositiveSmallIntegerField(default=30, help_text='Shown on the website.', verbose_name='seats'),
        ),
        migrations.AddField(
            model_name='course',
            name='category',
            field=models.ForeignKey(help_text='Shown above the title on course cards.', null=True, on_delete=django.db.models.deletion.PROTECT, related_name='courses', to='courses.coursecategory'),
        ),
        migrations.AddField(
            model_name='coursedelivery',
            name='course',
            field=modelcluster.fields.ParentalKey(on_delete=django.db.models.deletion.CASCADE, related_name='deliveries', to='courses.course'),
        ),
    ]
