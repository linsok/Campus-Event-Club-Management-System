# Email Setup Guide for CluboraX

## Gmail SMTP Configuration

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account: https://myaccount.google.com/
2. Enable 2-Factor Authentication (2FA)

### Step 2: Generate App Password
1. Go to Google App Passwords: https://myaccount.google.com/apppasswords
2. Select "Mail" for the app
3. Select "Other (Custom name)" and enter "CluboraX"
4. Click "Generate"
5. Copy the 16-character password (without spaces)

### Step 3: Update Django Settings
Edit `backend/campus_event/settings.py`:

```python
# Email settings
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'your-email@gmail.com'  # Replace with your Gmail
EMAIL_HOST_PASSWORD = 'your-app-password'  # Replace with your app password
DEFAULT_FROM_EMAIL = 'CluboraX <noreply@cluborax.com>'
EMAIL_SUBJECT_PREFIX = '[CluboraX] '
```

### Step 4: For Development (Alternative)
If you don't want to set up Gmail, use console backend:

```python
# For development only - emails appear in console
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'
```

## Other Email Providers

### Outlook/Hotmail
```python
EMAIL_HOST = 'smtp-mail.outlook.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
```

### Yahoo
```python
EMAIL_HOST = 'smtp.mail.yahoo.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
```

## Testing Email Setup

### Test with Django Shell
```bash
python manage.py shell
```

```python
from django.core.mail import send_mail
send_mail(
    'Test Subject',
    'Test message body',
    'from@example.com',
    ['to@example.com'],
    fail_silently=False,
)
```

### Test Password Reset
1. Go to `http://localhost:3000/forgot-password`
2. Enter your email
3. Check if email is sent

## Troubleshooting

### Common Issues
1. **"Less secure apps" error**: Use App Password instead of regular password
2. **Authentication failed**: Check email and app password
3. **Connection refused**: Check firewall and port 587
4. **SSL/TLS error**: Try different port (465 with SSL)

### Debug Mode
Add to settings.py:
```python
import django
from django.conf import settings
django.setup()

# Test email configuration
from django.core.mail import get_connection
connection = get_connection()
print(connection)
```

## Production Considerations

1. **Use environment variables** for email credentials
2. **Use transactional email service** (SendGrid, Mailgun) for high volume
3. **Set up email templates** for different types of notifications
4. **Monitor email deliverability** and bounce rates

## Environment Variables (Recommended)

Create `.env` file:
```bash
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=CluboraX <noreply@cluborax.com>
```

Update settings.py:
```python
import os
from dotenv import load_dotenv
load_dotenv()

EMAIL_HOST = os.getenv('EMAIL_HOST')
EMAIL_PORT = int(os.getenv('EMAIL_PORT'))
EMAIL_USE_TLS = os.getenv('EMAIL_USE_TLS', 'True').lower() == 'true'
EMAIL_HOST_USER = os.getenv('EMAIL_HOST_USER')
EMAIL_HOST_PASSWORD = os.getenv('EMAIL_HOST_PASSWORD')
DEFAULT_FROM_EMAIL = os.getenv('DEFAULT_FROM_EMAIL')
```
