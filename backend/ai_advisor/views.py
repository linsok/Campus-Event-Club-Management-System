from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Count
from .models import (
    AIAdvisor, AIValidation, ConflictDetection, 
    BudgetTemplate, ComplianceRule
)
from events.models import Event
from clubs.models import Club
from accounts.models import User
from .serializers import (
    AIAdvisorSerializer, AIValidationSerializer, ConflictDetectionSerializer,
    BudgetTemplateSerializer, ComplianceRuleSerializer
)
from accounts.permissions import IsOrganizerOrAdmin, IsAdminUser
import json
import random

class AIAdvisorViewSet(viewsets.ModelViewSet):
    queryset = AIAdvisor.objects.all()
    serializer_class = AIAdvisorSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['advisor_type', 'status']
    ordering_fields = ['created_at', 'compliance_score']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsOrganizerOrAdmin()]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return AIAdvisor.objects.all()
        else:
            return AIAdvisor.objects.filter(user=user)

class AIValidationViewSet(viewsets.ModelViewSet):
    queryset = AIValidation.objects.all()
    serializer_class = AIValidationSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['validation_type', 'status']
    ordering_fields = ['created_at', 'confidence_score']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsOrganizerOrAdmin()]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return AIValidation.objects.all()
        else:
            return AIValidation.objects.filter(user=user)

class ConflictDetectionViewSet(viewsets.ModelViewSet):
    queryset = ConflictDetection.objects.all()
    serializer_class = ConflictDetectionSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['conflict_type', 'severity', 'is_resolved']
    ordering_fields = ['created_at']
    
    def get_permissions(self):
        return [IsOrganizerOrAdmin()]

class BudgetTemplateViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = BudgetTemplate.objects.all()
    serializer_class = BudgetTemplateSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['template_type', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['usage_count', 'name']

class ComplianceRuleViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ComplianceRule.objects.all()
    serializer_class = ComplianceRuleSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['rule_type', 'severity', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['rule_type', 'severity']

class GetAdviceView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    
    def post(self, request):
        advisor_type = request.data.get('advisor_type')
        content = request.data.get('content', {})
        event_id = request.data.get('event_id')
        club_id = request.data.get('club_id')
        
        if not advisor_type:
            return Response({'error': 'Advisor type is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Create AI advisor request
            advisor = AIAdvisor.objects.create(
                advisor_type=advisor_type,
                user=request.user,
                input_data=content,
                status='analyzing'
            )
            
            # Simulate AI processing (in real implementation, this would call actual AI service)
            suggestions, warnings, compliance_score = self._process_ai_request(advisor_type, content)
            
            # Update advisor with results
            advisor.suggestions = suggestions
            advisor.warnings = warnings
            advisor.compliance_score = compliance_score
            advisor.status = 'completed'
            advisor.processing_time = random.uniform(0.5, 2.0)  # Simulated processing time
            advisor.save()
            
            # Link to event or club if provided
            if event_id:
                try:
                    advisor.event = Event.objects.get(id=event_id)
                    advisor.save()
                except Event.DoesNotExist:
                    pass
            
            if club_id:
                try:
                    advisor.club = Club.objects.get(id=club_id)
                    advisor.save()
                except Club.DoesNotExist:
                    pass
            
            return Response({
                'advisor_id': advisor.id,
                'suggestions': suggestions,
                'warnings': warnings,
                'compliance_score': compliance_score,
                'recommendations': self._generate_recommendations(advisor_type, suggestions, warnings)
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def _process_ai_request(self, advisor_type, content):
        """Simulate AI processing based on advisor type"""
        suggestions = []
        warnings = []
        compliance_score = 85  # Default score
        
        if advisor_type == 'event':
            # Event-specific analysis
            title = content.get('title', '')
            description = content.get('description', '')
            capacity = content.get('capacity', 0)
            
            if len(title) < 10:
                suggestions.append("Consider a more descriptive title for better visibility")
            
            if len(description) < 50:
                suggestions.append("Add more details to your event description")
            
            if capacity > 500:
                warnings.append("Large events may require additional safety measures")
                compliance_score -= 5
            
            if 'alcohol' in description.lower() or 'drugs' in description.lower():
                warnings.append("Event description mentions prohibited substances")
                compliance_score -= 20
        
        elif advisor_type == 'club':
            # Club-specific analysis
            mission = content.get('mission', '')
            member_count = content.get('member_count', 0)
            
            if len(mission) < 20:
                suggestions.append("Provide a more detailed mission statement")
            
            if member_count < 10:
                warnings.append("Minimum of 10 founding members required")
                compliance_score -= 15
        
        elif advisor_type == 'budget':
            # Budget-specific analysis
            total_budget = content.get('total_budget', 0)
            categories = content.get('categories', {})
            
            if total_budget > 10000:
                suggestions.append("Consider breaking down large budgets into phases")
                warnings.append("Large budgets require additional approval")
                compliance_score -= 10
            
            if not categories:
                suggestions.append("Add budget categories for better tracking")
        
        elif advisor_type == 'compliance':
            # Compliance checking
            rules = content.get('rules', '')
            
            if 'alcohol' in rules.lower():
                warnings.append("Alcohol at events requires special permits")
                compliance_score -= 25
            
            if 'gambling' in rules.lower():
                warnings.append("Gambling activities are prohibited")
                compliance_score -= 30
        
        return suggestions, warnings, max(0, compliance_score)
    
    def _generate_recommendations(self, advisor_type, suggestions, warnings):
        """Generate overall recommendations based on analysis"""
        recommendations = []
        
        if warnings:
            recommendations.append("Address all warnings before submitting for approval")
        
        if suggestions:
            recommendations.append("Implement the suggested improvements for better results")
        
        if advisor_type == 'event':
            recommendations.append("Ensure venue booking is confirmed before publishing")
            recommendations.append("Consider promotional strategy for maximum attendance")
        elif advisor_type == 'club':
            recommendations.append("Prepare all required documents for smooth approval")
            recommendations.append("Recruit diverse founding members for broader appeal")
        
        return recommendations

class ValidateContentView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    
    def post(self, request):
        validation_type = request.data.get('validation_type')
        content = request.data.get('content')
        file_obj = request.FILES.get('file')
        
        if not validation_type:
            return Response({'error': 'Validation type is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Create AI validation request
            validation = AIValidation.objects.create(
                validation_type=validation_type,
                user=request.user,
                text_content=content or '',
                file=file_obj,
                file_type=file_obj.content_type if file_obj else None,
                file_size=file_obj.size if file_obj else 0,
                status='validating'
            )
            
            # Simulate AI validation
            confidence_score, issues_found, is_appropriate, is_relevant, is_authentic = self._validate_content(validation_type, content, file_obj)
            
            # Update validation with results
            validation.confidence_score = confidence_score
            validation.issues_found = issues_found
            validation.is_appropriate = is_appropriate
            validation.is_relevant = is_relevant
            validation.is_authentic = is_authentic
            validation.quality_score = confidence_score * 100
            validation.status = 'approved' if is_appropriate and is_relevant else 'flagged'
            validation.processing_time = random.uniform(0.3, 1.5)
            validation.save()
            
            return Response({
                'validation_id': validation.id,
                'status': validation.status,
                'confidence_score': confidence_score,
                'issues_found': issues_found,
                'is_appropriate': is_appropriate,
                'is_relevant': is_relevant,
                'is_authentic': is_authentic,
                'quality_score': validation.quality_score
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def _validate_content(self, validation_type, content, file_obj):
        """Simulate AI content validation"""
        confidence_score = 0.85  # Default confidence
        issues_found = []
        is_appropriate = True
        is_relevant = True
        is_authentic = True
        
        # Text validation
        if content:
            # Check for inappropriate content
            inappropriate_words = ['violence', 'hate', 'discrimination', 'illegal']
            for word in inappropriate_words:
                if word in content.lower():
                    issues_found.append(f"Inappropriate content detected: {word}")
                    is_appropriate = False
                    confidence_score -= 0.2
            
            # Check relevance
            if validation_type == 'image' and len(content) > 500:
                issues_found.append("Text description seems too long for image validation")
                is_relevant = False
                confidence_score -= 0.1
        
        # File validation (simulated)
        if file_obj:
            file_name = file_obj.name.lower()
            
            # Check file type
            if validation_type == 'image' and not any(file_name.endswith(ext) for ext in ['.jpg', '.jpeg', '.png', '.gif']):
                issues_found.append("Invalid image file format")
                is_relevant = False
                confidence_score -= 0.3
            
            # Check file size (simulated check for very large files)
            if file_obj.size > 10 * 1024 * 1024:  # 10MB
                issues_found.append("File size too large")
                confidence_score -= 0.2
        
        return max(0, confidence_score), issues_found, is_appropriate, is_relevant, is_authentic

class AIStatsView(APIView):
    permission_classes = [IsOrganizerOrAdmin]
    
    def get(self, request):
        user = request.user
        
        if user.role == 'admin':
            stats = {
                'total_advisors': AIAdvisor.objects.count(),
                'completed_advisors': AIAdvisor.objects.filter(status='completed').count(),
                'pending_advisors': AIAdvisor.objects.filter(status='pending').count(),
                'average_compliance_score': AIAdvisor.objects.filter(status='completed').aggregate(avg_score=models.Avg('compliance_score'))['avg_score'] or 0,
                'advisors_by_type': AIAdvisor.objects.values('advisor_type').annotate(count=Count('id')),
                'total_validations': AIValidation.objects.count(),
                'approved_validations': AIValidation.objects.filter(status='approved').count(),
                'flagged_validations': AIValidation.objects.filter(status='flagged').count(),
                'conflicts_detected': ConflictDetection.objects.count(),
                'resolved_conflicts': ConflictDetection.objects.filter(is_resolved=True).count(),
            }
        else:
            stats = {
                'total_advisors': AIAdvisor.objects.filter(user=user).count(),
                'completed_advisors': AIAdvisor.objects.filter(user=user, status='completed').count(),
                'pending_advisors': AIAdvisor.objects.filter(user=user, status='pending').count(),
                'average_compliance_score': AIAdvisor.objects.filter(user=user, status='completed').aggregate(avg_score=models.Avg('compliance_score'))['avg_score'] or 0,
                'advisors_by_type': AIAdvisor.objects.filter(user=user).values('advisor_type').annotate(count=Count('id')),
                'total_validations': AIValidation.objects.filter(user=user).count(),
                'approved_validations': AIValidation.objects.filter(user=user, status='approved').count(),
                'flagged_validations': AIValidation.objects.filter(user=user, status='flagged').count(),
            }
        
        return Response(stats)
