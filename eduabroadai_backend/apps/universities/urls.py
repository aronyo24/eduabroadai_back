from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'universities', views.UniversityViewSet, basename='university')
router.register(r'courses', views.CourseViewSet, basename='course')

app_name = 'universities'

urlpatterns = [
    path('api/', views.api_root, name='api-root'),
    path('api/', include(router.urls)),
]
