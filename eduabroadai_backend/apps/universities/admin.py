from django.contrib import admin
from import_export import resources, fields
from import_export.widgets import ForeignKeyWidget
from import_export.admin import ImportExportModelAdmin, ImportExportActionModelAdmin
from .models import University, Course

class UniversityResource(resources.ModelResource):
    name = fields.Field(attribute='name', column_name='university')
    country = fields.Field(attribute='country', column_name='country')
    city = fields.Field(attribute='city', column_name='city')
    logo_url = fields.Field(attribute='logo_url', column_name='logo_url')
    website_url = fields.Field(attribute='website_url', column_name='website_url')

    class Meta:
        model = University
        import_id_fields = ('name',)
        fields = ('name', 'country', 'city', 'logo_url', 'website_url')

    def before_import_row(self, row, **kwargs):
        # Trim whitespace and handle empty URLs
        # Note: 'university' is the column name mapped to 'name' attribute
        for key in ['university', 'country', 'city', 'logo_url', 'website_url']:
            if key in row and isinstance(row[key], str):
                row[key] = row[key].strip()
                if key in ['logo_url', 'website_url'] and not row[key]:
                    row[key] = None

@admin.register(University)
class UniversityAdmin(ImportExportActionModelAdmin):
    resource_class = UniversityResource
    list_display = ('name', 'country', 'city')
    search_fields = ('name', 'country', 'city')

class CourseResource(resources.ModelResource):
    university = fields.Field(
        column_name='university',
        attribute='university',
        widget=ForeignKeyWidget(University, 'name'))
    name = fields.Field(attribute='name', column_name='course_name')

    class Meta:
        model = Course
        # Use 'name' (which is mapped to 'course_name' column) as the ID field.
        # This prevents the KeyError('id') or KeyError('course_id') if those are missing.
        import_id_fields = ('name', 'university') 
        fields = (
            'course_id', 'university', 'name', 'program_type', 'degree',
            'duration', 'duration_months', 'duration_years', 'tuition_usd',
            'ielts', 'toefl', 'duolingo', 'website_url'
        )

    def before_import_row(self, row, **kwargs):
        # Trim whitespace and handle data cleaning
        for key in list(row.keys()):
            if isinstance(row[key], str):
                row[key] = row[key].strip()
        
        # 1. Ensure University exists so ForeignKeyWidget doesn't fail
        uni_name = row.get('university')
        if uni_name:
            University.objects.get_or_create(
                name=uni_name,
                defaults={
                    'country': row.get('country', 'Unknown'),
                    'city': row.get('city', 'Unknown'),
                    'logo_url': row.get('logo_url'),
                }
            )

        # 2. Clean numeric fields
        numeric_fields = ['tuition_usd', 'ielts', 'toefl', 'duolingo', 'duration_months', 'duration_years']
        for field in numeric_fields:
            if field in row and row[field]:
                if isinstance(row[field], str):
                    val = row[field].replace('$', '').replace(',', '').strip()
                    row[field] = val if val else None
        
        # 3. Handle empty URLs
        if 'website_url' in row and not row['website_url']:
            row['website_url'] = None

@admin.register(Course)
class CourseAdmin(ImportExportActionModelAdmin):
    resource_class = CourseResource
    list_display = ('name', 'university', 'degree', 'country_display')
    list_filter = ('program_type', 'university__country')
    search_fields = ('name', 'university__name', 'degree')

    def country_display(self, obj):
        return obj.university.country
    country_display.short_description = 'Country'
