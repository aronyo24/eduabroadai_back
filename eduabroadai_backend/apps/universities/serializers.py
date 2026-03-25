from rest_framework import serializers
from .models import University, Course


class CourseSerializer(serializers.ModelSerializer):
    university_id = serializers.SerializerMethodField()
    university_name = serializers.CharField(source='university.name', read_only=True)
    logo = serializers.SerializerMethodField()
    program_name = serializers.CharField(source='name')
    duration_years = serializers.FloatField(read_only=True)
    duration_months = serializers.FloatField(read_only=True)
    tuition_usd = serializers.FloatField()

    class Meta:
        model = Course
        fields = [
            'id',
            'course_id',
            'program_name',
            'program_type',
            'university_id',
            'university_name',
            'degree',
            'duration_years',
            'duration_months',
            'tuition_usd',
            'ielts',
            'toefl',
            'duolingo',
            'website_url',
            'logo',
        ]

    def get_university_id(self, obj):
        return obj.university.id

    def get_logo(self, obj):
        return obj.university.logo_url


class UniversitySerializer(serializers.ModelSerializer):
    logo = serializers.CharField(source='logo_url')
    total_courses = serializers.SerializerMethodField()
    courses = CourseSerializer(many=True, read_only=True)

    class Meta:
        model = University
        fields = ['id', 'name', 'country', 'city', 'logo', 'website_url', 'total_courses', 'courses']

    def get_total_courses(self, obj):
        return obj.courses.count()


class UniversityListSerializer(serializers.ModelSerializer):
    """Simple serializer for list views"""
    logo = serializers.CharField(source='logo_url')
    total_courses = serializers.SerializerMethodField()

    class Meta:
        model = University
        fields = ['id', 'name', 'country', 'city', 'logo', 'total_courses']

    def get_total_courses(self, obj):
        return obj.courses.count()
