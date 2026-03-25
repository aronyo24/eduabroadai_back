from rest_framework import viewsets, filters
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import University, Course
from .serializers import UniversitySerializer, CourseSerializer, UniversityListSerializer


class UniversityViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API viewset for University model.
    Provides list and detail views for universities.
    """
    queryset = University.objects.all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'country', 'city']
    ordering_fields = ['name', 'country']
    ordering = ['name']

    def get_serializer_class(self):
        if self.action == 'list':
            return UniversityListSerializer
        return UniversitySerializer


class CourseViewSet(viewsets.ReadOnlyModelViewSet):
    """
    API viewset for Course model.
    Provides list and detail views for courses with filtering.
    """
    queryset = Course.objects.all().select_related('university')
    serializer_class = CourseSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'program_type', 'degree', 'university__name', 'university__country']
    ordering_fields = ['name', 'tuition_usd', 'duration_years']
    ordering = ['name']

    def get_queryset(self):
        queryset = Course.objects.all().select_related('university')
        
        # Filter by university if provided
        university_id = self.request.query_params.get('university', None)
        if university_id:
            queryset = queryset.filter(university_id=university_id)
        
        # Filter by country if provided
        country = self.request.query_params.get('country', None)
        if country:
            queryset = queryset.filter(university__country__iexact=country)
        
        return queryset


@api_view(['GET'])
def api_root(request):
    """API root endpoint with available endpoints"""
    return Response({
        'message': 'EduAbroad API',
        'version': '1.0',
        'endpoints': {
            'universities': '/api/universities/',
            'courses': '/api/courses/',
        }
    })
