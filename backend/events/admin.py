from django.contrib import admin
from .models import Event, EventRegistration, EventProposal

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'organizer', 'category', 'status', 'start_date', 'capacity', 'registered_count')
    list_filter = ('status', 'category', 'start_date')
    search_fields = ('title', 'description', 'organizer__username')
    readonly_fields = ('created_at', 'updated_at', 'published_at')

@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = ('event', 'user', 'status', 'registration_date', 'check_in_time')
    list_filter = ('status', 'payment_status')
    search_fields = ('event__title', 'user__username', 'qr_code')

@admin.register(EventProposal)
class EventProposalAdmin(admin.ModelAdmin):
    list_display = ('event', 'submitted_by', 'status', 'submitted_date', 'reviewed_date')
    list_filter = ('status',)
    search_fields = ('event__title', 'submitted_by__username')