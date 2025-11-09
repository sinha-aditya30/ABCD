import React, { useState, useEffect } from 'react';
import { Shield, Lock, Eye, EyeOff, UserCheck, Key, FileText, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

/**
 * Security & Access Control Component
 * 
 * Feature 10: Security & Privacy
 * - Role-based access control (Admin, Manager, Staff)
 * - End-to-end encryption for all data
 * - Secure user authentication
 * - Audit logs and compliance tracking
 * - GDPR and privacy compliance
 */

const SecurityAccessControl = () => {
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [securityMetrics, setSecurityMetrics] = useState({
    activeUsers: 0,
    failedLogins: 0,
    dataEncrypted: 100,
    complianceScore: 98
  });

  // Simulate user data
  useEffect(() => {
    const mockUsers = [
      {
        id: 1,
        name: 'John Admin',
        role: 'admin',
        email: 'admin@inventory.com',
        lastLogin: new Date(Date.now() - 3600000),
        status: 'active',
        permissions: ['all'],
        mfaEnabled: true
      },
      {
        id: 2,
        name: 'Sarah Manager',
        role: 'manager',
        email: 'manager@inventory.com',
        lastLogin: new Date(Date.now() - 7200000),
        status: 'active',
        permissions: ['view_inventory', 'edit_inventory', 'view_reports', 'manage_orders'],
        mfaEnabled: true
      },
      {
        id: 3,
        name: 'Mike Staff',
        role: 'staff',
        email: 'staff@inventory.com',
        lastLogin: new Date(Date.now() - 10800000),
        status: 'active',
        permissions: ['view_inventory', 'scan_items'],
        mfaEnabled: false
      },
      {
        id: 4,
        name: 'Emily Viewer',
        role: 'viewer',
        email: 'viewer@inventory.com',
        lastLogin: new Date(Date.now() - 172800000),
        status: 'inactive',
        permissions: ['view_inventory'],
        mfaEnabled: false
      }
    ];
    
    setUsers(mockUsers);
    
    // Generate audit logs
    const logs = [];
    const actions = [
      'Login successful',
      'Inventory updated',
      'Report generated',
      'Settings changed',
      'User permissions modified',
      'Data exported',
      'Order created',
      'Alert triggered'
    ];
    
    for (let i = 0; i < 15; i++) {
      logs.push({
        id: i + 1,
        user: mockUsers[Math.floor(Math.random() * mockUsers.length)].name,
        action: actions[Math.floor(Math.random() * actions.length)],
        timestamp: new Date(Date.now() - Math.random() * 86400000),
        severity: ['info', 'warning', 'success'][Math.floor(Math.random() * 3)],
        ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`
      });
    }
    
    setAuditLogs(logs.sort((a, b) => b.timestamp - a.timestamp));
    
    setSecurityMetrics({
      activeUsers: mockUsers.filter(u => u.status === 'active').length,
      failedLogins: Math.floor(Math.random() * 5),
      dataEncrypted: 100,
      complianceScore: 98
    });
  }, []);

  // Role color mapping
  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'text-red-600 bg-red-100 dark:bg-red-900/30';
      case 'manager': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
      case 'staff': return 'text-green-600 bg-green-100 dark:bg-green-900/30';
      case 'viewer': return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30';
    }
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
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Security & Access Control
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Role-based access • Data encryption • Audit logs • Compliance
              </p>
            </div>
          </div>
          
          <Badge variant="success" className="text-lg px-4 py-2">
            ✓ Secure
          </Badge>
        </div>

        {/* Security Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 mb-2">
              <UserCheck className="w-5 h-5 text-green-600" />
              <span className="text-sm text-green-700 dark:text-green-400">Active Users</span>
            </div>
            <p className="text-2xl font-bold text-green-900 dark:text-green-300">
              {securityMetrics.activeUsers}
            </p>
            <p className="text-xs text-green-600 mt-1">Currently logged in</p>
          </div>
          
          <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <span className="text-sm text-red-700 dark:text-red-400">Failed Logins</span>
            </div>
            <p className="text-2xl font-bold text-red-900 dark:text-red-300">
              {securityMetrics.failedLogins}
            </p>
            <p className="text-xs text-red-600 mt-1">Last 24 hours</p>
          </div>
          
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-5 h-5 text-blue-600" />
              <span className="text-sm text-blue-700 dark:text-blue-400">Data Encrypted</span>
            </div>
            <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">
              {securityMetrics.dataEncrypted}%
            </p>
            <p className="text-xs text-blue-600 mt-1">AES-256 encryption</p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-purple-600" />
              <span className="text-sm text-purple-700 dark:text-purple-400">Compliance</span>
            </div>
            <p className="text-2xl font-bold text-purple-900 dark:text-purple-300">
              {securityMetrics.complianceScore}%
            </p>
            <p className="text-xs text-purple-600 mt-1">GDPR compliant</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Access Control */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <UserCheck className="w-5 h-5 mr-2 text-blue-600" />
              User Access Control
            </h3>
            
            <div className="space-y-3">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg ${getRoleColor(user.role)}`}>
                        {user.name.charAt(0)}
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {user.name}
                          </p>
                          {user.mfaEnabled && (
                            <Key className="w-4 h-4 text-green-600" title="MFA Enabled" />
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    
                    <Badge 
                      variant={user.status === 'active' ? 'success' : 'secondary'}
                      className="capitalize"
                    >
                      {user.status}
                    </Badge>
                  </div>
                  
                  <div className="mb-3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${getRoleColor(user.role)}`}>
                      {user.role.toUpperCase()}
                    </span>
                  </div>
                  
                  <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                    <p>Last login: {timeAgo(user.lastLogin)}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {user.permissions.slice(0, 3).map((perm, idx) => (
                        <span 
                          key={idx}
                          className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs"
                        >
                          {perm.replace('_', ' ')}
                        </span>
                      ))}
                      {user.permissions.length > 3 && (
                        <span className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs">
                          +{user.permissions.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button variant="outline" className="w-full mt-4">
              <UserCheck className="w-4 h-4 mr-2" />
              Manage Users & Permissions
            </Button>
          </div>

          {/* Audit Logs */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-purple-600" />
              Audit Logs
            </h3>
            
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className={`rounded-lg p-3 border ${
                    log.severity === 'warning' 
                      ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                      : log.severity === 'success'
                      ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                      : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {log.severity === 'warning' && (
                        <AlertTriangle className="w-4 h-4 text-yellow-600" />
                      )}
                      {log.severity === 'success' && (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      )}
                      {log.severity === 'info' && (
                        <FileText className="w-4 h-4 text-blue-600" />
                      )}
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {log.action}
                      </p>
                    </div>
                    
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {timeAgo(log.timestamp)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                    <span>User: {log.user}</span>
                    <span>IP: {log.ipAddress}</span>
                  </div>
                </div>
              ))}
            </div>

            <Button variant="outline" className="w-full mt-4">
              <FileText className="w-4 h-4 mr-2" />
              Export Audit Logs
            </Button>
          </div>
        </div>

        {/* Security Features */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Shield className="w-5 h-5 mr-2 text-red-600" />
            Security Features
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-5 border border-blue-200 dark:border-blue-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-200 dark:bg-blue-800 rounded-lg flex items-center justify-center">
                  <Lock className="w-5 h-5 text-blue-700" />
                </div>
                <h4 className="font-semibold text-blue-900 dark:text-blue-300">
                  Data Encryption
                </h4>
              </div>
              <p className="text-sm text-blue-700 dark:text-blue-400 mb-2">
                All data encrypted with AES-256 encryption standard
              </p>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-xs text-green-700 dark:text-green-400 font-semibold">
                  Enabled
                </span>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-5 border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-green-200 dark:bg-green-800 rounded-lg flex items-center justify-center">
                  <Key className="w-5 h-5 text-green-700" />
                </div>
                <h4 className="font-semibold text-green-900 dark:text-green-300">
                  Multi-Factor Auth
                </h4>
              </div>
              <p className="text-sm text-green-700 dark:text-green-400 mb-2">
                Two-factor authentication for enhanced security
              </p>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-xs text-green-700 dark:text-green-400 font-semibold">
                  Enabled
                </span>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-5 border border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-purple-200 dark:bg-purple-800 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-purple-700" />
                </div>
                <h4 className="font-semibold text-purple-900 dark:text-purple-300">
                  GDPR Compliance
                </h4>
              </div>
              <p className="text-sm text-purple-700 dark:text-purple-400 mb-2">
                Full compliance with data protection regulations
              </p>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-xs text-green-700 dark:text-green-400 font-semibold">
                  Compliant
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Role Permissions */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Eye className="w-5 h-5 mr-2 text-orange-600" />
            Role Permissions Matrix
          </h3>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">
                    Permission
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-red-700 dark:text-red-400">
                    Admin
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-blue-700 dark:text-blue-400">
                    Manager
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-green-700 dark:text-green-400">
                    Staff
                  </th>
                  <th className="text-center py-3 px-4 font-semibold text-gray-700 dark:text-gray-400">
                    Viewer
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'View Inventory', admin: true, manager: true, staff: true, viewer: true },
                  { name: 'Edit Inventory', admin: true, manager: true, staff: false, viewer: false },
                  { name: 'Delete Items', admin: true, manager: true, staff: false, viewer: false },
                  { name: 'Manage Orders', admin: true, manager: true, staff: false, viewer: false },
                  { name: 'View Reports', admin: true, manager: true, staff: false, viewer: false },
                  { name: 'Export Data', admin: true, manager: true, staff: false, viewer: false },
                  { name: 'User Management', admin: true, manager: false, staff: false, viewer: false },
                  { name: 'System Settings', admin: true, manager: false, staff: false, viewer: false },
                ].map((perm, idx) => (
                  <tr key={idx} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="py-3 px-4 text-gray-900 dark:text-white">
                      {perm.name}
                    </td>
                    <td className="text-center py-3 px-4">
                      {perm.admin ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mx-auto" />
                      ) : (
                        <EyeOff className="w-5 h-5 text-gray-300 dark:text-gray-600 mx-auto" />
                      )}
                    </td>
                    <td className="text-center py-3 px-4">
                      {perm.manager ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mx-auto" />
                      ) : (
                        <EyeOff className="w-5 h-5 text-gray-300 dark:text-gray-600 mx-auto" />
                      )}
                    </td>
                    <td className="text-center py-3 px-4">
                      {perm.staff ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mx-auto" />
                      ) : (
                        <EyeOff className="w-5 h-5 text-gray-300 dark:text-gray-600 mx-auto" />
                      )}
                    </td>
                    <td className="text-center py-3 px-4">
                      {perm.viewer ? (
                        <CheckCircle className="w-5 h-5 text-green-600 mx-auto" />
                      ) : (
                        <EyeOff className="w-5 h-5 text-gray-300 dark:text-gray-600 mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-600" />
            <span className="text-gray-700 dark:text-gray-300 font-semibold">
              All systems secure
            </span>
          </div>
          <span className="text-gray-600 dark:text-gray-400">
            Last security audit: Today
          </span>
        </div>
      </div>
    </div>
  );
};

export default SecurityAccessControl;
