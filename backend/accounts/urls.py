# Update your existing accounts/urls.py - ADD the health path
from django.urls import path
from . import views
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # Health check (ADD THIS)
    path('health/', views.health_check, name='api_health'),
    
    # Authentication (YOUR EXISTING CODE)
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.LoginView.as_view(), name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('password-reset/', views.PasswordResetView.as_view(), name='password_reset'),
    path('password-reset-confirm/', views.PasswordResetConfirmView.as_view(), name='password_reset_confirm'),
    path('verify-email-code/', views.VerifyEmailCodeView.as_view(), name='verify_email_code'),
    
    # Google OAuth & 2FA (NEW)
    path('google/', views.GoogleAuthView.as_view(), name='google_auth'),
    path('2fa/setup/', views.TwoFactorSetupView.as_view(), name='2fa_setup'),
    path('2fa/verify/', views.TwoFactorVerifyView.as_view(), name='2fa_verify'),
    path('2fa/disable/', views.TwoFactorDisableView.as_view(), name='2fa_disable'),
    path('verify-email/', views.EmailVerificationView.as_view(), name='verify_email'),
    path('resend-verification/', views.ResendVerificationView.as_view(), name='resend_verification'),
    
    # User Management (YOUR EXISTING CODE)
    path('profile/', views.UserProfileView.as_view(), name='profile'),
    path('change-password/', views.ChangePasswordView.as_view(), name='change-password'),
    path('users/', views.UserListView.as_view(), name='user-list'),
    
    # Add verification endpoint (RECOMMENDED)
    path('verify/', views.UserProfileView.as_view(), name='verify-token'),
]