from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'payments', views.PaymentViewSet)
router.register(r'revenue-splits', views.RevenueSplitViewSet)
router.register(r'financial-reports', views.FinancialReportViewSet)
router.register(r'bakong-transactions', views.BakongTransactionViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('process-payment/', views.ProcessPaymentView.as_view(), name='process_payment'),
    path('verify-payment/', views.VerifyPaymentView.as_view(), name='verify_payment'),
    path('create-bakong/', views.CreateBakongPaymentView.as_view(), name='create_bakong_payment'),
    path('check-bakong-status/<str:transaction_id>/', views.CheckBakongStatusView.as_view(), name='check_bakong_status'),
    path('bakong-webhook/', views.BakongWebhookView.as_view(), name='bakong_webhook'),
    path('refund-bakong/<str:transaction_id>/', views.RefundBakongPaymentView.as_view(), name='refund_bakong'),
    path('generate-qr/', views.GenerateQRCodeView.as_view(), name='generate_qr'),
    path('stats/', views.PaymentStatsView.as_view(), name='payment_stats'),
]
