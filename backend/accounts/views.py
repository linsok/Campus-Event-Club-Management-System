# backend/accounts/views.py
from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import update_session_auth_hash
from django_filters.rest_framework import DjangoFilterBackend
from django.http import JsonResponse
from django.utils import timezone
from django.db import connection
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from django.conf import settings
import logging
import requests
import qrcode
import io
import base64
from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
import secrets
import random

# Import AFTER other imports to avoid circular imports
from .models import User
from .serializers import (
    UserSerializer, RegisterSerializer, LoginSerializer, ChangePasswordSerializer,
    GoogleAuthSerializer, TwoFactorSetupSerializer, TwoFactorVerifySerializer,
    PasswordResetSerializer, PasswordResetConfirmSerializer
)

logger = logging.getLogger(__name__)

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """API health check endpoint"""
    try:
        # Test database connection
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            db_status = 'connected'
    except Exception as e:
        db_status = 'disconnected'
        logger.error(f"Database connection error: {e}")
    
    return JsonResponse({
        'status': 'ok',
        'service': 'ClubHub API',
        'timestamp': timezone.now().isoformat(),
        'version': '1.0.0',
        'environment': 'development',
        'database': db_status,
        'endpoints': {
            'auth': '/api/auth/',
            'events': '/api/events/',
            'clubs': '/api/clubs/',
            'users': '/api/users/'
        }
    })

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        # Debug: Print received data
        print("Received data:", request.data)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)

class LoginView(generics.GenericAPIView):
    serializer_class = LoginSerializer
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        })

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user

class UserListView(generics.ListAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['role', 'faculty', 'year', 'is_active']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'student_id']
    ordering_fields = ['username', 'email', 'created_at']

class ChangePasswordView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data)
        if serializer.is_valid():
            user = request.user
            if not user.check_password(serializer.validated_data['old_password']):
                return Response({'error': 'Wrong old password'}, status=status.HTTP_400_BAD_REQUEST)
            
            user.set_password(serializer.validated_data['new_password'])
            user.save()
            update_session_auth_hash(request, user)
            return Response({'message': 'Password changed successfully'})
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PasswordResetView(APIView):
    """Password reset request endpoint"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            
            try:
                user = User.objects.get(email=email)
                
                # Generate a secure reset token
                reset_token = secrets.token_urlsafe(32)
                user.password_reset_token = reset_token
                user.password_reset_expires = timezone.now() + timezone.timedelta(hours=24)
                
                # Generate a 6-digit verification code
                verification_code = f"{random.randint(100000, 999999)}"
                user.verification_code = verification_code
                user.verification_code_expires = timezone.now() + timezone.timedelta(minutes=5)
                user.save()
                
                # Build reset link
                reset_link = f"http://localhost:3000/reset-password?token={reset_token}"
                
                # Prepare email context
                context = {
                    'user': user,
                    'reset_link': reset_link,
                    'verification_code': verification_code,
                }
                
                # Render email templates
                html_message = render_to_string('emails/password_reset.html', context)
                text_message = render_to_string('emails/password_reset.txt', context)
                
                # Send email
                subject = f"{settings.EMAIL_SUBJECT_PREFIX}Password Reset Request"
                from_email = settings.DEFAULT_FROM_EMAIL
                recipient_list = [user.email]
                
                try:
                    send_mail(
                        subject=subject,
                        message=text_message,
                        from_email=from_email,
                        recipient_list=recipient_list,
                        html_message=html_message,
                        fail_silently=False
                    )
                    
                    return Response({
                        'message': f'Password reset link has been sent to {email}.',
                        'success': True
                    })
                    
                except Exception as e:
                    logger.error(f"Failed to send password reset email: {e}")
                    # Fallback to demo mode if email fails
                    return Response({
                        'message': f'Password reset link has been sent to {email}. '
                                   f'For demo purposes, use the link: {reset_link}',
                        'demo_token': reset_token,
                        'demo_mode': True
                    })
                
            except User.DoesNotExist:
                # Don't reveal that the user doesn't exist
                return Response({
                    'message': 'If an account with that email exists, a password reset link has been sent.',
                    'success': True
                })
                
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PasswordResetConfirmView(APIView):
    """Password reset confirmation endpoint"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if serializer.is_valid():
            token = serializer.validated_data['token']
            new_password = serializer.validated_data['new_password']
            
            try:
                user = User.objects.get(
                    password_reset_token=token,
                    password_reset_expires__gt=timezone.now()
                )
                
                # Set new password
                user.set_password(new_password)
                
                # Clear reset token fields
                user.password_reset_token = None
                user.password_reset_expires = None
                user.save()
                
                return Response({
                    'message': 'Password has been reset successfully. You can now login with your new password.',
                    'success': True
                })
                
            except User.DoesNotExist:
                return Response({
                    'message': 'Invalid or expired reset token.',
                    'success': False
                }, status=status.HTTP_400_BAD_REQUEST)
                
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VerifyEmailCodeView(APIView):
    """Verify email code for password reset"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        code = request.data.get('code')
        
        if not code or len(code) != 6:
            return Response({
                'message': 'Invalid verification code',
                'success': False
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            user = User.objects.get(
                verification_code=code,
                verification_code_expires__gt=timezone.now()
            )
            
            # Return the reset token for the frontend to use
            return Response({
                'message': 'Code verified successfully',
                'success': True,
                'token': user.password_reset_token
            })
            
        except User.DoesNotExist:
            return Response({
                'message': 'Invalid or expired verification code',
                'success': False
            }, status=status.HTTP_400_BAD_REQUEST)

class GoogleAuthView(APIView):
    """Google OAuth authentication"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = GoogleAuthSerializer(data=request.data)
        if serializer.is_valid():
            token = serializer.validated_data['token']
            
            # Verify Google token
            try:
                # First try to verify as ID token (recommended approach)
                response = requests.post(
                    'https://oauth2.googleapis.com/tokeninfo',
                    data={'id_token': token}
                )
                
                if response.status_code != 200:
                    # If ID token verification fails, try as access token
                    response = requests.get(
                        f'https://www.googleapis.com/oauth2/v2/userinfo?access_token={token}'
                    )
                    response.raise_for_status()
                
                google_data = response.json()
                
                # Verify the token is valid
                if 'error' in google_data:
                    return Response(
                        {'error': 'Invalid Google token'}, 
                        status=status.HTTP_400_BAD_REQUEST
                    )
                
                # Get or create user
                user, created = User.objects.get_or_create(
                    email=google_data['email'],
                    defaults={
                        'google_id': google_data.get('id', ''),
                        'username': google_data['email'],
                        'first_name': google_data.get('given_name', ''),
                        'last_name': google_data.get('family_name', ''),
                        'email_verified': True,
                    }
                )
                
                if not created:
                    # Update existing user data
                    user.google_id = google_data.get('id', user.google_id or '')
                    user.first_name = google_data.get('given_name', user.first_name)
                    user.last_name = google_data.get('family_name', user.last_name)
                    user.email_verified = True
                    user.save()
                
                # Record successful login
                user.record_successful_login(request.META.get('REMOTE_ADDR'))
                
                # Generate JWT tokens
                refresh = RefreshToken.for_user(user)
                
                return Response({
                    'user': UserSerializer(user).data,
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                    'is_new_user': created,
                })
                
            except requests.RequestException as e:
                return Response(
                    {'error': 'Failed to verify Google token'}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            except Exception as e:
                return Response(
                    {'error': str(e)}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TwoFactorSetupView(APIView):
    """Setup Two-Factor Authentication"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        user = request.user
        
        # Generate 2FA secret
        secret = user.generate_2fa_secret()
        
        # Generate QR code
        qr_data = f"otpauth://totp/CampusEvent:{user.email}?secret={secret}&issuer=CampusEvent"
        qr = qrcode.QRCode(version=1, box_size=10, border=5)
        qr.add_data(qr_data)
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        qr_code_data = base64.b64encode(buffer.getvalue()).decode()
        
        # Generate backup codes
        backup_codes = user.generate_backup_codes()
        
        return Response({
            'secret': secret,
            'qr_code': f"data:image/png;base64,{qr_code_data}",
            'backup_codes': backup_codes,
            'manual_entry_key': secret,
        })

class TwoFactorVerifyView(APIView):
    """Verify Two-Factor Authentication token"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = TwoFactorVerifySerializer(data=request.data)
        if serializer.is_valid():
            token = serializer.validated_data['token']
            backup_code = serializer.validated_data.get('backup_code')
            user = request.user
            
            if backup_code:
                # Verify backup code
                if user.use_backup_code(backup_code):
                    return Response({'message': 'Backup code verified successfully'})
                else:
                    return Response({'error': 'Invalid backup code'}, status=status.HTTP_400_BAD_REQUEST)
            elif token:
                # Verify TOTP token
                if user.verify_2fa_token(token):
                    user.two_factor_enabled = True
                    user.save()
                    return Response({'message': '2FA enabled successfully'})
                else:
                    return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TwoFactorDisableView(APIView):
    """Disable Two-Factor Authentication"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        token = request.data.get('token')
        user = request.user
        
        if not user.verify_2fa_token(token):
            return Response({'error': 'Invalid token'}, status=status.HTTP_400_BAD_REQUEST)
        
        user.two_factor_enabled = False
        user.two_factor_secret = None
        user.backup_codes = []
        user.save()
        
        return Response({'message': '2FA disabled successfully'})

class EmailVerificationView(APIView):
    """Verify email address"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        token = request.data.get('token')
        
        try:
            user = User.objects.get(verification_token=token)
            user.email_verified = True
            user.verification_token = None
            user.save()
            
            return Response({'message': 'Email verified successfully'})
        except User.DoesNotExist:
            return Response({'error': 'Invalid verification token'}, status=status.HTTP_400_BAD_REQUEST)

class ResendVerificationView(APIView):
    """Resend email verification"""
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        user = request.user
        
        if user.email_verified:
            return Response({'message': 'Email already verified'})
        
        # Generate new verification token
        import secrets
        user.verification_token = secrets.token_urlsafe(32)
        user.save()
        
        # TODO: Send email with verification token
        # For now, just return the token for development
        return Response({
            'message': 'Verification email sent',
            'token': user.verification_token  # Remove this in production
        })