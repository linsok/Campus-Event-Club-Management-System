from rest_framework import serializers
from .models import Notification, NotificationSettings
from accounts.serializers import UserSerializer

class NotificationSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Notification
        fields = '__all__'
        read_only_fields = ('created_at', 'read_at')

class NotificationSettingsSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = NotificationSettings
        fields = '__all__'
        read_only_fields = ('updated_at',)