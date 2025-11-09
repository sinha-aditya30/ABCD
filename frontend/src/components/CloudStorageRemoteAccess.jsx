import React, { useState, useEffect } from 'react';
import { Cloud, CloudUpload, CloudDownload, Server, Shield, Lock, RefreshCw, Check, X, Smartphone, Monitor } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

/**
 * Cloud Storage & Remote Access Component
 * 
 * Feature 9: Cloud Storage & Remote Access
 * - All inventory data stored securely in the cloud
 * - Monitor and manage shelves remotely from any device
 * - Real-time synchronization
 * - Secure encrypted communication
 */

const CloudStorageRemoteAccess = () => {
  const [cloudStatus, setCloudStatus] = useState({
    connected: true,
    lastSync: new Date(),
    dataSize: 0,
    syncStatus: 'synced',
    devices: []
  });
  
  const [syncHistory, setSyncHistory] = useState([]);
  const [securityStatus, setSecurityStatus] = useState({
    encryption: 'AES-256',
    ssl: true,
    authentication: '2FA Enabled',
    backups: 'Daily'
  });

  // Simulate cloud sync
  const performSync = async () => {
    setCloudStatus(prev => ({ ...prev, syncStatus: 'syncing' }));
    
    // Simulate sync operation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const newSync = {
      id: Date.now(),
      timestamp: new Date(),
      direction: 'bidirectional',
      itemsSynced: Math.floor(Math.random() * 50) + 10,
      status: 'success',
      duration: Math.floor(Math.random() * 3000) + 500
    };
    
    setSyncHistory(prev => [newSync, ...prev].slice(0, 10));
    
    setCloudStatus(prev => ({
      ...prev,
      lastSync: new Date(),
      syncStatus: 'synced',
      dataSize: prev.dataSize + Math.random() * 0.5
    }));
  };

  // Simulate device connections
  useEffect(() => {
    const devices = [
      {
        id: 1,
        name: 'Dashboard - Desktop',
        type: 'desktop',
        location: 'Main Office',
        lastActive: new Date(),
        status: 'online'
      },
      {
        id: 2,
        name: 'Mobile App - Manager',
        type: 'mobile',
        location: 'Store Floor',
        lastActive: new Date(Date.now() - 300000),
        status: 'online'
      },
      {
        id: 3,
        name: 'Tablet - Warehouse',
        type: 'tablet',
        location: 'Warehouse',
        lastActive: new Date(Date.now() - 1800000),
        status: 'idle'
      }
    ];
    
    setCloudStatus(prev => ({
      ...prev,
      devices
    }));

    // Auto-sync every 30 seconds
    const interval = setInterval(() => {
      if (cloudStatus.connected && cloudStatus.syncStatus === 'synced') {
        performSync();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Format file size
  const formatSize = (mb) => {
    if (mb < 1) return `${(mb * 1024).toFixed(0)} KB`;
    return `${mb.toFixed(2)} MB`;
  };

  // Format time ago
  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <Cloud className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Cloud Storage & Remote Access
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Secure cloud sync • Access from anywhere • Real-time updates
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Badge variant={cloudStatus.connected ? 'success' : 'destructive'}>
              {cloudStatus.connected ? '✓ Connected' : '✗ Disconnected'}
            </Badge>
            <Badge variant={cloudStatus.syncStatus === 'synced' ? 'success' : 'default'}>
              {cloudStatus.syncStatus === 'synced' ? '✓ Synced' : '⟳ Syncing...'}
            </Badge>
          </div>
        </div>

        {/* Cloud Status Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <Server className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-700 dark:text-blue-400">Cloud Provider</span>
            </div>
            <p className="text-lg font-bold text-blue-900 dark:text-blue-300">
              AWS S3
            </p>
            <p className="text-xs text-blue-600 mt-1">Region: US-East-1</p>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 mb-2">
              <CloudUpload className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700 dark:text-green-400">Data Size</span>
            </div>
            <p className="text-lg font-bold text-green-900 dark:text-green-300">
              {formatSize(cloudStatus.dataSize + 15.7)}
            </p>
            <p className="text-xs text-green-600 mt-1">Inventory data</p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2 mb-2">
              <RefreshCw className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-purple-700 dark:text-purple-400">Last Sync</span>
            </div>
            <p className="text-lg font-bold text-purple-900 dark:text-purple-300">
              {timeAgo(cloudStatus.lastSync)}
            </p>
            <p className="text-xs text-purple-600 mt-1">Auto-sync active</p>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-800">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-orange-600" />
              <span className="text-sm text-orange-700 dark:text-orange-400">Security</span>
            </div>
            <p className="text-lg font-bold text-orange-900 dark:text-orange-300">
              Encrypted
            </p>
            <p className="text-xs text-orange-600 mt-1">{securityStatus.encryption}</p>
          </div>
        </div>

        {/* Sync Controls */}
        <div className="mt-4 flex items-center gap-3">
          <Button 
            onClick={performSync} 
            disabled={cloudStatus.syncStatus === 'syncing'}
            className="bg-blue-600 hover:bg-blue-700"
            size="sm"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${cloudStatus.syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            {cloudStatus.syncStatus === 'syncing' ? 'Syncing...' : 'Sync Now'}
          </Button>
          
          <Button variant="outline" size="sm">
            <CloudDownload className="w-4 h-4 mr-2" />
            Export Backup
          </Button>
          
          <div className="flex-1"></div>
          
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Auto-sync: <span className="text-green-600 font-semibold">Enabled</span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Connected Devices */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <Smartphone className="w-5 h-5 mr-2 text-cyan-600" />
              Remote Devices ({cloudStatus.devices.length})
            </h3>
            
            <div className="space-y-3">
              {cloudStatus.devices.map((device) => (
                <div
                  key={device.id}
                  className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                        device.type === 'desktop' ? 'bg-blue-100 dark:bg-blue-900/30' :
                        device.type === 'mobile' ? 'bg-green-100 dark:bg-green-900/30' :
                        'bg-purple-100 dark:bg-purple-900/30'
                      }`}>
                        {device.type === 'desktop' && <Monitor className="w-5 h-5 text-blue-600" />}
                        {device.type === 'mobile' && <Smartphone className="w-5 h-5 text-green-600" />}
                        {device.type === 'tablet' && <Smartphone className="w-5 h-5 text-purple-600" />}
                      </div>
                      
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {device.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {device.location}
                        </p>
                      </div>
                    </div>
                    
                    <Badge variant={device.status === 'online' ? 'success' : 'secondary'}>
                      {device.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>Last active: {timeAgo(device.lastActive)}</span>
                    <span className="flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Secure
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sync History */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <RefreshCw className="w-5 h-5 mr-2 text-blue-600" />
              Sync History
            </h3>
            
            <div className="space-y-3">
              {syncHistory.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                  <Cloud className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    No sync history yet
                  </p>
                </div>
              ) : (
                syncHistory.map((sync) => (
                  <div
                    key={sync.id}
                    className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {sync.status === 'success' ? (
                          <Check className="w-5 h-5 text-green-600" />
                        ) : (
                          <X className="w-5 h-5 text-red-600" />
                        )}
                        <div>
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {sync.direction === 'bidirectional' ? 'Bidirectional Sync' : 'Upload'}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {timeAgo(sync.timestamp)}
                          </p>
                        </div>
                      </div>
                      
                      <Badge variant={sync.status === 'success' ? 'success' : 'destructive'}>
                        {sync.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-gray-50 dark:bg-gray-800 rounded p-2">
                        <p className="text-gray-500 dark:text-gray-400">Items</p>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {sync.itemsSynced}
                        </p>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-800 rounded p-2">
                        <p className="text-gray-500 dark:text-gray-400">Duration</p>
                        <p className="font-bold text-gray-900 dark:text-white">
                          {sync.duration}ms
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Security Features */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-orange-600" />
            Security & Privacy
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                  <Lock className="w-4 h-4 text-green-700" />
                </div>
                <span className="font-semibold text-green-900 dark:text-green-300">
                  Encryption
                </span>
              </div>
              <p className="text-sm text-green-700 dark:text-green-400">
                {securityStatus.encryption}
              </p>
              <p className="text-xs text-green-600 mt-1">End-to-end encrypted</p>
            </div>
            
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                  <Shield className="w-4 h-4 text-blue-700" />
                </div>
                <span className="font-semibold text-blue-900 dark:text-blue-300">
                  SSL/TLS
                </span>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-400">
                {securityStatus.ssl ? 'Enabled' : 'Disabled'}
              </p>
              <p className="text-xs text-blue-600 mt-1">Secure communication</p>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                  <Lock className="w-4 h-4 text-purple-700" />
                </div>
                <span className="font-semibold text-purple-900 dark:text-purple-300">
                  Authentication
                </span>
              </div>
              <p className="text-sm text-purple-700 dark:text-purple-400">
                {securityStatus.authentication}
              </p>
              <p className="text-xs text-purple-600 mt-1">Multi-factor auth</p>
            </div>
            
            <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 rounded-lg p-4 border border-orange-200 dark:border-orange-800">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-orange-200 dark:bg-orange-800 rounded-lg flex items-center justify-center">
                  <CloudDownload className="w-4 h-4 text-orange-700" />
                </div>
                <span className="font-semibold text-orange-900 dark:text-orange-300">
                  Backups
                </span>
              </div>
              <p className="text-sm text-orange-700 dark:text-orange-400">
                {securityStatus.backups}
              </p>
              <p className="text-xs text-orange-600 mt-1">Automated backups</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-900/20 dark:to-blue-900/20">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-600 animate-pulse"></div>
            <span className="text-gray-700 dark:text-gray-300 font-semibold">
              Cloud sync active
            </span>
          </div>
          <span className="text-gray-600 dark:text-gray-400">
            All data encrypted • GDPR compliant
          </span>
        </div>
      </div>
    </div>
  );
};

export default CloudStorageRemoteAccess;
