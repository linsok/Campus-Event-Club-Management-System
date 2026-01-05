#!/usr/bin/env python
import os
import django
from django.conf import settings
from django.core.mail import send_mail
from django.template.loader import render_to_string

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campus_event.settings')
django.setup()

# Test email rendering
context = {
    'user': {
        'first_name': 'Test User',
        'email': 'soklin1220lin@gmail.com'
    },
    'reset_link': 'http://localhost:3000/reset-password?token=test-token-123'
}

# Render templates
html_message = render_to_string('emails/password_reset.html', context)
text_message = render_to_string('emails/password_reset.txt', context)

print("=== TEXT EMAIL ===")
print(text_message)
print("\n=== HTML EMAIL ===")
print(html_message[:500] + "..." if len(html_message) > 500 else html_message)

# Test sending email
try:
    send_mail(
        subject='[CluboraX] Password Reset Request',
        message=text_message,
        from_email='CluboraX <soklin1220lin@gmail.com>',
        recipient_list=['soklin1220lin@gmail.com'],
        html_message=html_message,
        fail_silently=False
    )
    print("\n=== EMAIL SENT SUCCESSFULLY ===")
except Exception as e:
    print(f"\n=== EMAIL FAILED: {e} ===")
