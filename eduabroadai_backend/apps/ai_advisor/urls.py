from django.urls import path
from .views import ResumeAnalysisView, AIAdvisorChatView, UniversityRecommendationView

app_name = "ai_advisor"

urlpatterns = [
    path("api/analyze-resume/", ResumeAnalysisView.as_view(), name="analyze-resume"),
    path("api/advisor-chat/", AIAdvisorChatView.as_view(), name="advisor-chat"),
    path("api/recommend-universities/", UniversityRecommendationView.as_view(), name="recommend-universities"),
]
