/**
 * Notification Client Library
 * 
 * Provides client-side wrapper to send WhatsApp alerts via backend API.
 * Falls back to console logging if backend is unavailable or in mock mode.
 * 
 * Usage:
 *   import { sendWhatsApp, testConnection } from '../lib/notify';
 *   
 *   await sendWhatsApp({
 *     to: '+1234567890',
 *     message: 'Low stock alert for SKU A101',
 *     template: 'low_stock',
 *     metadata: { sku: 'A101', quantity: 5 }
 *   });
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Send WhatsApp message via backend API
 * 
 * @param {Object} params - Message parameters
 * @param {string} params.to - Recipient phone number (E.164 format, e.g., +1234567890)
 * @param {string} params.message - Message content
 * @param {string} [params.template] - Optional template name (low_stock, po_approved, anomaly_detected)
 * @param {Object} [params.metadata] - Optional metadata for logging/tracking
 * @returns {Promise<Object>} Response with success status and details
 */
export async function sendWhatsApp({ to, message, template = 'custom', metadata = {} }) {
  try {
    // Validate phone number format
    if (!to || !to.match(/^\+\d{10,15}$/)) {
      throw new Error('Invalid phone number. Use E.164 format (e.g., +1234567890)');
    }

    // Validate message
    if (!message || message.trim().length === 0) {
      throw new Error('Message cannot be empty');
    }

    const response = await fetch(`${API_BASE_URL}/api/notify/whatsapp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to,
        message,
        template,
        metadata,
        timestamp: new Date().toISOString(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Server error: ${response.status}`);
    }

    // Log success
    console.log('WhatsApp message sent:', {
      to,
      template,
      mock: data.mock || false,
      messageId: data.messageId,
    });

    return {
      success: true,
      mock: data.mock || false,
      messageId: data.messageId,
      provider: data.provider || 'unknown',
      data: data,
    };
  } catch (error) {
    console.error('Failed to send WhatsApp message:', error);
    
    // Fallback to console mock for development
    if (error.message.includes('fetch') || error.message.includes('Network')) {
      console.warn('Backend unavailable. Using console mock.');
      console.log('MOCK WhatsApp Message:', { to, message, template, metadata });
      
      return {
        success: true,
        mock: true,
        fallback: true,
        messageId: `mock_${Date.now()}`,
        provider: 'console',
        error: error.message,
      };
    }

    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Send SMS message (future implementation)
 * Currently uses same backend as WhatsApp
 */
export async function sendSMS({ to, message, metadata = {} }) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/notify/sms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to,
        message,
        metadata,
        timestamp: new Date().toISOString(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `Server error: ${response.status}`);
    }

    return {
      success: true,
      mock: data.mock || false,
      messageId: data.messageId,
      data: data,
    };
  } catch (error) {
    console.error('Failed to send SMS:', error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Test notification system connection
 * Returns configuration and status
 */
export async function testConnection() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/notify/status`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const data = await response.json();
    
    return {
      success: response.ok,
      configured: data.configured || false,
      provider: data.provider || 'none',
      mock: data.mock || false,
      capabilities: data.capabilities || [],
    };
  } catch (error) {
    console.error('Failed to test connection:', error);
    return {
      success: false,
      error: error.message,
      mock: true,
    };
  }
}

/**
 * Get message templates
 */
export function getTemplates() {
  return {
    low_stock: {
      name: 'Low Stock Alert',
      message: (sku, quantity, threshold) => 
        `⚠️ Low Stock Alert\n\nSKU: ${sku}\nCurrent: ${quantity} units\nThreshold: ${threshold} units\n\nAction required: Create purchase order`,
    },
    po_approved: {
      name: 'Purchase Order Approved',
      message: (poId, supplier, items) =>
        `✅ Purchase Order Approved\n\nPO #${poId}\nSupplier: ${supplier}\nItems: ${items}\n\nExpected delivery: 7-10 days`,
    },
    anomaly_detected: {
      name: 'Anomaly Detected',
      message: (type, sku, details) =>
        `🔍 Anomaly Detected\n\nType: ${type}\nSKU: ${sku}\n${details}\n\nPlease review immediately`,
    },
    restock_reminder: {
      name: 'Restock Reminder',
      message: (sku, recommendedQty) =>
        `📦 Restock Recommendation\n\nSKU: ${sku}\nRecommended: ${recommendedQty} units\n\nOptimal restock time detected`,
    },
  };
}

/**
 * Format phone number to E.164
 */
export function formatPhoneNumber(phone) {
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, '');
  
  // Add + prefix if not present
  if (!phone.startsWith('+')) {
    // Assume US/Canada if 10 digits
    if (digits.length === 10) {
      return `+1${digits}`;
    }
    return `+${digits}`;
  }
  
  return phone;
}

/**
 * Validate phone number
 */
export function isValidPhoneNumber(phone) {
  const formatted = formatPhoneNumber(phone);
  return /^\+\d{10,15}$/.test(formatted);
}

export default {
  sendWhatsApp,
  sendSMS,
  testConnection,
  getTemplates,
  formatPhoneNumber,
  isValidPhoneNumber,
};
