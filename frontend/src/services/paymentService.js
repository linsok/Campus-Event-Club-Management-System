import api from './api';

export const paymentService = {
  // Create BAKONG payment
  createBakongPayment: async (paymentData) => {
    try {
      const response = await api.post('/api/payments/create-bakong/', paymentData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('BAKONG payment creation error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to create BAKONG payment'
      };
    }
  },

  // Check BAKONG payment status
  checkBakongStatus: async (transactionId) => {
    try {
      const response = await api.get(`/api/payments/check-bakong-status/${transactionId}/`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('BAKONG status check error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to check payment status'
      };
    }
  },

  // Process manual payment
  processPayment: async (paymentData) => {
    try {
      const response = await api.post('/api/payments/process-payment/', paymentData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Payment processing error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to process payment'
      };
    }
  },

  // Get payment statistics
  getPaymentStats: async () => {
    try {
      const response = await api.get('/api/payments/stats/');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Payment stats error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to get payment statistics'
      };
    }
  },

  // Get user payments
  getUserPayments: async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters);
      const response = await api.get(`/api/payments/payments/?${params}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Get payments error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to get payments'
      };
    }
  },

  // Get BAKONG transactions
  getBakongTransactions: async (filters = {}) => {
    try {
      const params = new URLSearchParams(filters);
      const response = await api.get(`/api/payments/bakong-transactions/?${params}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Get BAKONG transactions error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to get BAKONG transactions'
      };
    }
  },

  // Refund BAKONG payment
  refundBakongPayment: async (transactionId, reason) => {
    try {
      const response = await api.post(`/api/payments/refund-bakong/${transactionId}/`, { reason });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('BAKONG refund error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to refund payment'
      };
    }
  },

  // Generate QR code
  generateQRCode: async (qrData) => {
    try {
      const response = await api.post('/api/payments/generate-qr/', qrData);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('QR code generation error:', error.response?.data || error.message);
      return {
        success: false,
        message: error.response?.data?.error || 'Failed to generate QR code'
      };
    }
  }
};

export default paymentService;
