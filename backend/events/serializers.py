from rest_framework import serializers
from .models import Event, EventRegistration, EventProposal
from accounts.serializers import UserSerializer
from clubs.serializers import ClubSerializer

class EventSerializer(serializers.ModelSerializer):
    organizer = UserSerializer(read_only=True)
    club = ClubSerializer(read_only=True)
    club_id = serializers.IntegerField(write_only=True, required=False, allow_null=True)
    is_full = serializers.BooleanField(read_only=True)
    is_upcoming = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Event
        fields = '__all__'
        read_only_fields = ('registered_count', 'admin_fee', 'created_at', 'updated_at', 'published_at')
    
    def create(self, validated_data):
        # Set organizer to current user
        validated_data['organizer'] = self.context['request'].user
        return super().create(validated_data)

class EventRegistrationSerializer(serializers.ModelSerializer):
    event = EventSerializer(read_only=True)
    event_id = serializers.IntegerField(write_only=True)
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = EventRegistration
        fields = '__all__'
        read_only_fields = ('registration_date', 'qr_code', 'check_in_time')
    
    def validate(self, data):
        event_id = data.get('event_id')
        user = self.context['request'].user
        
        # Check if already registered
        if EventRegistration.objects.filter(event_id=event_id, user=user).exists():
            raise serializers.ValidationError("Already registered for this event")
        
        # Check event capacity
        event = Event.objects.get(id=event_id)
        if event.is_full:
            raise serializers.ValidationError("Event is full")
        
        return data

class EventProposalSerializer(serializers.ModelSerializer):
    event = EventSerializer()
    submitted_by = UserSerializer(read_only=True)
    reviewed_by = UserSerializer(read_only=True)
    
    class Meta:
        model = EventProposal
        fields = '__all__'
        read_only_fields = ('submitted_date', 'reviewed_date')