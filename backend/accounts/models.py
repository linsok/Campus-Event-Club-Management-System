# backend/accounts/models.py
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('student', 'Student'),
        ('organizer', 'Organizer'),
        ('admin', 'Administrator'),
    ]
    
    FACULTY_CHOICES = [
        ('engineering', 'Engineering'),
        ('science', 'Science'),
        ('arts', 'Arts'),
        ('business', 'Business'),
        ('medicine', 'Medicine'),
        ('law', 'Law'),
        ('other', 'Other'),
    ]
    
    YEAR_CHOICES = [
        ('1', 'Year 1'),
        ('2', 'Year 2'),
        ('3', 'Year 3'),
        ('4', 'Year 4'),
        ('graduate', 'Graduate'),
    ]
    
    ORG_TYPE_CHOICES = [
        ('academic', 'Academic Club'),
        ('sports', 'Sports Club'),
        ('cultural', 'Cultural Club'),
        ('technical', 'Technical Club'),
        ('social', 'Social Club'),
        ('religious', 'Religious Club'),
        ('other', 'Other'),
    ]
    
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='student')
    
    # Student fields
    student_id = models.CharField(max_length=50, blank=True, null=True)
    faculty = models.CharField(max_length=50, choices=FACULTY_CHOICES, blank=True, null=True)
    year = models.CharField(max_length=20, choices=YEAR_CHOICES, blank=True, null=True)
    
    # Organizer fields
    org_name = models.CharField(max_length=200, blank=True, null=True)
    org_type = models.CharField(max_length=50, choices=ORG_TYPE_CHOICES, blank=True, null=True)
    org_category = models.CharField(max_length=100, blank=True, null=True)
    org_website = models.URLField(blank=True, null=True)
    
    # Additional fields from your admin.py
    phone = models.CharField(max_length=20, blank=True, null=True)
    profile_image = models.ImageField(upload_to='profile_images/', blank=True, null=True)
    position = models.CharField(max_length=100, blank=True, null=True)
    
    # Verification fields
    email_verified = models.BooleanField(default=False)
    verification_token = models.CharField(max_length=100, blank=True, null=True)
    
    # Two-Factor Authentication
    two_factor_enabled = models.BooleanField(default=False)
    two_factor_secret = models.CharField(max_length=32, blank=True, null=True)
    backup_codes = models.JSONField(default=list, blank=True)
    
    # Google OAuth
    google_id = models.CharField(max_length=100, blank=True, null=True, unique=True)
    google_access_token = models.TextField(blank=True, null=True)
    google_refresh_token = models.TextField(blank=True, null=True)
    
    # Anti-spam and security
    last_login_ip = models.GenericIPAddressField(blank=True, null=True)
    failed_login_attempts = models.IntegerField(default=0)
    is_locked = models.BooleanField(default=False)
    locked_until = models.DateTimeField(blank=True, null=True)
    
    # Password reset
    password_reset_token = models.CharField(max_length=255, blank=True, null=True)
    password_reset_expires = models.DateTimeField(blank=True, null=True)
    verification_code = models.CharField(max_length=6, blank=True, null=True)
    verification_code_expires = models.DateTimeField(blank=True, null=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_login = models.DateTimeField(blank=True, null=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.email} ({self.get_role_display()})"
    
    def get_full_name(self):
        return f"{self.first_name} {self.last_name}".strip()
    
    def generate_2fa_secret(self):
        import pyotp
        import base64
        import secrets
        
        if not self.two_factor_secret:
            self.two_factor_secret = base64.b32encode(secrets.token_bytes(16)).decode('utf-8')
            self.save()
        return self.two_factor_secret
    
    def verify_2fa_token(self, token):
        import pyotp
        
        if not self.two_factor_secret:
            return False
        
        totp = pyotp.TOTP(self.two_factor_secret)
        return totp.verify(token, valid_window=1)
    
    def generate_backup_codes(self):
        import secrets
        
        if not self.backup_codes:
            self.backup_codes = [secrets.token_hex(4).upper() for _ in range(10)]
            self.save()
        return self.backup_codes
    
    def use_backup_code(self, code):
        if code in self.backup_codes:
            self.backup_codes.remove(code)
            self.save()
            return True
        return False
    
    def lock_account(self, hours=24):
        from django.utils import timezone
        from datetime import timedelta
        
        self.is_locked = True
        self.locked_until = timezone.now() + timedelta(hours=hours)
        self.save()
    
    def unlock_account(self):
        self.is_locked = False
        self.locked_until = None
        self.failed_login_attempts = 0
        self.save()
    
    def is_account_locked(self):
        from django.utils import timezone
        
        if self.is_locked and self.locked_until and self.locked_until > timezone.now():
            return True
        elif self.is_locked and self.locked_until and self.locked_until <= timezone.now():
            self.unlock_account()
        return False
    
    def record_failed_login(self):
        self.failed_login_attempts += 1
        if self.failed_login_attempts >= 5:
            self.lock_account()
        self.save()
    
    def record_successful_login(self, ip_address=None):
        from django.utils import timezone
        
        self.failed_login_attempts = 0
        self.is_locked = False
        self.locked_until = None
        self.last_login = timezone.now()
        if ip_address:
            self.last_login_ip = ip_address
        self.save()