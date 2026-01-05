from django.db import models
from django.utils.translation import gettext_lazy as _
from accounts.models import User
from events.models import Event
from clubs.models import Club

class Notification(models.Model):
    TYPE_CHOICES = (
        ('event_published', 'Event Published'),
        ('event_reminder', 'Event Reminder'),
        ('event_cancelled', 'Event Cancelled'),
        ('event_updated', 'Event Updated'),
        ('club_approved', 'Club Approved'),
        ('club_rejected', 'Club Rejected'),
        ('payment_approved', 'Payment Approved'),
        ('payment_rejected', 'Payment Rejected'),
        ('registration_confirmed', 'Registration Confirmed'),
        ('system_announcement', 'System Announcement'),
        ('system', 'System'),
        ('event', 'Event'),
        ('club', 'Club'),
        ('registration', 'Registration'),
        ('proposal', 'Proposal'),
        ('payment', 'Payment'),
        ('reminder', 'Reminder'),
        ('announcement', 'Announcement'),
    )
    
    CHANNEL_CHOICES = (
        ('email', 'Email'),
        ('push', 'Push Notification'),
        ('sms', 'SMS'),
        ('in_app', 'In-App'),
    )
    
    PRIORITY_CHOICES = (
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    )
    
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=30, choices=TYPE_CHOICES, default='system')
    channel = models.CharField(max_length=10, choices=CHANNEL_CHOICES, default='email')
    priority = models.CharField(max_length=10, choices=PRIORITY_CHOICES, default='medium')
    
    title = models.CharField(max_length=200)
    message = models.TextField()
    
    # Related objects
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='notifications', null=True, blank=True)
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='notifications', null=True, blank=True)
    
    # Status tracking
    is_read = models.BooleanField(default=False)
    is_sent = models.BooleanField(default=False)
    sent_at = models.DateTimeField(blank=True, null=True)
    read_at = models.DateTimeField(blank=True, null=True)
    
    # Email specific
    email_sent = models.BooleanField(default=False)
    email_sent_at = models.DateTimeField(blank=True, null=True)
    email_error = models.TextField(blank=True, null=True)
    
    # Push notification specific
    push_sent = models.BooleanField(default=False)
    push_sent_at = models.DateTimeField(blank=True, null=True)
    push_error = models.TextField(blank=True, null=True)
    
    # Additional data
    data = models.JSONField(default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['recipient', 'is_read']),
            models.Index(fields=['notification_type']),
            models.Index(fields=['priority']),
        ]
    
    def __str__(self):
        return f"{self.title} - {self.recipient.username}"
    
    def mark_as_read(self):
        from django.utils import timezone
        self.is_read = True
        self.read_at = timezone.now()
        self.save()

class NotificationTemplate(models.Model):
    TYPE_CHOICES = (
        ('event_published', 'Event Published'),
        ('event_reminder', 'Event Reminder'),
        ('event_cancelled', 'Event Cancelled'),
        ('event_updated', 'Event Updated'),
        ('club_approved', 'Club Approved'),
        ('club_rejected', 'Club Rejected'),
        ('payment_approved', 'Payment Approved'),
        ('payment_rejected', 'Payment Rejected'),
        ('registration_confirmed', 'Registration Confirmed'),
        ('system_announcement', 'System Announcement'),
    )
    
    notification_type = models.CharField(max_length=30, choices=TYPE_CHOICES, unique=True)
    email_subject = models.CharField(max_length=200)
    email_template = models.TextField()
    push_title = models.CharField(max_length=200)
    push_message = models.TextField()
    in_app_message = models.TextField()
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['notification_type']
    
    def __str__(self):
        return f"{self.get_notification_type_display()} Template"

class NotificationSettings(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='notification_settings')
    
    # Email notifications
    email_event_updates = models.BooleanField(default=True)
    email_club_announcements = models.BooleanField(default=True)
    email_proposal_updates = models.BooleanField(default=True)
    email_payment_receipts = models.BooleanField(default=True)
    email_system_notifications = models.BooleanField(default=True)
    
    # Push notifications
    push_event_reminders = models.BooleanField(default=True)
    push_club_updates = models.BooleanField(default=True)
    push_new_messages = models.BooleanField(default=True)
    
    # SMS notifications
    sms_important_alerts = models.BooleanField(default=False)
    sms_event_reminders = models.BooleanField(default=False)
    
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.username}'s notification settings"

class NotificationQueue(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('sent', 'Sent'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    )
    
    notification = models.ForeignKey(Notification, on_delete=models.CASCADE, related_name='queue_items')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    attempts = models.IntegerField(default=0)
    max_attempts = models.IntegerField(default=3)
    
    scheduled_at = models.DateTimeField(blank=True, null=True)
    processed_at = models.DateTimeField(blank=True, null=True)
    error_message = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['scheduled_at', 'created_at']
        indexes = [
            models.Index(fields=['status', 'scheduled_at']),
        ]
    
    def __str__(self):
        return f"Queue: {self.notification.title} ({self.get_status_display()})"