from rest_framework import serializers
from .models import Club, ClubMember, ClubProposal
from accounts.serializers import UserSerializer

class ClubSerializer(serializers.ModelSerializer):
    created_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Club
        fields = '__all__'
        read_only_fields = ('member_count', 'event_count', 'created_at', 'updated_at')

class ClubMemberSerializer(serializers.ModelSerializer):
    club = ClubSerializer(read_only=True)
    club_id = serializers.IntegerField(write_only=True)
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = ClubMember
        fields = '__all__'
        read_only_fields = ('joined_date', 'approved_date')

class ClubProposalSerializer(serializers.ModelSerializer):
    submitted_by = UserSerializer(read_only=True)
    reviewed_by = UserSerializer(read_only=True)
    
    class Meta:
        model = ClubProposal
        fields = '__all__'
        read_only_fields = ('submitted_date', 'reviewed_date')