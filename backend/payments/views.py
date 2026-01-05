from rest_framework import generics, permissions, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import viewsets
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from django.db.models import Sum, Count
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import Payment, RevenueSplit, FinancialReport, BakongTransaction
from events.models import Event
from clubs.models import Club
from .serializers import (
    PaymentSerializer, RevenueSplitSerializer, FinancialReportSerializer, BakongTransactionSerializer,
    ProcessPaymentSerializer, VerifyPaymentSerializer, GenerateQRCodeSerializer, CreateBakongPaymentSerializer
)
from accounts.permissions import IsOrganizerOrAdmin, IsAdminUser
from .bakong_service import bakong_service
import qrcode
import io
import base64
import uuid
import secrets
import json

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['payment_type', 'payment_method', 'status', 'event', 'club']
    search_fields = ['reference_number', 'user__email', 'user__username']
    ordering_fields = ['created_at', 'amount']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsOrganizerOrAdmin()]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return Payment.objects.all()
        elif user.role == 'organizer':
            # Organizers can see payments for their events
            return Payment.objects.filter(event__organizer=user)
        else:
            # Students can only see their own payments
            return Payment.objects.filter(user=user)

class BakongTransactionViewSet(viewsets.ModelViewSet):
    queryset = BakongTransaction.objects.all()
    serializer_class = BakongTransactionSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'currency']
    search_fields = ['transaction_id', 'bakong_transaction_id', 'user__email']
    ordering_fields = ['created_at', 'amount']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.IsAuthenticated()]
        return [IsOrganizerOrAdmin()]
    
    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin':
            return BakongTransaction.objects.all()
        elif user.role == 'organizer':
            return BakongTransaction.objects.filter(event__organizer=user)
        else:
            return BakongTransaction.objects.filter(user=user)

class RevenueSplitViewSet(viewsets.ModelViewSet):
    queryset = RevenueSplit.objects.all()
    serializer_class = RevenueSplitSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['split_type', 'is_processed']
    ordering_fields = ['created_at', 'total_revenue']
    
    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [IsOrganizerOrAdmin()]
        return [IsAdminUser()]

class FinancialReportViewSet(viewsets.ModelViewSet):
    queryset = FinancialReport.objects.all()
    serializer_class = FinancialReportSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['report_type']
    ordering_fields = ['created_at']
    
    def get_permissions(self):
        return [IsOrganizerOrAdmin()]

class CreateBakongPaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = CreateBakongPaymentSerializer(data=request.data)
        if serializer.is_valid():
            try:
                amount = serializer.validated_data['amount']
                description = serializer.validated_data['description']
                event_id = serializer.validated_data.get('event_id')
                club_id = serializer.validated_data.get('club_id')
                
                # Prepare user info
                user_info = {
                    'id': request.user.id,
                    'full_name': request.user.get_full_name() or request.user.username,
                    'email': request.user.email,
                    'phone': getattr(request.user, 'phone', ''),
                }
                
                # Prepare event info if available
                event_info = None
                if event_id:
                    try:
                        event = Event.objects.get(id=event_id)
                        event_info = {
                            'id': event.id,
                            'title': event.title,
                        }
                    except Event.DoesNotExist:
                        return Response({'error': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
                
                # Create BAKONG payment request
                result = bakong_service.create_payment_request(
                    amount=amount,
                    description=description,
                    user_info=user_info,
                    event_info=event_info
                )
                
                if result['success']:
                    # Create payment record
                    payment = Payment.objects.create(
                        payment_type='bakong_payment',
                        payment_method='bakong',
                        amount=amount,
                        reference_number=result['transaction_id'],
                        user=request.user,
                        event=event if event_id else None,
                        status='pending'
                    )
                    
                    return Response({
                        'success': True,
                        'payment_id': payment.id,
                        'transaction_id': result['transaction_id'],
                        'qr_code': result['qr_code'],
                        'payment_url': result['payment_url'],
                        'expiry_time': result['expiry_time'],
                        'amount': result['amount'],
                        'description': result['description']
                    }, status=status.HTTP_201_CREATED)
                else:
                    return Response(result, status=status.HTTP_400_BAD_REQUEST)
                    
            except Exception as e:
                return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CheckBakongStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request, transaction_id):
        try:
            result = bakong_service.check_payment_status(transaction_id)
            
            if result['success']:
                return Response(result)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class ProcessPaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        serializer = ProcessPaymentSerializer(data=request.data)
        if serializer.is_valid():
            try:
                payment_data = serializer.validated_data.copy()
                payment_method = payment_data.get('payment_method', 'manual')
                
                # Generate unique reference number
                reference_number = f"PAY-{timezone.now().strftime('%Y%m%d')}-{secrets.token_hex(4).upper()}"
                payment_data['reference_number'] = reference_number
                payment_data['user'] = request.user
                
                # Set event or club
                if payment_data.get('event_id'):
                    payment_data['event'] = Event.objects.get(id=payment_data.pop('event_id'))
                if payment_data.get('club_id'):
                    payment_data['club'] = Club.objects.get(id=payment_data.pop('club_id'))
                
                payment = Payment.objects.create(**payment_data)
                
                return Response({
                    'message': 'Payment submitted successfully',
                    'payment': PaymentSerializer(payment).data
                }, status=status.HTTP_201_CREATED)
                
            except Event.DoesNotExist:
                return Response({'error': 'Event not found'}, status=status.HTTP_404_NOT_FOUND)
            except Club.DoesNotExist:
                return Response({'error': 'Club not found'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class VerifyPaymentView(APIView):
    permission_classes = [IsOrganizerOrAdmin]
    
    def post(self, request):
        serializer = VerifyPaymentSerializer(data=request.data)
        if serializer.is_valid():
            try:
                payment = Payment.objects.get(id=serializer.validated_data['payment_id'])
                
                if payment.status != 'pending':
                    return Response({'error': 'Payment has already been processed'}, status=status.HTTP_400_BAD_REQUEST)
                
                payment.status = 'approved' if serializer.validated_data['approved'] else 'rejected'
                payment.admin_notes = serializer.validated_data.get('admin_notes', '')
                payment.verified_by = request.user
                payment.verified_date = timezone.now()
                payment.save()
                
                # If approved and it's a BAKONG payment, create revenue split
                if payment.status == 'approved' and payment.payment_type == 'bakong_payment':
                    event = payment.event
                    if event and event.ticket_type == 'paid':
                        # Create or update revenue split
                        revenue_split, created = RevenueSplit.objects.get_or_create(event=event)
                        revenue_split.total_revenue += payment.amount
                        revenue_split.calculate_splits()
                        revenue_split.save()
                
                return Response({
                    'message': f'Payment {payment.status} successfully',
                    'payment': PaymentSerializer(payment).data
                })
                
            except Payment.DoesNotExist:
                return Response({'error': 'Payment not found'}, status=status.HTTP_404_NOT_FOUND)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@method_decorator(csrf_exempt, name='dispatch')
class BakongWebhookView(APIView):
    permission_classes = []  # No authentication required for webhooks
    
    def post(self, request):
        try:
            webhook_data = json.loads(request.body)
            
            # Process webhook
            result = bakong_service.process_webhook(webhook_data)
            
            if result['success']:
                return Response({'status': 'success'}, status=status.HTTP_200_OK)
            else:
                return Response({'error': result['error']}, status=status.HTTP_400_BAD_REQUEST)
                
        except json.JSONDecodeError:
            return Response({'error': 'Invalid JSON'}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class RefundBakongPaymentView(APIView):
    permission_classes = [IsOrganizerOrAdmin]
    
    def post(self, request, transaction_id):
        reason = request.data.get('reason', 'User requested refund')
        
        try:
            result = bakong_service.refund_payment(transaction_id, reason)
            
            if result['success']:
                return Response(result)
            else:
                return Response(result, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class GenerateQRCodeView(APIView):
    permission_classes = [IsOrganizerOrAdmin]
    
    def post(self, request):
        serializer = GenerateQRCodeSerializer(data=request.data)
        if serializer.is_valid():
            try:
                amount = serializer.validated_data['amount']
                description = serializer.validated_data['description']
                
                # Generate QR code data (simplified for demo)
                qr_data = f"PAYMENT:{uuid.uuid4().hex}:{amount}:{description}"
                
                # Generate QR code image
                qr = qrcode.QRCode(version=1, box_size=10, border=5)
                qr.add_data(qr_data)
                qr.make(fit=True)
                
                img = qr.make_image(fill_color="black", back_color="white")
                buffer = io.BytesIO()
                img.save(buffer, format='PNG')
                qr_code_data = base64.b64encode(buffer.getvalue()).decode()
                
                return Response({
                    'qr_code': f"data:image/png;base64,{qr_code_data}",
                    'qr_data': qr_data,
                    'amount': amount,
                    'description': description
                })
                
            except Exception as e:
                return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class PaymentStatsView(APIView):
    permission_classes = [IsOrganizerOrAdmin]
    
    def get(self, request):
        user = request.user
        
        if user.role == 'admin':
            # Admin can see all stats
            stats = {
                'total_payments': Payment.objects.count(),
                'pending_payments': Payment.objects.filter(status='pending').count(),
                'approved_payments': Payment.objects.filter(status='approved').count(),
                'rejected_payments': Payment.objects.filter(status='rejected').count(),
                'total_revenue': Payment.objects.filter(status='approved').aggregate(total=Sum('amount'))['total'] or 0,
                'payments_by_type': Payment.objects.values('payment_type').annotate(count=Count('id')),
                'payments_by_method': Payment.objects.values('payment_method').annotate(count=Count('id')),
                'monthly_revenue': Payment.objects.filter(
                    status='approved',
                    created_at__month=timezone.now().month,
                    created_at__year=timezone.now().year
                ).aggregate(total=Sum('amount'))['total'] or 0,
                # BAKONG specific stats
                'bakong_transactions': BakongTransaction.objects.count(),
                'bakong_revenue': BakongTransaction.objects.filter(status='paid').aggregate(total=Sum('amount'))['total'] or 0,
                'bakong_pending': BakongTransaction.objects.filter(status='pending').count(),
                'bakong_paid': BakongTransaction.objects.filter(status='paid').count(),
            }
        else:
            # Organizers can only see their event payment stats
            stats = {
                'total_payments': Payment.objects.filter(event__organizer=user).count(),
                'pending_payments': Payment.objects.filter(event__organizer=user, status='pending').count(),
                'approved_payments': Payment.objects.filter(event__organizer=user, status='approved').count(),
                'rejected_payments': Payment.objects.filter(event__organizer=user, status='rejected').count(),
                'total_revenue': Payment.objects.filter(event__organizer=user, status='approved').aggregate(total=Sum('amount'))['total'] or 0,
                'payments_by_type': Payment.objects.filter(event__organizer=user).values('payment_type').annotate(count=Count('id')),
                'payments_by_method': Payment.objects.filter(event__organizer=user).values('payment_method').annotate(count=Count('id')),
                'monthly_revenue': Payment.objects.filter(
                    event__organizer=user,
                    status='approved',
                    created_at__month=timezone.now().month,
                    created_at__year=timezone.now().year
                ).aggregate(total=Sum('amount'))['total'] or 0,
                # BAKONG specific stats
                'bakong_transactions': BakongTransaction.objects.filter(event__organizer=user).count(),
                'bakong_revenue': BakongTransaction.objects.filter(event__organizer=user, status='paid').aggregate(total=Sum('amount'))['total'] or 0,
                'bakong_pending': BakongTransaction.objects.filter(event__organizer=user, status='pending').count(),
                'bakong_paid': BakongTransaction.objects.filter(event__organizer=user, status='paid').count(),
            }
        
        return Response(stats)
