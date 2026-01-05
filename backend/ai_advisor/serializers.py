from rest_framework import serializers
from .models import (
    AIAdvisor, AIValidation, ConflictDetection, 
    BudgetTemplate, ComplianceRule
)

class AIAdvisorSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    
    class Meta:
        model = AIAdvisor
        fields = [
            'id', 'advisor_type', 'user', 'event', 'club', 'input_data',
            'status', 'suggestions', 'warnings', 'compliance_score',
            'missing_fields', 'recommendations', 'processing_time',
            'error_message', 'created_at', 'updated_at',
            'user_name', 'event_title', 'club_name'
        ]
        read_only_fields = [
            'id', 'user', 'status', 'suggestions', 'warnings',
            'compliance_score', 'missing_fields', 'recommendations',
            'processing_time', 'error_message', 'created_at', 'updated_at'
        ]

class AIValidationSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    
    class Meta:
        model = AIValidation
        fields = [
            'id', 'validation_type', 'user', 'file', 'text_content',
            'file_type', 'file_size', 'status', 'confidence_score',
            'issues_found', 'recommendations', 'is_appropriate',
            'is_relevant', 'is_authentic', 'quality_score',
            'processing_time', 'error_message', 'created_at', 'updated_at',
            'user_name'
        ]
        read_only_fields = [
            'id', 'user', 'status', 'confidence_score', 'issues_found',
            'recommendations', 'is_appropriate', 'is_relevant',
            'is_authentic', 'quality_score', 'processing_time',
            'error_message', 'created_at', 'updated_at'
        ]

class ConflictDetectionSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)
    conflicting_event_title = serializers.CharField(source='conflicting_event.title', read_only=True)
    resolved_by_name = serializers.CharField(source='resolved_by.get_full_name', read_only=True)
    
    class Meta:
        model = ConflictDetection
        fields = [
            'id', 'conflict_type', 'severity', 'event', 'conflicting_event',
            'description', 'detected_by_ai', 'confidence_score',
            'is_resolved', 'resolution_notes', 'resolved_by', 'resolved_at',
            'created_at',
            'event_title', 'conflicting_event_title', 'resolved_by_name'
        ]
        read_only_fields = [
            'id', 'detected_by_ai', 'confidence_score', 'resolved_by',
            'resolved_at', 'created_at'
        ]

class BudgetTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BudgetTemplate
        fields = [
            'id', 'template_type', 'name', 'description',
            'total_budget_estimate', 'budget_categories',
            'recommended_allocations', 'cost_saving_tips',
            'risk_factors', 'alternative_suggestions',
            'usage_count', 'success_rate', 'is_active',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'usage_count', 'success_rate', 'created_at', 'updated_at'
        ]

class ComplianceRuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = ComplianceRule
        fields = [
            'id', 'rule_type', 'severity', 'name', 'description',
            'conditions', 'actions', 'is_active', 'ai_checkable',
            'check_pattern', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'created_at', 'updated_at'
        ]
