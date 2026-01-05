from django.db import models
from django.utils.translation import gettext_lazy as _
from accounts.models import User
from events.models import Event
from clubs.models import Club

class AIAdvisor(models.Model):
    """AI Advisor system for helping users with proposals and compliance"""
    
    ADVISOR_TYPE_CHOICES = (
        ('event', 'Event Advisor'),
        ('club', 'Club Advisor'),
        ('budget', 'Budget Advisor'),
        ('compliance', 'Compliance Advisor'),
        ('scheduling', 'Scheduling Advisor'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending Analysis'),
        ('analyzing', 'Analyzing'),
        ('completed', 'Analysis Complete'),
        ('failed', 'Analysis Failed'),
    )
    
    advisor_type = models.CharField(max_length=20, choices=ADVISOR_TYPE_CHOICES)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_advisories')
    
    # Related objects
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='ai_advisories', null=True, blank=True)
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='ai_advisories', null=True, blank=True)
    
    # Input data
    input_data = models.JSONField(default=dict, blank=True)
    
    # Analysis results
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    suggestions = models.JSONField(default=list, blank=True)
    warnings = models.JSONField(default=list, blank=True)
    compliance_score = models.IntegerField(default=0, help_text="0-100 score")
    missing_fields = models.JSONField(default=list, blank=True)
    recommendations = models.TextField(blank=True)
    
    # Processing info
    processing_time = models.FloatField(null=True, blank=True, help_text="Processing time in seconds")
    error_message = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['advisor_type', 'status']),
            models.Index(fields=['user']),
        ]
    
    def __str__(self):
        return f"{self.get_advisor_type_display()} - {self.user.username}"

class AIValidation(models.Model):
    """AI-powered validation for uploads and content"""
    
    VALIDATION_TYPE_CHOICES = (
        ('image', 'Image Validation'),
        ('document', 'Document Validation'),
        ('text', 'Text Validation'),
        ('payment_receipt', 'Payment Receipt Validation'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending Validation'),
        ('validating', 'Validating'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('flagged', 'Flagged for Review'),
    )
    
    validation_type = models.CharField(max_length=20, choices=VALIDATION_TYPE_CHOICES)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_validations')
    
    # File or content being validated
    file = models.FileField(upload_to='ai_validations/', null=True, blank=True)
    text_content = models.TextField(blank=True)
    file_type = models.CharField(max_length=50, blank=True)
    file_size = models.IntegerField(null=True, blank=True)
    
    # Validation results
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    confidence_score = models.FloatField(default=0.0, help_text="0-1 confidence score")
    issues_found = models.JSONField(default=list, blank=True)
    recommendations = models.TextField(blank=True)
    
    # Specific validations
    is_appropriate = models.BooleanField(null=True, blank=True)
    is_relevant = models.BooleanField(null=True, blank=True)
    is_authentic = models.BooleanField(null=True, blank=True)
    quality_score = models.FloatField(null=True, blank=True)
    
    # Processing info
    processing_time = models.FloatField(null=True, blank=True)
    error_message = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['validation_type', 'status']),
            models.Index(fields=['user']),
        ]
    
    def __str__(self):
        return f"{self.get_validation_type_display()} - {self.user.username}"

class ConflictDetection(models.Model):
    """AI-powered conflict detection for events and scheduling"""
    
    CONFLICT_TYPE_CHOICES = (
        ('schedule', 'Schedule Conflict'),
        ('venue', 'Venue Conflict'),
        ('capacity', 'Capacity Issue'),
        ('resource', 'Resource Conflict'),
        ('policy', 'Policy Violation'),
    )
    
    SEVERITY_CHOICES = (
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    )
    
    conflict_type = models.CharField(max_length=20, choices=CONFLICT_TYPE_CHOICES)
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES, default='medium')
    
    # Related objects
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='conflicts')
    conflicting_event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='conflicts_with', null=True, blank=True)
    
    # Conflict details
    description = models.TextField()
    detected_by_ai = models.BooleanField(default=True)
    confidence_score = models.FloatField(default=0.0)
    
    # Resolution
    is_resolved = models.BooleanField(default=False)
    resolution_notes = models.TextField(blank=True)
    resolved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='resolved_conflicts')
    resolved_at = models.DateTimeField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['conflict_type', 'severity']),
            models.Index(fields=['event', 'is_resolved']),
        ]
    
    def __str__(self):
        return f"{self.get_conflict_type_display()} - {self.event.title}"

class BudgetTemplate(models.Model):
    """AI-generated budget templates for events and clubs"""
    
    TEMPLATE_TYPE_CHOICES = (
        ('event', 'Event Budget'),
        ('club', 'Club Budget'),
        ('workshop', 'Workshop Budget'),
        ('conference', 'Conference Budget'),
        ('social', 'Social Event Budget'),
    )
    
    template_type = models.CharField(max_length=20, choices=TEMPLATE_TYPE_CHOICES)
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    
    # Budget structure
    total_budget_estimate = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    budget_categories = models.JSONField(default=dict, blank=True)
    recommended_allocations = models.JSONField(default=dict, blank=True)
    
    # AI-generated insights
    cost_saving_tips = models.JSONField(default=list, blank=True)
    risk_factors = models.JSONField(default=list, blank=True)
    alternative_suggestions = models.JSONField(default=list, blank=True)
    
    # Usage tracking
    usage_count = models.IntegerField(default=0)
    success_rate = models.FloatField(default=0.0, help_text="Success rate based on user feedback")
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-usage_count', 'name']
    
    def __str__(self):
        return f"{self.name} ({self.get_template_type_display()})"

class ComplianceRule(models.Model):
    """System compliance rules for AI checking"""
    
    RULE_TYPE_CHOICES = (
        ('content', 'Content Policy'),
        ('scheduling', 'Scheduling Policy'),
        ('financial', 'Financial Policy'),
        ('safety', 'Safety Policy'),
        ('university', 'University Policy'),
    )
    
    SEVERITY_CHOICES = (
        ('warning', 'Warning'),
        ('error', 'Error'),
        ('critical', 'Critical'),
    )
    
    rule_type = models.CharField(max_length=20, choices=RULE_TYPE_CHOICES)
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES)
    name = models.CharField(max_length=200)
    description = models.TextField()
    
    # Rule configuration
    conditions = models.JSONField(default=dict, blank=True)
    actions = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)
    
    # AI processing
    ai_checkable = models.BooleanField(default=True)
    check_pattern = models.TextField(blank=True, help_text="Pattern for AI to check against")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['rule_type', 'severity']
    
    def __str__(self):
        return f"{self.name} ({self.get_rule_type_display()})"
