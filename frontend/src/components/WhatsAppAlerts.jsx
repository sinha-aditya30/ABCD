import React, { useState, useEffect } from 'react';
import { Send, Phone, CheckCircle, AlertCircle, Settings, History } from 'lucide-react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';
import { 
  sendWhatsApp, 
  testConnection, 
  getTemplates, 
  formatPhoneNumber, 
  isValidPhoneNumber 
} from '../lib/notify';

/**
 * WhatsAppAlerts Component
 * 
 * Allows admins to:
 * - Configure and send WhatsApp alerts using Twilio (or mock)
 * - Choose from predefined templates
 * - Test message delivery
 * - View send history
 * 
 * Templates:
 * - Low Stock Alert
 * - Purchase Order Approved
 * - Anomaly Detected
 * - Restock Reminder
 * 
 * Configuration:
 * - Requires backend with Twilio credentials (see server/notify.js)
 * - Falls back to mock mode if credentials not configured
 */

const WhatsAppAlerts = ({ inventory = [], purchaseOrders = [] }) => {
  const [isConfigured, setIsConfigured] = useState(false);
  const [isMock, setIsMock] = useState(true);
  const [provider, setProvider] = useState('none');
  
  const [selectedTemplate, setSelectedTemplate] = useState('low_stock');
  const [recipient, setRecipient] = useState('');
  const [customMessage, setCustomMessage] = useState('');
  const [messagePreview, setMessagePreview] = useState('');
  
  const [isSending, setIsSending] = useState(false);
  const [sendHistory, setSendHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  
  const { toast } = useToast();
  const templates = getTemplates();

  // Check notification system status on mount
  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    const status = await testConnection();
    setIsConfigured(status.configured || false);
    setIsMock(status.mock || true);
    setProvider(status.provider || 'none');
  };

  // Update message preview when template or inputs change
  useEffect(() => {
    updatePreview();
  }, [selectedTemplate, customMessage]);

  const updatePreview = () => {
    const template = templates[selectedTemplate];
    if (!template) {
      setMessagePreview(customMessage);
      return;
    }

    // Generate preview with sample data
    let preview = '';
    switch (selectedTemplate) {
      case 'low_stock':
        preview = template.message('A101', 5, 20);
        break;
      case 'po_approved':
        preview = template.message('PO-1001', 'ACME Supplies', '3 items');
        break;
      case 'anomaly_detected':
        preview = template.message('Sudden spike', 'A101', 'Demand increased 300%');
        break;
      case 'restock_reminder':
        preview = template.message('A101', 50);
        break;
      default:
        preview = customMessage;
    }
    setMessagePreview(preview);
  };

  const handleSendTest = async () => {
    // Validate inputs
    if (!recipient.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please enter a recipient phone number',
        variant: 'destructive',
      });
      return;
    }

    const formattedPhone = formatPhoneNumber(recipient);
    if (!isValidPhoneNumber(formattedPhone)) {
      toast({
        title: 'Validation Error',
        description: 'Invalid phone number. Use format: +1234567890',
        variant: 'destructive',
      });
      return;
    }

    if (!messagePreview.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Message cannot be empty',
        variant: 'destructive',
      });
      return;
    }

    setIsSending(true);

    try {
      const result = await sendWhatsApp({
        to: formattedPhone,
        message: messagePreview,
        template: selectedTemplate,
        metadata: {
          sentBy: 'admin',
          sentAt: new Date().toISOString(),
        },
      });

      if (result.success) {
        // Add to history
        const historyEntry = {
          id: result.messageId,
          to: formattedPhone,
          template: selectedTemplate,
          message: messagePreview.substring(0, 100) + '...',
          timestamp: new Date().toISOString(),
          mock: result.mock,
          provider: result.provider,
        };
        setSendHistory([historyEntry, ...sendHistory]);

        toast({
          title: result.mock ? '✅ Test Sent (Mock)' : '✅ Message Sent',
          description: result.mock 
            ? 'Message logged to console (Twilio not configured)'
            : `Delivered via ${result.provider}`,
        });

        // Clear form
        setRecipient('');
      } else {
        throw new Error(result.error || 'Failed to send message');
      }
    } catch (error) {
      toast({
        title: 'Send Failed',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsSending(false);
    }
  };

  const getRecipientSuggestions = () => {
    // Mock supplier/contact data
    return [
      { name: 'ACME Supplies', phone: '+1234567890', type: 'Supplier' },
      { name: 'Global Foods', phone: '+1234567891', type: 'Supplier' },
      { name: 'Store Manager', phone: '+1234567892', type: 'Staff' },
      { name: 'Warehouse Lead', phone: '+1234567893', type: 'Staff' },
    ];
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
              <Phone className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                WhatsApp Alerts
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Send notifications to suppliers and staff
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
            >
              <History className="w-4 h-4 mr-2" />
              History
            </Button>
          </div>
        </div>

        {/* Status Banner */}
        <div className={`mt-4 p-3 rounded-lg flex items-start gap-2 ${
          isMock 
            ? 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
            : 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
        }`}>
          {isMock ? (
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          ) : (
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p className={`text-sm font-medium ${
              isMock ? 'text-yellow-900 dark:text-yellow-100' : 'text-green-900 dark:text-green-100'
            }`}>
              {isMock ? 'Mock Mode Active' : `Connected via ${provider}`}
            </p>
            <p className={`text-xs mt-1 ${
              isMock ? 'text-yellow-700 dark:text-yellow-300' : 'text-green-700 dark:text-green-300'
            }`}>
              {isMock 
                ? 'Messages will be logged to console. Configure Twilio credentials in backend to send real messages.'
                : 'WhatsApp messages will be delivered via Twilio.'}
            </p>
          </div>
        </div>
      </div>

      {/* History Panel (Collapsible) */}
      {showHistory && (
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Send History
          </h4>
          {sendHistory.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No messages sent yet</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {sendHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {entry.to}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {entry.message}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {new Date(entry.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      entry.mock
                        ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200'
                        : 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'
                    }`}>
                      {entry.mock ? 'Mock' : 'Sent'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Message Composer */}
      <div className="p-6 space-y-4">
        {/* Template Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Message Template
          </label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {Object.entries(templates).map(([key, template]) => (
              <option key={key} value={key}>
                {template.name}
              </option>
            ))}
            <option value="custom">Custom Message</option>
          </select>
        </div>

        {/* Recipient Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Recipient Phone Number
          </label>
          <input
            type="tel"
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="+1234567890"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                     bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          {/* Quick Recipient Buttons */}
          <div className="mt-2 flex flex-wrap gap-2">
            {getRecipientSuggestions().map((contact) => (
              <button
                key={contact.phone}
                onClick={() => setRecipient(contact.phone)}
                className="text-xs px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 
                         rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {contact.name} ({contact.type})
              </button>
            ))}
          </div>
        </div>

        {/* Custom Message (if custom template) */}
        {selectedTemplate === 'custom' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Custom Message
            </label>
            <textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              rows={4}
              placeholder="Enter your custom message..."
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg
                       bg-white dark:bg-gray-700 text-gray-900 dark:text-white
                       focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}

        {/* Message Preview */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Message Preview
          </label>
          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 
                        min-h-[100px] whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">
            {messagePreview || 'Preview will appear here...'}
          </div>
        </div>

        {/* Send Button */}
        <div className="flex gap-3 pt-4">
          <Button
            onClick={handleSendTest}
            disabled={isSending || !recipient.trim() || !messagePreview.trim()}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white"
          >
            {isSending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send Test Message
              </>
            )}
          </Button>
          
          <Button
            variant="outline"
            onClick={checkStatus}
            className="px-6"
          >
            <Settings className="w-4 h-4 mr-2" />
            Check Status
          </Button>
        </div>

        {/* Configuration Help */}
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-xs font-medium text-blue-900 dark:text-blue-100 mb-2">
            📝 Configuration Required
          </p>
          <p className="text-xs text-blue-700 dark:text-blue-300">
            To send real WhatsApp messages, configure these environment variables in your backend:
          </p>
          <ul className="text-xs text-blue-700 dark:text-blue-300 mt-2 space-y-1 ml-4">
            <li>• TWILIO_ACCOUNT_SID</li>
            <li>• TWILIO_AUTH_TOKEN</li>
            <li>• TWILIO_WHATSAPP_FROM (e.g., whatsapp:+14155238886)</li>
          </ul>
          <p className="text-xs text-blue-700 dark:text-blue-300 mt-2">
            See <code className="bg-blue-100 dark:bg-blue-900 px-1 rounded">backend/server/notify.js</code> for details.
          </p>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppAlerts;
