from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from .models import Club, ClubMember, ClubProposal
from .serializers import ClubSerializer, ClubMemberSerializer, ClubProposalSerializer
from accounts.permissions import IsAdminUser

class ClubListView(generics.ListCreateAPIView):
    queryset = Club.objects.filter(status='active')
    serializer_class = ClubSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'faculty', 'is_featured']
    search_fields = ['name', 'description', 'mission']
    ordering_fields = ['name', 'member_count', 'created_at']
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

class ClubDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Club.objects.all()
    serializer_class = ClubSerializer
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        elif self.request.method in ['PUT', 'PATCH']:
            return [permissions.IsAuthenticated(), IsAdminUser()]
        return [permissions.IsAuthenticated(), IsAdminUser()]

class ClubMemberView(generics.ListCreateAPIView):
    serializer_class = ClubMemberSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['role', 'status']
    
    def get_queryset(self):
        club_id = self.kwargs.get('club_id')
        return ClubMember.objects.filter(club_id=club_id)
    
    def perform_create(self, serializer):
        club_id = self.kwargs.get('club_id')
        serializer.save(club_id=club_id, user=self.request.user)

class ClubProposalListView(generics.ListCreateAPIView):
    serializer_class = ClubProposalSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status']
    ordering_fields = ['submitted_date']
    
    def get_queryset(self):
        if self.request.user.role == 'admin':
            return ClubProposal.objects.all()
        return ClubProposal.objects.filter(submitted_by=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(submitted_by=self.request.user)

class ApproveClubMemberView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, member_id):
        try:
            club_member = ClubMember.objects.get(id=member_id)
            
            # Check if user has permission to approve (club admin or organizer)
            if not (request.user.role == 'admin' or 
                    (request.user.role == 'organizer' and 
                     ClubMember.objects.filter(club=club_member.club, user=request.user, role__in=['president', 'vice_president']).exists())):
                return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
            
            club_member.status = 'active'
            club_member.approved_by = request.user
            club_member.approved_date = timezone.now()
            club_member.save()
            
            # Update club member count
            club_member.club.member_count += 1
            club_member.club.save()
            
            return Response({'message': 'Member approved successfully'})
        except ClubMember.DoesNotExist:
            return Response({'error': 'Member not found'}, status=status.HTTP_404_NOT_FOUND)