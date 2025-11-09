/**
 * Notification Server (Express/Node.js)
 * 
 * Provides endpoints to send WhatsApp and SMS notifications via Twilio.
 * Falls back to mock mode if Twilio credentials are not configured.
 * 
 * SECURITY NOTE:
 * - Never commit Twilio credentials to version control
 * - Use environment variables or secret management
 * - Validate and sanitize all inputs
 * - Implement rate limiting in production
 * 
 * Environment Variables (Required for Production):
 * - TWILIO_ACCOUNT_SID: Your Twilio Account SID
 * - TWILIO_AUTH_TOKEN: Your Twilio Auth Token
 * - TWILIO_WHATSAPP_FROM: Your Twilio WhatsApp number (e.g., whatsapp:+14155238886)
 * - TWILIO_SMS_FROM: Your Twilio SMS number (optional, for SMS support)
 * 
 * Installation:
 *   npm install express twilio cors dotenv
 * 
 * Usage:
 *   node server/notify.js
 *   # or integrate into existing Express app
 */

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Check if Twilio is configured
const TWILIO_CONFIGURED = !!(
  process.env.TWILIO_ACCOUNT_SID &&
  process.env.TWILIO_AUTH_TOKEN &&
  process.env.TWILIO_WHATSAPP_FROM
);

let twilioClient = null;

if (TWILIO_CONFIGURED) {
  try {
    const twilio = require('twilio');
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    console.log('✅ Twilio client initialized');
  } catch (error) {
    console.error('❌ Failed to initialize Twilio:', error.message);
    console.log('📝 Falling back to mock mode');
  }
} else {
  console.log('⚠️  Twilio not configured. Running in MOCK mode.');
  console.log('   Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_FROM to enable.');
}

/**
 * POST /api/notify/whatsapp
 * Send WhatsApp message
 * 
 * Body:
 * {
 *   "to": "+1234567890",
 *   "message": "Alert message",
 *   "template": "low_stock",
 *   "metadata": {}
 * }
 */
app.post('/api/notify/whatsapp', async (req, res) => {
  const { to, message, template = 'custom', metadata = {} } = req.body;

  // Validate inputs
  if (!to || !message) {
    return res.status(400).json({
      error: 'Missing required fields: to, message',
    });
  }

  // Validate phone number format (E.164)
  if (!/^\+\d{10,15}$/.test(to)) {
    return res.status(400).json({
      error: 'Invalid phone number format. Use E.164 format (e.g., +1234567890)',
    });
  }

  // Format WhatsApp number
  const whatsappTo = to.startsWith('whatsapp:') ? to : `whatsapp:${to}`;

  try {
    if (twilioClient && TWILIO_CONFIGURED) {
      // PRODUCTION: Send via Twilio
      const twilioMessage = await twilioClient.messages.create({
        from: process.env.TWILIO_WHATSAPP_FROM,
        to: whatsappTo,
        body: message,
      });

      console.log('✅ WhatsApp sent via Twilio:', {
        messageId: twilioMessage.sid,
        to: whatsappTo,
        template,
        status: twilioMessage.status,
      });

      return res.json({
        success: true,
        mock: false,
        provider: 'twilio',
        messageId: twilioMessage.sid,
        status: twilioMessage.status,
        to: whatsappTo,
        timestamp: new Date().toISOString(),
      });
    } else {
      // MOCK MODE: Log and return success
      const mockMessageId = `mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      console.log('📝 MOCK WhatsApp Message:', {
        messageId: mockMessageId,
        to: whatsappTo,
        message: message.substring(0, 100) + (message.length > 100 ? '...' : ''),
        template,
        metadata,
        timestamp: new Date().toISOString(),
      });

      return res.json({
        success: true,
        mock: true,
        provider: 'console',
        messageId: mockMessageId,
        status: 'delivered',
        to: whatsappTo,
        timestamp: new Date().toISOString(),
        note: 'This is a mock response. Configure Twilio to send real messages.',
      });
    }
  } catch (error) {
    console.error('❌ Failed to send WhatsApp:', error);
    
    return res.status(500).json({
      error: error.message,
      code: error.code || 'UNKNOWN_ERROR',
      details: error.moreInfo || null,
    });
  }
});

/**
 * POST /api/notify/sms
 * Send SMS message
 */
app.post('/api/notify/sms', async (req, res) => {
  const { to, message, metadata = {} } = req.body;

  if (!to || !message) {
    return res.status(400).json({
      error: 'Missing required fields: to, message',
    });
  }

  if (!/^\+\d{10,15}$/.test(to)) {
    return res.status(400).json({
      error: 'Invalid phone number format. Use E.164 format (e.g., +1234567890)',
    });
  }

  try {
    if (twilioClient && TWILIO_CONFIGURED && process.env.TWILIO_SMS_FROM) {
      // PRODUCTION: Send via Twilio SMS
      const twilioMessage = await twilioClient.messages.create({
        from: process.env.TWILIO_SMS_FROM,
        to: to,
        body: message,
      });

      console.log('✅ SMS sent via Twilio:', {
        messageId: twilioMessage.sid,
        to,
        status: twilioMessage.status,
      });

      return res.json({
        success: true,
        mock: false,
        provider: 'twilio',
        messageId: twilioMessage.sid,
        status: twilioMessage.status,
        to,
        timestamp: new Date().toISOString(),
      });
    } else {
      // MOCK MODE
      const mockMessageId = `mock_sms_${Date.now()}`;
      
      console.log('📝 MOCK SMS Message:', {
        messageId: mockMessageId,
        to,
        message: message.substring(0, 100),
        metadata,
        timestamp: new Date().toISOString(),
      });

      return res.json({
        success: true,
        mock: true,
        provider: 'console',
        messageId: mockMessageId,
        status: 'delivered',
        to,
        timestamp: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('❌ Failed to send SMS:', error);
    
    return res.status(500).json({
      error: error.message,
      code: error.code || 'UNKNOWN_ERROR',
    });
  }
});

/**
 * GET /api/notify/status
 * Check notification system status
 */
app.get('/api/notify/status', (req, res) => {
  res.json({
    configured: TWILIO_CONFIGURED,
    mock: !TWILIO_CONFIGURED,
    provider: TWILIO_CONFIGURED ? 'twilio' : 'console',
    capabilities: TWILIO_CONFIGURED 
      ? ['whatsapp', process.env.TWILIO_SMS_FROM ? 'sms' : null].filter(Boolean)
      : ['mock'],
    timestamp: new Date().toISOString(),
  });
});

/**
 * Example: Automatic PO Approval Notification
 * 
 * This shows how to integrate notifications into your existing API.
 * When a PO is approved, automatically send WhatsApp to supplier.
 */
app.post('/api/po/:poId/approve', async (req, res) => {
  const { poId } = req.params;
  const { supplierPhone, supplierName, items } = req.body;

  try {
    // 1. Approve PO in database (your existing logic)
    // await approvePO(poId);

    // 2. Send WhatsApp notification to supplier
    if (supplierPhone) {
      const message = `✅ Purchase Order Approved\n\nPO #${poId}\nSupplier: ${supplierName}\nItems: ${items || 'See attached'}\n\nExpected delivery: 7-10 days\n\nThank you for your partnership!`;

      // Call our own WhatsApp endpoint
      const notifyResponse = await fetch('http://localhost:5000/api/notify/whatsapp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: supplierPhone,
          message,
          template: 'po_approved',
          metadata: { poId, supplierName },
        }),
      });

      const notifyData = await notifyResponse.json();
      console.log('PO approval notification sent:', notifyData);
    }

    res.json({
      success: true,
      poId,
      approved: true,
      notificationSent: !!supplierPhone,
    });
  } catch (error) {
    console.error('Failed to approve PO:', error);
    res.status(500).json({
      error: error.message,
    });
  }
});

// Start server (if run directly)
if (require.main === module) {
  const PORT = process.env.NOTIFY_PORT || 5001;
  app.listen(PORT, () => {
    console.log(`\n🚀 Notification Server running on http://localhost:${PORT}`);
    console.log(`   Mode: ${TWILIO_CONFIGURED ? 'PRODUCTION (Twilio)' : 'MOCK (Console)'}`);
    console.log('\n📡 Endpoints:');
    console.log(`   POST http://localhost:${PORT}/api/notify/whatsapp`);
    console.log(`   POST http://localhost:${PORT}/api/notify/sms`);
    console.log(`   GET  http://localhost:${PORT}/api/notify/status`);
    
    if (!TWILIO_CONFIGURED) {
      console.log('\n⚠️  To enable Twilio, set these environment variables:');
      console.log('   TWILIO_ACCOUNT_SID=your_account_sid');
      console.log('   TWILIO_AUTH_TOKEN=your_auth_token');
      console.log('   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886');
      console.log('   TWILIO_SMS_FROM=+1234567890 (optional, for SMS)');
    }
    console.log();
  });
}

module.exports = app;
