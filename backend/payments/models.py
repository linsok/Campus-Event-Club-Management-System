from django.db import models
from django.utils.translation import gettext_lazy as _
from accounts.models import User
from events.models import Event
from clubs.models import Club

class Payment(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending Verification'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('refunded', 'Refunded'),
    )
    
    PAYMENT_TYPE_CHOICES = (
        ('event_registration', 'Event Registration'),
        ('club_fee', 'Club Fee'),
        ('organizer_fee', 'Organizer Fee'),
        ('bakong_payment', 'BAKONG Payment'),
    )
    
    PAYMENT_METHOD_CHOICES = (
        ('manual', 'Manual Upload'),
        ('bakong', 'BAKONG'),
        ('khqr', 'KHQR'),
    )
    
    payment_type = models.CharField(max_length=20, choices=PAYMENT_TYPE_CHOICES)
    payment_method = models.CharField(max_length=10, choices=PAYMENT_METHOD_CHOICES, default='manual')
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='payments', null=True, blank=True)
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='payments', null=True, blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    reference_number = models.CharField(max_length=100, unique=True)
    receipt_image = models.ImageField(upload_to='payment_receipts/', null=True, blank=True)
    qr_code = models.CharField(max_length=200, blank=True, null=True)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    verified_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_payments')
    verified_date = models.DateTimeField(blank=True, null=True)
    admin_notes = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'payment_type']),
            models.Index(fields=['reference_number']),
        ]
    
    def __str__(self):
        return f"{self.user.username} - {self.amount} ({self.get_status_display()})"

class BakongTransaction(models.Model):
    STATUS_CHOICES = (
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
        ('expired', 'Expired'),
        ('refunded', 'Refunded'),
        ('cancelled', 'Cancelled'),
    )
    
    transaction_id = models.CharField(max_length=100, unique=True)
    bakong_transaction_id = models.CharField(max_length=100, blank=True, null=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='USD')
    description = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # BAKONG specific fields
    qr_code_data = models.TextField(blank=True, null=True)
    payment_url = models.URLField(blank=True, null=True)
    expiry_time = models.DateTimeField()
    paid_at = models.DateTimeField(blank=True, null=True)
    
    # Refund information
    refund_reason = models.TextField(blank=True, null=True)
    refund_data = models.JSONField(default=dict, blank=True)
    
    # Related objects
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bakong_transactions')
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='bakong_transactions', null=True, blank=True)
    
    # API data
    request_payload = models.JSONField(default=dict, blank=True)
    response_data = models.JSONField(default=dict, blank=True)
    webhook_data = models.JSONField(default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'expiry_time']),
            models.Index(fields=['transaction_id']),
            models.Index(fields=['user']),
        ]
    
    def __str__(self):
        return f"BAKONG {self.transaction_id} - {self.amount} {self.currency}"
    
    @property
    def is_expired(self):
        from django.utils import timezone
        return timezone.now() > self.expiry_time
    
    @property
    def is_paid(self):
        return self.status == 'paid'

class RevenueSplit(models.Model):
    SPLIT_TYPE_CHOICES = (
        ('full_club', '100% to Club'),
        ('full_university', '100% to University'),
        ('split_50_50', '50% Club / 50% University'),
        ('custom', 'Custom Split'),
    )
    
    event = models.OneToOneField(Event, on_delete=models.CASCADE, related_name='revenue_split')
    split_type = models.CharField(max_length=20, choices=SPLIT_TYPE_CHOICES, default='split_50_50')
    club_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=50.00)
    university_percentage = models.DecimalField(max_digits=5, decimal_places=2, default=50.00)
    total_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    club_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    university_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    
    is_processed = models.BooleanField(default=False)
    processed_date = models.DateTimeField(blank=True, null=True)
    processed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='processed_revenues')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.event.title} - {self.split_type}"
    
    def calculate_splits(self):
        if self.split_type == 'full_club':
            self.club_percentage = 100.00
            self.university_percentage = 0.00
        elif self.split_type == 'full_university':
            self.club_percentage = 0.00
            self.university_percentage = 100.00
        elif self.split_type == 'split_50_50':
            self.club_percentage = 50.00
            self.university_percentage = 50.00
        
        self.club_amount = self.total_revenue * (self.club_percentage / 100)
        self.university_amount = self.total_revenue * (self.university_percentage / 100)

class FinancialReport(models.Model):
    REPORT_TYPE_CHOICES = (
        ('event', 'Event Report'),
        ('club', 'Club Report'),
        ('monthly', 'Monthly Summary'),
        ('annual', 'Annual Summary'),
        ('bakong', 'BAKONG Transactions Report'),
    )
    
    report_type = models.CharField(max_length=20, choices=REPORT_TYPE_CHOICES)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='financial_reports', null=True, blank=True)
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='financial_reports', null=True, blank=True)
    
    total_payments = models.IntegerField(default=0)
    total_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    approved_payments = models.IntegerField(default=0)
    rejected_payments = models.IntegerField(default=0)
    pending_payments = models.IntegerField(default=0)
    
    # BAKONG specific stats
    bakong_payments = models.IntegerField(default=0)
    bakong_revenue = models.DecimalField(max_digits=12, decimal_places=2, default=0.00)
    
    report_data = models.JSONField(default=dict, blank=True)
    generated_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='generated_reports')
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.get_report_type_display()} - {self.created_at.strftime('%Y-%m-%d')}"
