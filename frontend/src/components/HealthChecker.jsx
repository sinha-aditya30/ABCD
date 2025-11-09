/**
 * HealthChecker Component
 * 
 * Monitors system health by polling /api/health endpoint
 * Shows real-time status for Vision, Analytics, and Backend services
 * Displays colored status indicators and last-checked timestamp
 * Provides manual refresh button and auto-refresh every 10 seconds
 */

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { getHealth } from '@/lib/apiSupport';
import { useTranslation } from '@/i18n/config';

const POLL_INTERVAL = 10000; // 10 seconds

const StatusDot = ({ status }) => {
  const colors = {
    ok: 'bg-green-500',
    down: 'bg-red-500',
    unknown: 'bg-gray-400',
  };
  
  return (
    <span
      className={`inline-block w-3 h-3 rounded-full ${colors[status] || colors.unknown} animate-pulse`}
      aria-label={status}
    />
  );
};

const ServiceStatus = ({ name, status, t }) => {
  const statusText = t(`health.status.${status}`) || status;
  
  return (
    <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-3">
        <StatusDot status={status} />
        <span className="font-medium text-gray-900 dark:text-gray-100">{name}</span>
      </div>
      <span className={`text-sm font-semibold ${status === 'ok' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
        {statusText}
      </span>
    </div>
  );
};

const HealthChecker = () => {
  const { t } = useTranslation();
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastChecked, setLastChecked] = useState(null);
  const [isChecking, setIsChecking] = useState(false);

  const checkHealth = useCallback(async (isManual = false) => {
    if (isManual) {
      setIsChecking(true);
    }
    
    try {
      const response = await getHealth();
      setHealth(response);
      setLastChecked(new Date());
      setError(null);
      
      // Check for down services and show toast
      const downServices = [];
      if (response.vision === 'down') downServices.push(t('health.vision'));
      if (response.analytics === 'down') downServices.push(t('health.analytics'));
      if (response.backend === 'down') downServices.push(t('health.backend'));
      
      if (downServices.length > 0 && isManual) {
        toast.error(`⚠️ ${downServices.join(', ')} ${t('health.systemsDown')}`, {
          position: 'top-right',
          autoClose: 5000,
        });
      } else if (downServices.length === 0 && isManual) {
        toast.success(t('health.allSystemsOperational'), {
          position: 'top-right',
          autoClose: 2000,
        });
      }
      
    } catch (err) {
      console.error('Health check failed:', err);
      setError(err.message);
      
      if (isManual) {
        toast.error(`${t('common.error')}: ${err.message}`, {
          position: 'top-right',
          autoClose: 3000,
        });
      }
    } finally {
      setLoading(false);
      if (isManual) {
        setIsChecking(false);
      }
    }
  }, [t]);

  // Initial check and polling
  useEffect(() => {
    checkHealth();
    const interval = setInterval(() => checkHealth(), POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [checkHealth]);

  // Format last checked time
  const formatLastChecked = () => {
    if (!lastChecked) return '--';
    const now = new Date();
    const diff = Math.floor((now - lastChecked) / 1000); // seconds
    
    if (diff < 60) return `${diff}s ${t('health.lastChecked')}`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ${t('health.lastChecked')}`;
    return lastChecked.toLocaleTimeString();
  };

  // Calculate overall health
  const getOverallStatus = () => {
    if (!health) return { status: 'unknown', count: 0 };
    
    const downCount = [health.vision, health.analytics, health.backend].filter(s => s === 'down').length;
    
    return {
      status: downCount === 0 ? 'ok' : 'down',
      count: downCount,
    };
  };

  const overallStatus = getOverallStatus();

  if (loading && !health) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
          <div className="space-y-2">
            <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {t('health.title')}
            </h2>
            {overallStatus.status === 'ok' ? (
              <span className="px-2 py-1 text-xs font-semibold text-green-700 bg-green-100 dark:bg-green-900 dark:text-green-300 rounded-full">
                ✓ {t('health.allSystemsOperational')}
              </span>
            ) : (
              <span className="px-2 py-1 text-xs font-semibold text-red-700 bg-red-100 dark:bg-red-900 dark:text-red-300 rounded-full">
                ⚠️ {overallStatus.count} {t('health.systemsDown')}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {t('health.subtitle')}
          </p>
        </div>
        
        <button
          onClick={() => checkHealth(true)}
          disabled={isChecking}
          className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors flex items-center gap-2"
        >
          {isChecking ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              {t('health.checkingHealth')}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {t('health.checkNow')}
            </>
          )}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-red-600 dark:text-red-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
          <button
            onClick={() => checkHealth(true)}
            className="mt-2 text-sm text-red-700 dark:text-red-300 underline hover:no-underline"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Service Status Cards */}
      {health && (
        <div className="space-y-3">
          <ServiceStatus name={t('health.vision')} status={health.vision} t={t} />
          <ServiceStatus name={t('health.analytics')} status={health.analytics} t={t} />
          <ServiceStatus name={t('health.backend')} status={health.backend} t={t} />
        </div>
      )}

      {/* Footer with last checked time */}
      <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {formatLastChecked()}
        </p>
      </div>
    </div>
  );
};

export default HealthChecker;
