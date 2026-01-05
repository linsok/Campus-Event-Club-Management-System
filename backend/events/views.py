from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import action
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db import models
from django.db.models import Count, Q
from .models import Event, EventRegistration, EventProposal
from .serializers import EventSerializer, EventRegistrationSerializer, EventProposalSerializer
from accounts.permissions import IsOrganizerOrAdmin, IsEventOrganizerOrAdmin
from notifications.models import Notification
import qrcode
import io
import base64

class EventListView(generics.ListCreateAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'status', 'organizer', 'club', 'ticket_type']
    search_fields = ['title', 'description', 'venue', 'tags']
    ordering_fields = ['start_date', 'created_at', 'capacity']
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsOrganizerOrAdmin()]
    
    def get_queryset(self):
        queryset = Event.objects.all()
        
        # Filter by upcoming/past
        status_filter = self.request.query_params.get('time_status', None)
        if status_filter == 'upcoming':
            queryset = queryset.filter(start_date__gte=timezone.now().date())
        elif status_filter == 'past':
            queryset = queryset.filter(start_date__lt=timezone.now().date())
        
        # Filter by availability
        availability = self.request.query_params.get('availability', None)
        if availability == 'available':
            queryset = queryset.filter(registered_count__lt=models.F('capacity'))
        elif availability == 'full':
            queryset = queryset.filter(registered_count__gte=models.F('capacity'))
        
        return queryset
    
    def perform_create(self, serializer):
        # Set organizer to current user if not specified
        if not serializer.validated_data.get('organizer'):
            serializer.save(organizer=self.request.user)
        else:
            serializer.save()

class EventDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    
    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        elif self.request.method in ['PUT', 'PATCH']:
            return [permissions.IsAuthenticated(), IsEventOrganizerOrAdmin()]
        return [permissions.IsAuthenticated(), IsOrganizerOrAdmin()]

class EventRegistrationView(generics.ListCreateAPIView):
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'payment_status']
    
    def get_queryset(self):
        return EventRegistration.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        event = serializer.validated_data['event']
        
        # Check if event is full
        if event.is_full:
            raise serializers.ValidationError("This event is already full.")
        
        # Check if user is already registered
        if EventRegistration.objects.filter(event=event, user=self.request.user).exists():
            raise serializers.ValidationError("You are already registered for this event.")
        
        # Create registration
        registration = serializer.save(user=self.request.user)
        
        # Update event registration count
        event.registered_count += 1
        event.save()
        
        # Create notification
        Notification.objects.create(
            recipient=self.request.user,
            notification_type='registration_confirmed',
            title='Event Registration Confirmed',
            message=f'You have successfully registered for {event.title}',
            event=event
        )

class EventRegistrationDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return EventRegistration.objects.filter(user=self.request.user)
    
    def perform_destroy(self, instance):
        # Update event registration count
        event = instance.event
        event.registered_count -= 1
        event.save()
        
        # Delete registration
        instance.delete()

class EventProposalListView(generics.ListCreateAPIView):
    serializer_class = EventProposalSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status']
    ordering_fields = ['submitted_date']
    
    def get_queryset(self):
        if self.request.user.role == 'admin':
            return EventProposal.objects.all()
        return EventProposal.objects.filter(submitted_by=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(submitted_by=self.request.user)

class EventProposalDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = EventProposalSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    
    def get_queryset(self):
        if self.request.user.role == 'admin':
            return EventProposal.objects.all()
        return EventProposal.objects.filter(submitted_by=self.request.user)

class CheckInView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    
    def post(self, request, qr_code):
        try:
            registration = EventRegistration.objects.get(qr_code=qr_code)
            
            if registration.check_in_time:
                return Response({'error': 'Already checked in'}, status=status.HTTP_400_BAD_REQUEST)
            
            registration.check_in_time = timezone.now()
            registration.status = 'attended'
            registration.save()
            
            return Response({
                'message': 'Check-in successful',
                'user': registration.user.username,
                'event': registration.event.title,
                'check_in_time': registration.check_in_time
            })
        except EventRegistration.DoesNotExist:
            return Response({'error': 'Invalid QR code'}, status=status.HTTP_404_NOT_FOUND)

class EventStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsOrganizerOrAdmin]
    
    def get(self, request):
        user = request.user
        
        if user.role == 'admin':
            # Admin can see all stats
            stats = {
                'total_events': Event.objects.count(),
                'published_events': Event.objects.filter(status='published').count(),
                'pending_events': Event.objects.filter(status='pending').count(),
                'total_registrations': EventRegistration.objects.count(),
                'upcoming_events': Event.objects.filter(start_date__gte=timezone.now().date()).count(),
                'events_by_category': Event.objects.values('category').annotate(count=Count('id')),
                'popular_events': Event.objects.annotate(registration_count=Count('registrations')).order_by('-registration_count')[:5]
            }
        else:
            # Organizers can only see their own stats
            stats = {
                'total_events': Event.objects.filter(organizer=user).count(),
                'published_events': Event.objects.filter(organizer=user, status='published').count(),
                'pending_events': Event.objects.filter(organizer=user, status='pending').count(),
                'total_registrations': EventRegistration.objects.filter(event__organizer=user).count(),
                'upcoming_events': Event.objects.filter(organizer=user, start_date__gte=timezone.now().date()).count(),
                'events_by_category': Event.objects.filter(organizer=user).values('category').annotate(count=Count('id')),
                'popular_events': Event.objects.filter(organizer=user).annotate(registration_count=Count('registrations')).order_by('-registration_count')[:5]
            }
        
        return Response(stats)

class GenerateQRCodeView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, event_id):
        try:
            event = Event.objects.get(id=event_id)
            
            # Check if user is registered for this event
            registration = EventRegistration.objects.get(event=event, user=request.user)
            
            if not registration.qr_code:
                # Generate QR code if not exists
                registration.save()  # This will trigger the QR code generation in the model
            
            # Generate QR code image
            qr = qrcode.QRCode(version=1, box_size=10, border=5)
            qr.add_data(registration.qr_code)
            qr.make(fit=True)
            
            img = qr.make_image(fill_color="black", back_color="white")
            buffer = io.BytesIO()
            img.save(buffer, format='PNG')
            qr_code_data = base64.b64encode(buffer.getvalue()).decode()
            
            return Response({
                'qr_code': f"data:image/png;base64,{qr_code_data}",
                'registration_id': registration.id,
                'event_title': event.title,
                'user_name': request.user.get_full_name() or request.user.username
            })
            
        except Event.DoesNotExist:
            return Response({'error': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
        except EventRegistration.DoesNotExist:
            return Response({'error': 'You are not registered for this event'}, status=status.HTTP_400_BAD_REQUEST)

class EventCalendarView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        year = request.query_params.get('year', timezone.now().year)
        month = request.query_params.get('month', timezone.now().month)
        
        events = Event.objects.filter(
            start_date__year=year,
            start_date__month=month,
            status='published'
        ).values('id', 'title', 'start_date', 'start_time', 'end_date', 'end_time', 'venue', 'category')
        
        return Response(list(events))

class MyEventsView(generics.ListAPIView):
    serializer_class = EventSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status', 'category']
    ordering_fields = ['start_date', 'created_at']
    
    def get_queryset(self):
        user = self.request.user
        
        if user.role == 'admin':
            return Event.objects.all()
        elif user.role == 'organizer':
            return Event.objects.filter(organizer=user)
        else:
            # Students can see events they're registered for
            registered_events = EventRegistration.objects.filter(user=user).values_list('event_id', flat=True)
            return Event.objects.filter(id__in=registered_events)