from rest_framework import permissions

class IsOrganizerOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.user.is_authenticated:
            return request.user.role in ['organizer', 'admin']
        return False

class IsEventOrganizerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if request.user.role == 'organizer':
            return obj.organizer == request.user
        return False

class IsClubAdminOrOrganizer(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.user.role == 'admin':
            return True
        if request.user.role == 'organizer':
            # Check if user is a club executive
            from clubs.models import ClubMember
            return ClubMember.objects.filter(
                club=obj,
                user=request.user,
                role__in=['president', 'vice_president', 'treasurer', 'secretary']
            ).exists()
        return False

class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'admin'

class IsStudent(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'student'