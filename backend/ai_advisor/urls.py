from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AIAdvisorViewSet, AIValidationViewSet, ConflictDetectionViewSet,
    BudgetTemplateViewSet, ComplianceRuleViewSet, GetAdviceView, ValidateContentView
)

router = DefaultRouter()
router.register(r'advisors', AIAdvisorViewSet)
router.register(r'validations', AIValidationViewSet)
router.register(r'conflicts', ConflictDetectionViewSet)
router.register(r'budget-templates', BudgetTemplateViewSet)
router.register(r'compliance-rules', ComplianceRuleViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('get-advice/', GetAdviceView.as_view(), name='get_advice'),
    path('validate-content/', ValidateContentView.as_view(), name='validate_content'),
]
