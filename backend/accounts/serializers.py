# backend/accounts/serializers.py
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'role',
            'student_id', 'faculty', 'year', 'org_name', 'org_type', 
            'org_category', 'org_website', 'phone', 'profile_image', 'position',
            'email_verified', 'is_active', 'is_staff', 'is_superuser',
            'date_joined', 'last_login', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'email', 'is_active', 'is_staff', 'is_superuser',
            'date_joined', 'last_login', 'created_at', 'updated_at'
        ]

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    confirm_password = serializers.CharField(write_only=True, required=True)
    
    # Student fields
    student_id = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    faculty = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    year = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    
    # Organizer fields
    org_name = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    org_type = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    org_category = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    org_website = serializers.URLField(required=False, allow_blank=True, allow_null=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'password', 'confirm_password',
            'first_name', 'last_name', 'role', 'student_id', 'faculty', 'year',
            'org_name', 'org_type', 'org_category', 'org_website'
        ]
        extra_kwargs = {
            'email': {'required': True},
            'first_name': {'required': True},
            'last_name': {'required': True},
        }
    
    def validate(self, attrs):
        if attrs['password'] != attrs.pop('confirm_password'):
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        
        # Role-specific validation
        role = attrs.get('role', 'student')
        
        if role == 'student':
            if not attrs.get('student_id'):
                raise serializers.ValidationError({"student_id": "Student ID is required for students."})
            if not attrs.get('faculty'):
                raise serializers.ValidationError({"faculty": "Faculty is required for students."})
            if not attrs.get('year'):
                raise serializers.ValidationError({"year": "Year is required for students."})
        elif role == 'organizer':
            if not attrs.get('org_name'):
                raise serializers.ValidationError({"org_name": "Organization name is required for organizers."})
            if not attrs.get('org_type'):
                raise serializers.ValidationError({"org_type": "Organization type is required for organizers."})
        
        return attrs
    
    def create(self, validated_data):
        # Extract role-specific fields
        role = validated_data.get('role', 'student')
        
        if role == 'student':
            student_id = validated_data.pop('student_id', None)
            faculty = validated_data.pop('faculty', None)
            year = validated_data.pop('year', None)
        else:
            student_id = faculty = year = None
        
        if role == 'organizer':
            org_name = validated_data.pop('org_name', None)
            org_type = validated_data.pop('org_type', None)
            org_category = validated_data.pop('org_category', None)
            org_website = validated_data.pop('org_website', None)
        else:
            org_name = org_type = org_category = org_website = None
        
        # Generate username from email
        email = validated_data['email']
        base_username = email.split('@')[0]
        
        # Make username unique if needed
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}{counter}"
            counter += 1
        
        # Create user
        user = User.objects.create_user(
            username=username,
            email=email,
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            role=role,
            student_id=student_id,
            faculty=faculty,
            year=year,
            org_name=org_name,
            org_type=org_type,
            org_category=org_category,
            org_website=org_website,
        )
        
        return user

class PasswordResetSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    
    def validate_email(self, value):
        # Basic email validation
        if not value:
            raise serializers.ValidationError("Email is required.")
        return value

class PasswordResetConfirmSerializer(serializers.Serializer):
    token = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=8)
    
    def validate_new_password(self, value):
        if len(value) < 8:
            raise serializers.ValidationError("Password must be at least 8 characters long.")
        return value

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True)
    
    def validate(self, attrs):
        email = attrs.get('email')
        password = attrs.get('password')
        
        if email and password:
            # Find user by email
            try:
                user = User.objects.get(email=email)
            except User.DoesNotExist:
                raise serializers.ValidationError("Invalid email or password.")
            
            # Authenticate user with email (since our custom user model uses email as USERNAME_FIELD)
            user = authenticate(username=email, password=password)
            
            if not user:
                raise serializers.ValidationError("Invalid email or password.")
            
            if not user.is_active:
                raise serializers.ValidationError("Account is disabled.")
            
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError("Must include 'email' and 'password'.")

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])
    confirm_password = serializers.CharField(required=True)
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Password fields didn't match."})
        return attrs

class GoogleAuthSerializer(serializers.Serializer):
    token = serializers.CharField(required=True)
    
    def validate(self, attrs):
        token = attrs.get('token')
        if not token:
            raise serializers.ValidationError("Google access token is required.")
        return attrs

class TwoFactorSetupSerializer(serializers.Serializer):
    pass  # No additional fields needed for setup

class TwoFactorVerifySerializer(serializers.Serializer):
    token = serializers.CharField(required=False, allow_blank=True)
    backup_code = serializers.CharField(required=False, allow_blank=True)
    
    def validate(self, attrs):
        token = attrs.get('token')
        backup_code = attrs.get('backup_code')
        
        if not token and not backup_code:
            raise serializers.ValidationError("Either token or backup code is required.")
        
        if token and backup_code:
            raise serializers.ValidationError("Provide either token or backup code, not both.")
        
        return attrs