from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import AIAnalysis, ProposalTemplate, ProposalFeedback
from .serializers import AIAnalysisSerializer, ProposalTemplateSerializer, ProposalFeedbackSerializer
from accounts.permissions import IsOrganizerOrAdmin

class AIAnalysisCreateView(generics.CreateAPIView):
    queryset = AIAnalysis.objects.all()
    serializer_class = AIAnalysisSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    
    def perform_create(self, serializer):
        # Simulate AI analysis (in real app, call AI service)
        input_data = serializer.validated_data['input_data']
        
        # Mock analysis results
        output_data = {
            'completeness_score': 85,
            'safety_score': 90,
            'budget_score': 75,
            'overall_score': 83,
            'suggestions': [
                'Add more details to the description',
                'Consider increasing marketing budget',
                'Include safety measures in the plan'
            ],
            'warnings': [
                'Venue capacity might be insufficient',
                'Budget allocation needs adjustment'
            ],
            'improvements': [
                'Add contingency plan',
                'Include backup speakers'
            ]
        }
        
        serializer.save(
            created_by=self.request.user,
            output_data=output_data,
            completeness_score=85,
            safety_score=90,
            budget_score=75,
            overall_score=83,
            status='completed'
        )

class ProposalTemplateListView(generics.ListAPIView):
    queryset = ProposalTemplate.objects.filter(is_default=True)
    serializer_class = ProposalTemplateSerializer
    permission_classes = [permissions.IsAuthenticated]

class ProposalFeedbackListView(generics.ListAPIView):
    serializer_class = ProposalFeedbackSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        proposal_id = self.kwargs.get('proposal_id')
        proposal_type = self.kwargs.get('proposal_type')
        return ProposalFeedback.objects.filter(
            proposal_id=proposal_id,
            proposal_type=proposal_type
        )

class ResolveFeedbackView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    
    def post(self, request, feedback_id):
        try:
            feedback = ProposalFeedback.objects.get(id=feedback_id)
            feedback.is_resolved = True
            feedback.resolved_by = request.user
            feedback.resolved_at = timezone.now()
            feedback.save()
            
            return Response({'message': 'Feedback marked as resolved'})
        except ProposalFeedback.DoesNotExist:
            return Response({'error': 'Feedback not found'}, status=status.HTTP_404_NOT_FOUND)