from django.db import models
from django.utils.translation import gettext_lazy as _
from accounts.models import User

class Club(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending Approval'),
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('suspended', 'Suspended'),
    )
    
    CATEGORY_CHOICES = (
        ('academic', 'Academic'),
        ('sports', 'Sports'),
        ('arts', 'Arts & Culture'),
        ('tech', 'Technology'),
        ('social', 'Social Service'),
        ('business', 'Business'),
        ('music', 'Music'),
        ('other', 'Other'),
    )
    
    name = models.CharField(max_length=200)
    description = models.TextField()
    mission = models.TextField()
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    faculty = models.CharField(max_length=100)
    
    # Media
    logo = models.ImageField(upload_to='club_logos/', blank=True, null=True)
    cover_image = models.ImageField(upload_to='club_covers/', blank=True, null=True)
    
    # Contact
    email = models.EmailField()
    website = models.URLField(blank=True, null=True)
    social_media = models.JSONField(default=dict, blank=True)
    
    # Stats
    member_count = models.IntegerField(default=0)
    event_count = models.IntegerField(default=0)
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    founded_date = models.DateField()
    is_featured = models.BooleanField(default=False)
    
    # Metadata
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='clubs_created')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'category']),
            models.Index(fields=['is_featured']),
        ]
    
    def __str__(self):
        return self.name

class ClubMember(models.Model):
    ROLE_CHOICES = (
        ('member', 'Member'),
        ('executive', 'Executive'),
        ('president', 'President'),
        ('vice_president', 'Vice President'),
        ('treasurer', 'Treasurer'),
        ('secretary', 'Secretary'),
    )
    
    STATUS_CHOICES = (
        ('pending', 'Pending Approval'),
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('rejected', 'Rejected'),
    )
    
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='members')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='club_memberships')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='member')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    joined_date = models.DateTimeField(auto_now_add=True)
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_members')
    approved_date = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        unique_together = ['club', 'user']
        ordering = ['-joined_date']
    
    def __str__(self):
        return f"{self.user.username} - {self.club.name}"

class ClubProposal(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('revision', 'Needs Revision'),
    )
    
    name = models.CharField(max_length=200)
    description = models.TextField()
    mission = models.TextField()
    category = models.CharField(max_length=50)
    faculty = models.CharField(max_length=100)
    founding_members = models.JSONField(default=list)
    supporting_docs = models.FileField(upload_to='club_proposals/', blank=True, null=True)
    
    submitted_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='club_proposals')
    submitted_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    admin_feedback = models.TextField(blank=True, null=True)
    reviewed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_clubs')
    reviewed_date = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        ordering = ['-submitted_date']
    
    def __str__(self):
        return f"Proposal: {self.name}"