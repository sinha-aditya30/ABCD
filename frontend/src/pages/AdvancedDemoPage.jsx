import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import VoiceAssistant from '../components/VoiceAssistant';
import WhatsAppAlerts from '../components/WhatsAppAlerts';
import Shelf3DViewer from '../components/Shelf3DViewer';
import ESGImpactCard from '../components/ESGImpactCard';
import AIObjectDetection from '../components/AIObjectDetection';
import { useToast } from '../hooks/use-toast';

/**
 * Advanced Demo Page
 * 
 * Showcases "wow factor" features of AIMS:
 * 1. Voice Assistant - Voice commands for navigation and actions
 * 2. WhatsApp Alerts - Real-time notifications via Twilio
 * 3. 3D Shelf Viewer - Interactive 3D inventory visualization
 * 4. ESG Impact - Sustainability metrics and impact scoring
 * 
 * This page demonstrates the cutting-edge capabilities of the system
 * and how they integrate with the core inventory management features.
 */

const AdvancedDemoPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [selectedTab, setSelectedTab] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showPOModal, setShowPOModal] = useState(false);
  const [poSku, setPoSku] = useState('');

  // Voice command handlers
  const handleShowLowStock = () => {
    toast({
      title: 'Navigating to Low Stock',
      description: 'Showing items below threshold...',
    });
    navigate('/dashboard?filter=low-stock');
  };

  const handleShowAnomalies = () => {
    toast({
      title: 'Navigating to Alerts',
      description: 'Showing anomalies and alerts...',
    });
    navigate('/dashboard?view=alerts');
  };

  const handleCreatePO = (sku) => {
    setPoSku(sku);
    setShowPOModal(true);
    toast({
      title: 'Create Purchase Order',
      description: `Opening PO form for SKU ${sku}`,
    });
  };

  const handleShowESG = () => {
    setSelectedTab('esg');
    toast({
      title: 'ESG Impact Dashboard',
      description: 'Showing sustainability metrics...',
    });
  };

  const handleNavigate = (route) => {
    navigate(route);
  };

  // 3D Viewer handlers
  const handleSelectItem = (item) => {
    setSelectedItem(item);
    toast({
      title: 'Item Selected',
      description: `${item.sku} - ${item.name}`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/dashboard')}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Advanced Features Demo
                  </h1>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Voice Control • WhatsApp • 3D Visualization • ESG Impact
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          <TabButton
            active={selectedTab === 'all'}
            onClick={() => setSelectedTab('all')}
          >
            All Features
          </TabButton>
          <TabButton
            active={selectedTab === 'ai-detection'}
            onClick={() => setSelectedTab('ai-detection')}
          >
            🤖 AI Detection
          </TabButton>
          <TabButton
            active={selectedTab === 'voice'}
            onClick={() => setSelectedTab('voice')}
          >
            🎤 Voice Assistant
          </TabButton>
          <TabButton
            active={selectedTab === 'whatsapp'}
            onClick={() => setSelectedTab('whatsapp')}
          >
            💬 WhatsApp Alerts
          </TabButton>
          <TabButton
            active={selectedTab === '3d'}
            onClick={() => setSelectedTab('3d')}
          >
            📦 3D Shelf Viewer
          </TabButton>
          <TabButton
            active={selectedTab === 'esg'}
            onClick={() => setSelectedTab('esg')}
          >
            🌱 ESG Impact
          </TabButton>
        </div>

        {/* Content Area */}
        <div className="space-y-6 pb-8">
          {/* AI Object Detection */}
          {(selectedTab === 'all' || selectedTab === 'ai-detection') && (
            <Section
              title="AI-Powered Object Detection"
              description="Real-time product recognition using YOLOv5 and TensorFlow. Automatically detects, counts, and updates inventory from camera feeds."
              badge="Computer Vision"
            >
              <AIObjectDetection
                onInventoryUpdate={() => {
                  toast({
                    title: 'Inventory Updated',
                    description: 'Stock levels synchronized from AI detection',
                  });
                }}
                onDetectionComplete={(detections) => {
                  toast({
                    title: 'Detection Complete',
                    description: `Found ${detections.length} product(s)`,
                  });
                }}
              />
            </Section>
          )}

          {/* Voice Assistant */}
          {(selectedTab === 'all' || selectedTab === 'voice') && (
            <Section
              title="Voice Assistant"
              description="Control your inventory system with voice commands. Try saying 'Show low stock items' or 'Create PO for SKU A101'."
              badge="AI-Powered"
            >
              <VoiceAssistant
                onShowLowStock={handleShowLowStock}
                onShowAnomalies={handleShowAnomalies}
                onCreatePO={handleCreatePO}
                onShowESG={handleShowESG}
                onNavigate={handleNavigate}
              />
            </Section>
          )}

          {/* WhatsApp Alerts */}
          {(selectedTab === 'all' || selectedTab === 'whatsapp') && (
            <Section
              title="WhatsApp Alerts"
              description="Send real-time alerts to suppliers and staff via WhatsApp. Powered by Twilio with automatic fallback to mock mode."
              badge="Real-time"
            >
              <WhatsAppAlerts />
            </Section>
          )}

          {/* 3D Shelf Viewer */}
          {(selectedTab === 'all' || selectedTab === '3d') && (
            <Section
              title="3D Shelf Visualization"
              description="Interactive 3D view of your inventory. Rotate, zoom, and click items to see details. Color-coded by stock status."
              badge="Interactive"
            >
              <Shelf3DViewer
                onSelectItem={handleSelectItem}
                onCreatePO={handleCreatePO}
              />
            </Section>
          )}

          {/* ESG Impact */}
          {(selectedTab === 'all' || selectedTab === 'esg') && (
            <Section
              title="ESG Impact Dashboard"
              description="Track your environmental, social, and governance impact. See how inventory optimization reduces waste and saves resources."
              badge="Sustainability"
            >
              <ESGImpactCard showTrends showDetails />
            </Section>
          )}

          {/* Feature Overview Cards */}
          {selectedTab === 'all' && (
            <div className="mt-8 grid md:grid-cols-2 gap-6">
              <FeatureCard
                title="Why These Features Matter"
                items={[
                  {
                    icon: '🎤',
                    text: 'Voice Assistant: Hands-free operation for warehouse staff',
                  },
                  {
                    icon: '💬',
                    text: 'WhatsApp Alerts: Instant communication with suppliers',
                  },
                  {
                    icon: '📦',
                    text: '3D Visualization: Better spatial understanding of inventory',
                  },
                  {
                    icon: '🌱',
                    text: 'ESG Impact: Demonstrate sustainability commitments',
                  },
                ]}
              />
              
              <FeatureCard
                title="Technical Stack"
                items={[
                  {
                    icon: '🧠',
                    text: 'Web Speech API for voice recognition & synthesis',
                  },
                  {
                    icon: '☁️',
                    text: 'Twilio API for WhatsApp messaging (with mock fallback)',
                  },
                  {
                    icon: '🎨',
                    text: 'Three.js / react-three-fiber for 3D rendering',
                  },
                  {
                    icon: '📊',
                    text: 'Custom ESG calculator with industry-standard metrics',
                  },
                ]}
              />
            </div>
          )}
        </div>
      </div>

      {/* PO Modal (Simple) */}
      {showPOModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Create Purchase Order
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              Creating PO for SKU: <strong>{poSku}</strong>
            </p>
            <div className="space-y-3">
              <input
                type="number"
                placeholder="Quantity"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
              />
              <input
                type="text"
                placeholder="Supplier"
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg"
              />
            </div>
            <div className="flex gap-3 mt-6">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowPOModal(false)}
              >
                Cancel
              </Button>
              <Button
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                onClick={() => {
                  toast({
                    title: 'PO Created',
                    description: `Purchase order for ${poSku} created successfully`,
                  });
                  setShowPOModal(false);
                }}
              >
                Create
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Section Component
const Section = ({ title, description, badge, children }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {title}
            </h2>
            {badge && (
              <span className="px-3 py-1 text-xs font-semibold bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 rounded-full">
                {badge}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {description}
          </p>
        </div>
      </div>
    </div>
    <div className="p-6">
      {children}
    </div>
  </div>
);

// Tab Button Component
const TabButton = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors ${
      active
        ? 'bg-blue-600 text-white shadow-lg'
        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
    }`}
  >
    {children}
  </button>
);

// Feature Card Component
const FeatureCard = ({ title, items }) => (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-6">
    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
      {title}
    </h3>
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={index} className="flex items-start gap-3">
          <span className="text-2xl flex-shrink-0">{item.icon}</span>
          <p className="text-sm text-gray-600 dark:text-gray-400 pt-1">
            {item.text}
          </p>
        </li>
      ))}
    </ul>
  </div>
);

export default AdvancedDemoPage;
