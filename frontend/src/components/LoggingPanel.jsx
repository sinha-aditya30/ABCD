/**
 * LoggingPanel Component
 * 
 * Displays system logs with filtering, search, and export capabilities
 * Features:
 *  - Filter by log level (All, Info, Warn, Error)
 *  - Search within log messages
 *  - Auto-refresh at configurable intervals
 *  - Export logs as JSON or CSV
 *  - Adjustable log limit
 */

import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import { getLogs, downloadJSON, downloadCSV } from '@/lib/apiSupport';
import { useTranslation } from '@/i18n/config';

const LoggingPanel = () => {
  const { t } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters
  const [levelFilter, setLevelFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [limit, setLimit] = useState(100);
  const [autoRefresh, setAutoRefresh] = useState('off');
  
  // Fetch logs
  const fetchLogs = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    
    try {
      const response = await getLogs({ level: levelFilter, limit });
      setLogs(response.logs || []);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch logs:', err);
      setError(err.message);
      toast.error(`${t('common.error')}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [levelFilter, limit, t]);

  // Initial fetch
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Auto-refresh
  useEffect(() => {
    if (autoRefresh === 'off') return;
    
    const intervals = {
      '5s': 5000,
      '30s': 30000,
      '1m': 60000,
    };
    
    const interval = setInterval(() => {
      fetchLogs(false); // Silent refresh
    }, intervals[autoRefresh]);
    
    return () => clearInterval(interval);
  }, [autoRefresh, fetchLogs]);

  // Filter logs by search query
  const filteredLogs = logs.filter(log => {
    if (!searchQuery) return true;
    return log.message.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Export handlers
  const handleExportJSON = () => {
    const filename = `aims-logs-${new Date().toISOString().split('T')[0]}.json`;
    downloadJSON(filteredLogs, filename);
    toast.success(t('logs.downloadLogs') + ' ✓');
  };

  const handleExportCSV = () => {
    const csvData = filteredLogs.map(log => ({
      Timestamp: log.ts,
      Level: log.level,
      Message: log.message,
    }));
    
    // Create CSV with headers
    const headers = 'Timestamp,Level,Message\n';
    const rows = csvData.map(row => 
      `"${row.Timestamp}","${row.Level}","${row.Message.replace(/"/g, '""')}"`
    ).join('\n');
    
    const filename = `aims-logs-${new Date().toISOString().split('T')[0]}.csv`;
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast.success(t('logs.exportVisible') + ' ✓');
  };

  // Format timestamp
  const formatTimestamp = (ts) => {
    const date = new Date(ts);
    return date.toLocaleString();
  };

  // Get level badge color
  const getLevelColor = (level) => {
    switch (level) {
      case 'info':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'warn':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'error':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  if (loading && logs.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {t('logs.title')}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {t('logs.subtitle')}
        </p>
      </div>

      {/* Filters and Controls */}
      <div className="mb-4 space-y-3">
        {/* Row 1: Level filter, Search, Limit */}
        <div className="flex flex-wrap gap-3">
          {/* Level Filter */}
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">{t('logs.levels.all')}</option>
            <option value="info">{t('logs.levels.info')}</option>
            <option value="warn">{t('logs.levels.warn')}</option>
            <option value="error">{t('logs.levels.error')}</option>
          </select>

          {/* Search */}
          <input
            type="text"
            placeholder={t('logs.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          {/* Limit */}
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={50}>{t('logs.limitOptions.50')}</option>
            <option value={100}>{t('logs.limitOptions.100')}</option>
            <option value={200}>{t('logs.limitOptions.200')}</option>
            <option value={500}>{t('logs.limitOptions.500')}</option>
          </select>
        </div>

        {/* Row 2: Auto-refresh, Export buttons */}
        <div className="flex flex-wrap gap-3 items-center">
          {/* Auto-refresh */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('logs.autoRefresh')}:
            </label>
            <select
              value={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="off">{t('logs.refreshOptions.off')}</option>
              <option value="5s">{t('logs.refreshOptions.5s')}</option>
              <option value="30s">{t('logs.refreshOptions.30s')}</option>
              <option value="1m">{t('logs.refreshOptions.1m')}</option>
            </select>
          </div>

          <div className="flex-1"></div>

          {/* Export Buttons */}
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            {t('logs.exportVisible')}
          </button>

          <button
            onClick={handleExportJSON}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {t('logs.downloadLogs')}
          </button>
        </div>
      </div>

      {/* Results count */}
      <div className="mb-3 text-sm text-gray-600 dark:text-gray-400">
        {t('common.filter')}: {filteredLogs.length} / {logs.length} {t('logs.title').toLowerCase()}
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          <button
            onClick={() => fetchLogs()}
            className="mt-2 text-sm text-red-700 dark:text-red-300 underline hover:no-underline"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Logs Table */}
      <div className="overflow-x-auto">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="mt-4 text-gray-500 dark:text-gray-400">{t('logs.noLogs')}</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
              >
                <div className="flex items-start gap-3">
                  {/* Level Badge */}
                  <span className={`px-2 py-1 text-xs font-semibold rounded-full uppercase ${getLevelColor(log.level)}`}>
                    {log.level}
                  </span>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 dark:text-gray-100 break-words">
                      {log.message}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {formatTimestamp(log.ts)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoggingPanel;
