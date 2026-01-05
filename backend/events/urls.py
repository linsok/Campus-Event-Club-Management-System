from django.urls import path
from . import views

urlpatterns = [
    # Events
    path('', views.EventListView.as_view(), name='event-list'),
    path('<int:pk>/', views.EventDetailView.as_view(), name='event-detail'),
    path('my-events/', views.MyEventsView.as_view(), name='my-events'),
    path('stats/', views.EventStatsView.as_view(), name='event-stats'),
    path('calendar/', views.EventCalendarView.as_view(), name='event-calendar'),
    
    # Registrations
    path('registrations/', views.EventRegistrationView.as_view(), name='event-registration-list'),
    path('registrations/<int:pk>/', views.EventRegistrationDetailView.as_view(), name='event-registration-detail'),
    path('registrations/<int:event_id>/qr-code/', views.GenerateQRCodeView.as_view(), name='generate-qr-code'),
    
    # Proposals
    path('proposals/', views.EventProposalListView.as_view(), name='event-proposal-list'),
    path('proposals/<int:pk>/', views.EventProposalDetailView.as_view(), name='event-proposal-detail'),
    
    # Check-in
    path('check-in/<str:qr_code>/', views.CheckInView.as_view(), name='event-check-in'),
]