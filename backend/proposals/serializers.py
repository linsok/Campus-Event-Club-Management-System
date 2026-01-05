from rest_framework import serializers
from .models import AIAnalysis, ProposalTemplate, ProposalFeedback
from accounts.serializers import UserSerializer

class AIAnalysisSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = AIAnalysis
        fields = '__all__'
        read_only_fields = ('created_at', 'completed_at')

class ProposalTemplateSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = ProposalTemplate
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class ProposalFeedbackSerializer(serializers.ModelSerializer):
    generated_by = serializers.CharField(read_only=True)
    resolved_by = UserSerializer(read_only=True)
    
    class Meta:
        model = ProposalFeedback
        fields = '__all__'
        read_only_fields = ('created_at', 'resolved_at')