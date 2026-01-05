from django.contrib import admin
from .models import Payment, RevenueSplit, FinancialReport, BakongTransaction


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ['user', 'payment_type', 'payment_method', 'amount', 'status', 'created_at']
    list_filter = ['payment_type', 'payment_method', 'status', 'created_at']
    search_fields = ['user__email', 'reference_number']
    readonly_fields = ['reference_number', 'created_at', 'updated_at']


@admin.register(BakongTransaction)
class BakongTransactionAdmin(admin.ModelAdmin):
    list_display = ['transaction_id', 'user', 'amount', 'currency', 'status', 'created_at', 'expiry_time']
    list_filter = ['status', 'currency', 'created_at']
    search_fields = ['transaction_id', 'bakong_transaction_id', 'user__email']
    readonly_fields = ['transaction_id', 'created_at', 'updated_at']
    
    def get_readonly_fields(self, request, obj=None):
        if obj:  # Editing an existing object
            return ['transaction_id', 'bakong_transaction_id', 'amount', 'created_at', 'updated_at']
        return []


@admin.register(RevenueSplit)
class RevenueSplitAdmin(admin.ModelAdmin):
    list_display = ['event', 'split_type', 'total_revenue', 'is_processed', 'created_at']
    list_filter = ['split_type', 'is_processed', 'created_at']
    search_fields = ['event__title']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(FinancialReport)
class FinancialReportAdmin(admin.ModelAdmin):
    list_display = ['report_type', 'event', 'club', 'total_revenue', 'created_at']
    list_filter = ['report_type', 'created_at']
    search_fields = ['event__title', 'club__name']
    readonly_fields = ['created_at']
