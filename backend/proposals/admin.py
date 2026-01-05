from django.contrib import admin
from .models import AIAnalysis, ProposalTemplate, ProposalFeedback

@admin.register(AIAnalysis)
class AIAnalysisAdmin(admin.ModelAdmin):
    list_display = ('analysis_type', 'status', 'completeness_score', 'overall_score', 'created_by', 'created_at')
    list_filter = ('analysis_type', 'status')
    search_fields = ('input_data', 'created_by__username')
    readonly_fields = ('created_at', 'completed_at')

@admin.register(ProposalTemplate)
class ProposalTemplateAdmin(admin.ModelAdmin):
    list_display = ('name', 'template_type', 'is_default', 'version', 'created_by')
    list_filter = ('template_type', 'is_default')
    search_fields = ('name', 'description', 'content')
    readonly_fields = ('created_at', 'updated_at')

@admin.register(ProposalFeedback)
class ProposalFeedbackAdmin(admin.ModelAdmin):
    list_display = ('proposal_type', 'proposal_id', 'feedback_type', 'field_name', 'priority', 'is_resolved')
    list_filter = ('feedback_type', 'proposal_type', 'priority', 'is_resolved')
    search_fields = ('field_name', 'current_value', 'suggested_value', 'reason')
    readonly_fields = ('created_at', 'resolved_at')