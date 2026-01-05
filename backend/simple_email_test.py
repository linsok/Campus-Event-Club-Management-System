#!/usr/bin/env python
import os
import django
from django.core.mail import send_mail

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campus_event.settings')
django.setup()

# Simple test email
try:
    send_mail(
        subject='Test Email',
        message='This is a test email from CluboraX.',
        from_email='thoeunsoklin1209@gmail.com',
        recipient_list=['thoeunsoklin1209@gmail.com'],
        fail_silently=False
    )
    print("=== SIMPLE EMAIL SENT SUCCESSFULLY ===")
except Exception as e:
    print(f"=== SIMPLE EMAIL FAILED: {e} ===")
    
    # Try with debug info
    import smtplib
    try:
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login('thoeunsoklin1209@gmail.com', 'xcaoxhvvrgfituf')
        print("=== SMTP LOGIN SUCCESSFUL ===")
        server.quit()
    except Exception as smtp_error:
        print(f"=== SMTP LOGIN FAILED: {smtp_error} ===")
