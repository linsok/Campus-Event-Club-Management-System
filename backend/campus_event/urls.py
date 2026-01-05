from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from accounts.views import health_check  # Import health_check

urlpatterns = [
    path('admin/', admin.site.urls),
    
    # API URLs
    path('api/auth/', include('accounts.urls')),
    path('api/events/', include('events.urls')),
    path('api/clubs/', include('clubs.urls')),
    path('api/gallery/', include('gallery.urls')),
    path('api/notifications/', include('notifications.urls')),
    path('api/proposals/', include('proposals.urls')),
    path('api/payments/', include('payments.urls')),
    path('api/ai-advisor/', include('ai_advisor.urls')),

    # Health check endpoint
    path('api/health/', health_check, name='api_health'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)