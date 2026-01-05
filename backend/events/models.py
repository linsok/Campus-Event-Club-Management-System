from django.db import models
from django.utils.translation import gettext_lazy as _
from accounts.models import User
from clubs.models import Club

class Event(models.Model):
    CATEGORY_CHOICES = (
        ('academic', 'Academic'),
        ('sports', 'Sports'),
        ('workshop', 'Workshop'),
        ('music', 'Music'),
        ('social', 'Social'),
        ('tech', 'Technology'),
        ('cultural', 'Cultural'),
        ('other', 'Other'),
    )
    
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('published', 'Published'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    )
    
    TICKET_TYPE_CHOICES = (
        ('free', 'Free'),
        ('paid', 'Paid'),
    )
    
    # Basic Info
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    
    # Date & Time
    start_date = models.DateField()
    start_time = models.TimeField()
    end_date = models.DateField()
    end_time = models.TimeField()
    
    # Location
    venue = models.CharField(max_length=200)
    location = models.JSONField(default=dict, blank=True)
    
    # Capacity
    capacity = models.IntegerField()
    registered_count = models.IntegerField(default=0)
    
    # Tickets
    ticket_type = models.CharField(max_length=10, choices=TICKET_TYPE_CHOICES, default='free')
    ticket_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    admin_fee = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    
    # Organizer Info
    organizer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='events_organized')
    club = models.ForeignKey(Club, on_delete=models.SET_NULL, null=True, blank=True, related_name='events')
    
    # Media
    poster = models.ImageField(upload_to='event_posters/', blank=True, null=True)
    attachments = models.FileField(upload_to='event_attachments/', blank=True, null=True)
    
    # Rules & Requirements
    rules = models.TextField(blank=True)
    requirements = models.JSONField(default=list, blank=True)
    
    # Status & Dates
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(blank=True, null=True)
    
    # Tags for search
    tags = models.JSONField(default=list, blank=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'start_date']),
            models.Index(fields=['category']),
            models.Index(fields=['organizer']),
        ]
    
    def __str__(self):
        return self.title
    
    def calculate_admin_fee(self):
        if self.ticket_type == 'paid' and self.ticket_price > 0:
            return (self.ticket_price * self.capacity) * 0.03
        return 0.00
    
    def save(self, *args, **kwargs):
        if self.ticket_type == 'paid':
            self.admin_fee = self.calculate_admin_fee()
        super().save(*args, **kwargs)
    
    @property
    def is_full(self):
        return self.registered_count >= self.capacity
    
    @property
    def is_upcoming(self):
        from django.utils import timezone
        from datetime import datetime
        event_datetime = datetime.combine(self.start_date, self.start_time)
        return event_datetime > timezone.now()

class EventRegistration(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('attended', 'Attended'),
        ('no_show', 'No Show'),
    )
    
    PAYMENT_STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
        ('refunded', 'Refunded'),
    )
    
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='registrations')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='event_registrations')
    registration_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='confirmed')
    qr_code = models.CharField(max_length=100, unique=True, blank=True, null=True)
    check_in_time = models.DateTimeField(blank=True, null=True)
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='pending')
    payment_reference = models.CharField(max_length=100, blank=True, null=True)
    transaction_id = models.CharField(max_length=100, blank=True, null=True)
    
    class Meta:
        unique_together = ['event', 'user']
        ordering = ['-registration_date']
        indexes = [
            models.Index(fields=['event', 'status']),
            models.Index(fields=['qr_code']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.event.title}"
    
    def save(self, *args, **kwargs):
        if not self.qr_code:
            import uuid
            self.qr_code = f"EVENT-{self.event.id}-USER-{self.user.id}-{uuid.uuid4().hex[:8]}"
        super().save(*args, **kwargs)

class EventProposal(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('revision', 'Needs Revision'),
    )
    
    event = models.OneToOneField(Event, on_delete=models.CASCADE, related_name='proposal')
    submitted_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='event_proposals')
    submitted_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    admin_feedback = models.TextField(blank=True, null=True)
    reviewed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_events')
    reviewed_date = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        ordering = ['-submitted_date']
    
    def __str__(self):
        return f"Proposal: {self.event.title}"