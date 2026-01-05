"""
BAKONG Payment Service Integration
This module handles integration with BAKONG payment system for Cambodia
"""

import requests
import json
import uuid
import hashlib
import hmac
import base64
from datetime import datetime, timedelta
from django.conf import settings
from django.utils import timezone
from .models import Payment, BakongTransaction
import logging

logger = logging.getLogger(__name__)

class BakongPaymentService:
    """
    BAKONG Payment Service for handling Cambodia's national payment system
    """
    
    def __init__(self):
        # BAKONG API Configuration
        self.base_url = getattr(settings, 'BAKONG_API_URL', 'https://api.bakong.nbc.gov.kh')
        self.merchant_id = getattr(settings, 'BAKONG_MERCHANT_ID', '')
        self.api_key = getattr(settings, 'BAKONG_API_KEY', '')
        self.api_secret = getattr(settings, 'BAKONG_API_SECRET', '')
        self.webhook_url = getattr(settings, 'BAKONG_WEBHOOK_URL', '')
        
    def generate_signature(self, payload):
        """Generate HMAC-SHA256 signature for BAKONG API requests"""
        if not self.api_secret:
            return None
            
        # Convert payload to JSON string
        payload_str = json.dumps(payload, separators=(',', ':'), sort_keys=True)
        
        # Generate HMAC-SHA256 signature
        signature = hmac.new(
            self.api_secret.encode('utf-8'),
            payload_str.encode('utf-8'),
            hashlib.sha256
        ).hexdigest()
        
        return signature
    
    def create_payment_request(self, amount, description, user_info, event_info=None):
        """
        Create a payment request with BAKONG
        
        Args:
            amount (float): Payment amount in USD/KHR
            description (str): Payment description
            user_info (dict): User information
            event_info (dict): Event information (optional)
        
        Returns:
            dict: Payment response with QR code and transaction details
        """
        try:
            # Generate unique transaction ID
            transaction_id = f"BK{timezone.now().strftime('%Y%m%d')}{str(uuid.uuid4())[:8].upper()}"
            
            # Prepare payment payload
            payload = {
                "merchant_id": self.merchant_id,
                "transaction_id": transaction_id,
                "amount": float(amount),
                "currency": "USD",  # Can be "KHR" for Cambodian Riel
                "description": description,
                "return_url": f"{self.webhook_url}/payment/return",
                "notify_url": f"{self.webhook_url}/payment/notify",
                "customer_info": {
                    "name": user_info.get('full_name', ''),
                    "email": user_info.get('email', ''),
                    "phone": user_info.get('phone', ''),
                },
                "metadata": {
                    "user_id": user_info.get('id'),
                    "event_id": event_info.get('id') if event_info else None,
                    "event_title": event_info.get('title') if event_info else None,
                }
            }
            
            # Add signature
            signature = self.generate_signature(payload)
            if signature:
                payload['signature'] = signature
            
            # Make API request to BAKONG
            headers = {
                'Content-Type': 'application/json',
                'X-API-Key': self.api_key,
            }
            
            response = requests.post(
                f"{self.base_url}/v1/payment/create",
                json=payload,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                
                # Save transaction record
                bakong_tx = BakongTransaction.objects.create(
                    transaction_id=transaction_id,
                    bakong_transaction_id=result.get('bakong_transaction_id'),
                    amount=amount,
                    currency='USD',
                    description=description,
                    status='pending',
                    qr_code_data=result.get('qr_code'),
                    payment_url=result.get('payment_url'),
                    expiry_time=timezone.now() + timedelta(minutes=15),
                    user_id=user_info.get('id'),
                    event_id=event_info.get('id') if event_info else None,
                    request_payload=payload,
                    response_data=result
                )
                
                return {
                    'success': True,
                    'transaction_id': transaction_id,
                    'qr_code': result.get('qr_code'),
                    'payment_url': result.get('payment_url'),
                    'expiry_time': bakong_tx.expiry_time,
                    'amount': amount,
                    'description': description
                }
            else:
                logger.error(f"BAKONG API Error: {response.status_code} - {response.text}")
                return {
                    'success': False,
                    'error': f"Failed to create payment: {response.text}"
                }
                
        except requests.RequestException as e:
            logger.error(f"BAKONG Request Error: {str(e)}")
            return {
                'success': False,
                'error': f"Payment service unavailable: {str(e)}"
            }
        except Exception as e:
            logger.error(f"BAKONG Payment Error: {str(e)}")
            return {
                'success': False,
                'error': f"Payment processing error: {str(e)}"
            }
    
    def check_payment_status(self, transaction_id):
        """
        Check the status of a BAKONG payment
        
        Args:
            transaction_id (str): Transaction ID to check
        
        Returns:
            dict: Payment status information
        """
        try:
            payload = {
                "merchant_id": self.merchant_id,
                "transaction_id": transaction_id,
            }
            
            signature = self.generate_signature(payload)
            if signature:
                payload['signature'] = signature
            
            headers = {
                'Content-Type': 'application/json',
                'X-API-Key': self.api_key,
            }
            
            response = requests.post(
                f"{self.base_url}/v1/payment/status",
                json=payload,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                
                # Update transaction record
                try:
                    bakong_tx = BakongTransaction.objects.get(transaction_id=transaction_id)
                    bakong_tx.status = result.get('status', 'unknown')
                    bakong_tx.bakong_transaction_id = result.get('bakong_transaction_id')
                    bakong_tx.paid_at = timezone.now() if result.get('status') == 'paid' else None
                    bakong_tx.response_data = result
                    bakong_tx.save()
                except BakongTransaction.DoesNotExist:
                    logger.warning(f"Transaction {transaction_id} not found in database")
                
                return {
                    'success': True,
                    'status': result.get('status'),
                    'paid_at': bakong_tx.paid_at if 'bakong_tx' in locals() else None,
                    'amount': result.get('amount'),
                    'transaction_details': result
                }
            else:
                logger.error(f"BAKONG Status Check Error: {response.status_code} - {response.text}")
                return {
                    'success': False,
                    'error': f"Failed to check payment status: {response.text}"
                }
                
        except Exception as e:
            logger.error(f"BAKONG Status Check Error: {str(e)}")
            return {
                'success': False,
                'error': f"Status check error: {str(e)}"
            }
    
    def process_webhook(self, webhook_data):
        """
        Process BAKONG webhook notifications
        
        Args:
            webhook_data (dict): Webhook payload from BAKONG
        
        Returns:
            dict: Processing result
        """
        try:
            # Verify webhook signature
            signature = webhook_data.get('signature')
            if not signature:
                return {'success': False, 'error': 'Missing signature'}
            
            # Extract transaction info
            transaction_id = webhook_data.get('transaction_id')
            status = webhook_data.get('status')
            bakong_transaction_id = webhook_data.get('bakong_transaction_id')
            
            if not transaction_id or not status:
                return {'success': False, 'error': 'Missing required fields'}
            
            # Update transaction
            try:
                bakong_tx = BakongTransaction.objects.get(transaction_id=transaction_id)
                bakong_tx.status = status
                bakong_tx.bakong_transaction_id = bakong_transaction_id
                bakong_tx.webhook_data = webhook_data
                
                if status == 'paid':
                    bakong_tx.paid_at = timezone.now()
                    # Update associated payment record
                    self._update_payment_record(bakong_tx)
                
                bakong_tx.save()
                
                return {
                    'success': True,
                    'transaction_id': transaction_id,
                    'status': status
                }
                
            except BakongTransaction.DoesNotExist:
                logger.error(f"Webhook: Transaction {transaction_id} not found")
                return {'success': False, 'error': 'Transaction not found'}
                
        except Exception as e:
            logger.error(f"BAKONG Webhook Error: {str(e)}")
            return {
                'success': False,
                'error': f"Webhook processing error: {str(e)}"
            }
    
    def _update_payment_record(self, bakong_tx):
        """Update the associated Payment record when BAKONG transaction is paid"""
        try:
            # Find the associated payment record
            payment = Payment.objects.filter(
                reference_number=bakong_tx.transaction_id
            ).first()
            
            if payment:
                payment.status = 'approved'
                payment.verified_date = timezone.now()
                payment.admin_notes = f"Paid via BAKONG - Transaction ID: {bakong_tx.bakong_transaction_id}"
                payment.save()
                
                # Create notification for user
                from notifications.models import Notification
                Notification.objects.create(
                    recipient=payment.user,
                    notification_type='payment_approved',
                    title='Payment Successful',
                    message=f'Your payment of ${payment.amount} has been confirmed',
                    data={
                        'payment_id': payment.id,
                        'transaction_id': bakong_tx.transaction_id,
                        'amount': str(payment.amount)
                    }
                )
                
        except Exception as e:
            logger.error(f"Error updating payment record: {str(e)}")
    
    def refund_payment(self, transaction_id, reason="User requested refund"):
        """
        Process a refund for a BAKONG payment
        
        Args:
            transaction_id (str): Transaction ID to refund
            reason (str): Reason for refund
        
        Returns:
            dict: Refund result
        """
        try:
            payload = {
                "merchant_id": self.merchant_id,
                "transaction_id": transaction_id,
                "reason": reason,
            }
            
            signature = self.generate_signature(payload)
            if signature:
                payload['signature'] = signature
            
            headers = {
                'Content-Type': 'application/json',
                'X-API-Key': self.api_key,
            }
            
            response = requests.post(
                f"{self.base_url}/v1/payment/refund",
                json=payload,
                headers=headers,
                timeout=30
            )
            
            if response.status_code == 200:
                result = response.json()
                
                # Update transaction record
                try:
                    bakong_tx = BakongTransaction.objects.get(transaction_id=transaction_id)
                    bakong_tx.status = 'refunded'
                    bakong_tx.refund_reason = reason
                    bakong_tx.refund_data = result
                    bakong_tx.save()
                    
                    # Update payment record
                    payment = Payment.objects.filter(reference_number=transaction_id).first()
                    if payment:
                        payment.status = 'refunded'
                        payment.admin_notes = f"Refunded via BAKONG - {reason}"
                        payment.save()
                
                except BakongTransaction.DoesNotExist:
                    logger.warning(f"Refund: Transaction {transaction_id} not found")
                
                return {
                    'success': True,
                    'refund_id': result.get('refund_id'),
                    'status': 'refunded'
                }
            else:
                return {
                    'success': False,
                    'error': f"Refund failed: {response.text}"
                }
                
        except Exception as e:
            logger.error(f"BAKONG Refund Error: {str(e)}")
            return {
                'success': False,
                'error': f"Refund processing error: {str(e)}"
            }

# Create singleton instance
bakong_service = BakongPaymentService()
