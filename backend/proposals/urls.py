from django.urls import path
from . import views

urlpatterns = [
    # AI Analysis
    path('ai-analysis/', views.AIAnalysisCreateView.as_view(), name='ai-analysis-create'),
    
    # Templates
    path('templates/', views.ProposalTemplateListView.as_view(), name='proposal-template-list'),
    
    # Feedback
    path('feedback/<str:proposal_type>/<int:proposal_id>/', views.ProposalFeedbackListView.as_view(), name='proposal-feedback-list'),
    path('feedback/<int:feedback_id>/resolve/', views.ResolveFeedbackView.as_view(), name='resolve-feedback'),
]