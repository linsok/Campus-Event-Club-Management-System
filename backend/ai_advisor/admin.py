from django.contrib import admin
from .models import (
    AIAdvisor, AIValidation, ConflictDetection, 
    BudgetTemplate, ComplianceRule
)


@admin.register(AIAdvisor)
class AIAdvisorAdmin(admin.ModelAdmin):
    list_display = ['advisor_type', 'user', 'status', 'compliance_score', 'created_at']
    list_filter = ['advisor_type', 'status', 'created_at']
    search_fields = ['user__email']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(AIValidation)
class AIValidationAdmin(admin.ModelAdmin):
    list_display = ['validation_type', 'user', 'status', 'confidence_score', 'created_at']
    list_filter = ['validation_type', 'status', 'created_at']
    search_fields = ['user__email']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(ConflictDetection)
class ConflictDetectionAdmin(admin.ModelAdmin):
    list_display = ['conflict_type', 'severity', 'event', 'is_resolved', 'created_at']
    list_filter = ['conflict_type', 'severity', 'is_resolved', 'created_at']
    search_fields = ['event__title', 'description']
    readonly_fields = ['created_at']


@admin.register(BudgetTemplate)
class BudgetTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'template_type', 'total_budget_estimate', 'usage_count', 'is_active']
    list_filter = ['template_type', 'is_active']
    search_fields = ['name', 'description']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(ComplianceRule)
class ComplianceRuleAdmin(admin.ModelAdmin):
    list_display = ['name', 'rule_type', 'severity', 'is_active', 'ai_checkable']
    list_filter = ['rule_type', 'severity', 'is_active', 'ai_checkable']
    search_fields = ['name', 'description']
    readonly_fields = ['created_at', 'updated_at']
