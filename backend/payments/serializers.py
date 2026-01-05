from rest_framework import serializers
from .models import Payment, RevenueSplit, FinancialReport, BakongTransaction
from events.models import Event
from clubs.models import Club

class PaymentSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    
    class Meta:
        model = Payment
        fields = [
            'id', 'payment_type', 'payment_method', 'event', 'club', 'user', 'amount', 
            'reference_number', 'receipt_image', 'qr_code', 'status',
            'verified_by', 'verified_date', 'admin_notes',
            'event_title', 'club_name', 'user_name',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'reference_number', 'verified_by', 'verified_date',
            'created_at', 'updated_at'
        ]

class BakongTransactionSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    event_title = serializers.CharField(source='event.title', read_only=True)
    is_expired = serializers.BooleanField(read_only=True)
    is_paid = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = BakongTransaction
        fields = [
            'id', 'transaction_id', 'bakong_transaction_id', 'amount', 'currency',
            'description', 'status', 'qr_code_data', 'payment_url', 'expiry_time',
            'paid_at', 'refund_reason', 'user', 'event', 'created_at', 'updated_at',
            'user_name', 'event_title', 'is_expired', 'is_paid'
        ]
        read_only_fields = [
            'id', 'transaction_id', 'bakong_transaction_id', 'created_at', 'updated_at',
            'paid_at', 'is_expired', 'is_paid'
        ]

class RevenueSplitSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)
    processed_by_name = serializers.CharField(source='processed_by.get_full_name', read_only=True)
    
    class Meta:
        model = RevenueSplit
        fields = [
            'id', 'event', 'split_type', 'club_percentage', 'university_percentage',
            'total_revenue', 'club_amount', 'university_amount',
            'is_processed', 'processed_date', 'processed_by',
            'event_title', 'processed_by_name',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'club_amount', 'university_amount', 'processed_date',
            'processed_by', 'created_at', 'updated_at'
        ]

class FinancialReportSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    generated_by_name = serializers.CharField(source='generated_by.get_full_name', read_only=True)
    
    class Meta:
        model = FinancialReport
        fields = [
            'id', 'report_type', 'event', 'club', 'total_payments',
            'total_revenue', 'approved_payments', 'rejected_payments',
            'pending_payments', 'bakong_payments', 'bakong_revenue',
            'report_data', 'generated_by',
            'event_title', 'club_name', 'generated_by_name',
            'created_at'
        ]
        read_only_fields = [
            'id', 'total_payments', 'total_revenue', 'approved_payments',
            'rejected_payments', 'pending_payments', 'bakong_payments',
            'bakong_revenue', 'generated_by', 'created_at'
        ]

class ProcessPaymentSerializer(serializers.Serializer):
    payment_type = serializers.ChoiceField(choices=Payment.PAYMENT_TYPE_CHOICES)
    payment_method = serializers.ChoiceField(choices=Payment.PAYMENT_METHOD_CHOICES, default='manual')
    event_id = serializers.IntegerField(required=False)
    club_id = serializers.IntegerField(required=False)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    receipt_image = serializers.ImageField(required=False)
    
    def validate(self, attrs):
        payment_type = attrs.get('payment_type')
        payment_method = attrs.get('payment_method')
        event_id = attrs.get('event_id')
        club_id = attrs.get('club_id')
        
        if payment_type == 'event_registration' and not event_id:
            raise serializers.ValidationError("Event ID is required for event registration payments")
        
        if payment_type == 'club_fee' and not club_id:
            raise serializers.ValidationError("Club ID is required for club fee payments")
        
        if payment_method == 'manual' and not attrs.get('receipt_image'):
            raise serializers.ValidationError("Receipt image is required for manual payment method")
        
        return attrs

class CreateBakongPaymentSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    description = serializers.CharField(max_length=200)
    event_id = serializers.IntegerField(required=False)
    club_id = serializers.IntegerField(required=False)
    
    def validate(self, attrs):
        amount = attrs.get('amount')
        if amount <= 0:
            raise serializers.ValidationError("Amount must be greater than 0")
        return attrs

class VerifyPaymentSerializer(serializers.Serializer):
    payment_id = serializers.IntegerField()
    approved = serializers.BooleanField()
    admin_notes = serializers.CharField(required=False, allow_blank=True)

class GenerateQRCodeSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    description = serializers.CharField(max_length=200)
    event_id = serializers.IntegerField(required=False)
    club_id = serializers.IntegerField(required=False)
