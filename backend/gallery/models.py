from django.db import models
from django.utils.translation import gettext_lazy as _
from accounts.models import User
from events.models import Event
from clubs.models import Club

class GalleryAlbum(models.Model):
    STATUS_CHOICES = (
        ('draft', 'Draft'),
        ('pending', 'Pending Approval'),
        ('published', 'Published'),
        ('archived', 'Archived'),
    )
    
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='galleries', null=True, blank=True)
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='galleries', null=True, blank=True)
    
    # Stats
    photo_count = models.IntegerField(default=0)
    views = models.IntegerField(default=0)
    likes = models.IntegerField(default=0)
    
    # Media
    cover_image = models.ImageField(upload_to='gallery_covers/', blank=True, null=True)
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='gallery_albums')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    published_at = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title

class GalleryPhoto(models.Model):
    album = models.ForeignKey(GalleryAlbum, on_delete=models.CASCADE, related_name='photos')
    image = models.ImageField(upload_to='gallery_photos/')
    caption = models.TextField(blank=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='uploaded_photos')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    # Stats
    likes = models.IntegerField(default=0)
    views = models.IntegerField(default=0)
    
    # Metadata
    is_approved = models.BooleanField(default=False)
    approved_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='approved_photos')
    approved_at = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        ordering = ['-uploaded_at']
    
    def __str__(self):
        return f"Photo: {self.caption[:50] if self.caption else 'No caption'}"

class PhotoComment(models.Model):
    photo = models.ForeignKey(GalleryPhoto, on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='photo_comments')
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username}: {self.comment[:50]}"

class PhotoLike(models.Model):
    photo = models.ForeignKey(GalleryPhoto, on_delete=models.CASCADE, related_name='photo_likes')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='liked_photos')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['photo', 'user']
    
    def __str__(self):
        return f"{self.user.username} likes {self.photo.id}"