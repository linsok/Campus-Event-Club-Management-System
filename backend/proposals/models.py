from django.db import models
from django.utils.translation import gettext_lazy as _
from accounts.models import User

class AIAnalysis(models.Model):
    ANALYSIS_TYPE_CHOICES = (
        ('event_proposal', 'Event Proposal'),
        ('club_proposal', 'Club Proposal'),
        ('budget', 'Budget'),
        ('safety', 'Safety Compliance'),
        ('marketing', 'Marketing Strategy'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    )
    
    analysis_type = models.CharField(max_length=50, choices=ANALYSIS_TYPE_CHOICES)
    input_data = models.JSONField()
    output_data = models.JSONField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Scores
    completeness_score = models.IntegerField(default=0)
    safety_score = models.IntegerField(default=0)
    budget_score = models.IntegerField(default=0)
    overall_score = models.IntegerField(default=0)
    
    # Suggestions and warnings
    suggestions = models.JSONField(default=list)
    warnings = models.JSONField(default=list)
    improvements = models.JSONField(default=list)
    
    # Metadata
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_analyses', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_analysis_type_display()} Analysis - {self.status}"

class ProposalTemplate(models.Model):
    TEMPLATE_TYPE_CHOICES = (
        ('event', 'Event'),
        ('club', 'Club'),
        ('budget', 'Budget'),
        ('safety', 'Safety Plan'),
        ('permission', 'Permission Letter'),
    )
    
    name = models.CharField(max_length=200)
    template_type = models.CharField(max_length=50, choices=TEMPLATE_TYPE_CHOICES)
    description = models.TextField(blank=True)
    content = models.TextField()
    is_default = models.BooleanField(default=False)
    version = models.CharField(max_length=20, default='1.0')
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['template_type', '-is_default', 'name']
    
    def __str__(self):
        return f"{self.name} ({self.get_template_type_display()})"

class ProposalFeedback(models.Model):
    FEEDBACK_TYPE_CHOICES = (
        ('suggestion', 'Suggestion'),
        ('correction', 'Correction'),
        ('improvement', 'Improvement'),
        ('warning', 'Warning'),
    )
    
    proposal_id = models.IntegerField()  # Can be event or club proposal ID
    proposal_type = models.CharField(max_length=20)  # 'event' or 'club'
    feedback_type = models.CharField(max_length=20, choices=FEEDBACK_TYPE_CHOICES)
    field_name = models.CharField(max_length=100)
    current_value = models.TextField(blank=True)
    suggested_value = models.TextField(blank=True)
    reason = models.TextField()
    priority = models.IntegerField(default=1)  # 1=Low, 2=Medium, 3=High
    
    # Metadata
    generated_by = models.CharField(max_length=50, default='ai')  # 'ai' or 'admin'
    created_at = models.DateTimeField(auto_now_add=True)
    is_resolved = models.BooleanField(default=False)
    resolved_at = models.DateTimeField(blank=True, null=True)
    resolved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    
    class Meta:
        ordering = ['-priority', '-created_at']
    
    def __str__(self):
        return f"{self.get_feedback_type_display()} on {self.field_name}"