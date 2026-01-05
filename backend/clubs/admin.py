from django.contrib import admin
from .models import Club, ClubMember, ClubProposal

@admin.register(Club)
class ClubAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'faculty', 'status', 'member_count', 'event_count')
    list_filter = ('status', 'category', 'is_featured')
    search_fields = ('name', 'description', 'mission', 'email')
    readonly_fields = ('created_at', 'updated_at')

@admin.register(ClubMember)
class ClubMemberAdmin(admin.ModelAdmin):
    list_display = ('club', 'user', 'role', 'status', 'joined_date')
    list_filter = ('role', 'status', 'club')
    search_fields = ('club__name', 'user__username')

@admin.register(ClubProposal)
class ClubProposalAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'faculty', 'submitted_by', 'status', 'submitted_date')
    list_filter = ('status', 'category')
    search_fields = ('name', 'description', 'mission', 'submitted_by__username')