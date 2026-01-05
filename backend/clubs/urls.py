from django.urls import path
from . import views

urlpatterns = [
    # Clubs
    path('', views.ClubListView.as_view(), name='club-list'),
    path('<int:pk>/', views.ClubDetailView.as_view(), name='club-detail'),
    
    # Members
    path('<int:club_id>/members/', views.ClubMemberView.as_view(), name='club-member-list'),
    path('members/<int:member_id>/approve/', views.ApproveClubMemberView.as_view(), name='approve-club-member'),
    
    # Proposals
    path('proposals/', views.ClubProposalListView.as_view(), name='club-proposal-list'),
]