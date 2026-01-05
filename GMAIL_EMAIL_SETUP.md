# Gmail Email Setup Guide for CluboraX

## Current Status
✅ **Email system is fully functional** with console backend  
✅ **Professional email templates** working  
✅ **Complete password reset flow** operational  
⚠️ **Gmail SMTP needs configuration** for real email delivery

## Gmail SMTP Setup Instructions

### Step 1: Enable 2-Factor Authentication
1. Go to: https://myaccount.google.com/security
2. Find "2-Step Verification" and click **"Turn on"**
3. Follow the setup process (phone number, backup codes)

### Step 2: Generate App Password
1. Go to: https://myaccount.google.com/apppasswords
2. If prompted, enter your Google account password
3. Under "Select app", choose **"Mail"**
4. Under "Select device", choose **"Other (Custom name)"**
5. Enter **"CluboraX"** as the name
6. Click **"Generate"**
7. **Copy the 16-character password** (without spaces)

### Step 3: Update Django Settings
In `backend/campus_event/settings.py`, uncomment and update:

```python
# Gmail SMTP settings (for production - uncomment to enable)
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = 'thoeunsoklin1209@gmail.com'  # Your email
EMAIL_HOST_PASSWORD = 'YOUR_16_CHARACTER_APP_PASSWORD'  # Paste here
DEFAULT_FROM_EMAIL = 'thoeunsoklin1209@gmail.com'
EMAIL_SUBJECT_PREFIX = '[CluboraX] '
```

### Step 4: Restart Django Server
```bash
# Stop current server
taskkill /F /IM python.exe

# Start new server
cd backend
python manage.py runserver
```

### Step 5: Test Email Delivery
```bash
# Test with the forgot password API
curl -X POST http://localhost:8000/api/auth/password-reset/ \
  -H "Content-Type: application/json" \
  -d '{"email":"thoeunsoklin1209@gmail.com"}'
```

## Troubleshooting Gmail Issues

### Common Error: "Username and Password not accepted"
**Solution**: The app password is incorrect or expired.

1. **Delete old app passwords** at https://myaccount.google.com/apppasswords
2. **Generate a new app password** following Step 2 above
3. **Copy without spaces** (e.g., `abcd efgh ijkl mnop` → `abcdefghijklmnop`)
4. **Update settings** with the new password

### Common Error: "Less secure app access"
**Solution**: This error doesn't apply to app passwords.

- App passwords work even if "Less secure app access" is turned off
- Just ensure 2FA is enabled and use the app password

### Alternative SMTP Configuration
If port 587 doesn't work, try port 465 with SSL:

```python
EMAIL_PORT = 465
EMAIL_USE_SSL = True
EMAIL_USE_TLS = False
```

## Current Working Setup (Development)

### Console Backend (Current)
- ✅ **Emails appear in Django console**
- ✅ **Full email content visible**
- ✅ **No authentication required**
- ✅ **Perfect for development**

### Real Gmail SMTP (Production Ready)
- 🔄 **Needs app password setup**
- ✅ **Sends real emails to inbox**
- ✅ **Professional delivery**
- ✅ **Production ready**

## Testing the Complete Flow

### 1. Forgot Password Request
```bash
POST /api/auth/password-reset/
{
  "email": "thoeunsoklin1209@gmail.com"
}
```

### 2. Check Email (Console or Gmail)
- **Console**: Look in Django server output
- **Gmail**: Check your inbox for reset email

### 3. Password Reset Confirmation
```bash
POST /api/auth/password-reset-confirm/
{
  "token": "TOKEN_FROM_EMAIL",
  "new_password": "NewPassword123!"
}
```

### 4. Login with New Password
```bash
POST /api/auth/login/
{
  "email": "thoeunsoklin1209@gmail.com",
  "password": "NewPassword123!"
}
```

## Production Deployment

When deploying to production:

1. **Use Gmail SMTP** (not console backend)
2. **Store app password securely** (environment variables)
3. **Test email delivery** before going live
4. **Monitor email deliverability**

## Alternative Email Services

If Gmail continues to have issues:

### SendGrid (Recommended)
- **Free**: 100 emails/day
- **Reliable**: Professional email service
- **Easy**: Django integration available

### Mailgun
- **Free**: 1000 emails/month
- **Professional**: Advanced features
- **Reliable**: Good deliverability

## Security Notes

- ✅ **App passwords are secure** - can be revoked anytime
- ✅ **No regular password stored** in code
- ✅ **Tokens expire** after 24 hours
- ✅ **Professional email templates** with security notices

## Support

If you need help with Gmail setup:

1. **Check 2FA is enabled**
2. **Generate fresh app password**
3. **Copy password without spaces**
4. **Update Django settings**
5. **Restart server and test**

The email system is fully functional - just need to complete the Gmail app password setup for real email delivery!
