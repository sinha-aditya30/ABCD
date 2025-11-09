/**
 * SettingsPanel Component
 * 
 * Configure system-wide settings for inventory management
 * Features:
 *  - Default restock threshold
 *  - Auto-create purchase orders toggle
 *  - Camera refresh interval
 *  - Restock policy selection
 *  - Reset to defaults with confirmation
 *  - Settings validation and save
 *  - Broadcasts changes to other components
 */

import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { getSettings, saveSettings, notifySettingsChange } from '@/lib/apiSupport';
import { useTranslation } from '@/i18n/config';

const DEFAULT_SETTINGS = {
  default_threshold: 10,
  auto_create_po: true,
  camera_refresh_seconds: 5,
  restock_policy: 'minmax',
};

const SettingsPanel = () => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Fetch settings on mount
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await getSettings();
      setSettings(response.settings);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch settings:', err);
      setError(err.message);
      toast.error(`${t('common.error')}: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  // Validate settings
  const validateSettings = () => {
    const errors = [];
    
    if (!Number.isInteger(settings.default_threshold) || settings.default_threshold < 1) {
      errors.push(t('settings.defaultThreshold') + ': ' + t('settings.validationError'));
    }
    
    if (!Number.isInteger(settings.camera_refresh_seconds) || settings.camera_refresh_seconds < 1) {
      errors.push(t('settings.cameraRefresh') + ': ' + t('settings.validationError'));
    }
    
    if (!['minmax', 'eoq', 'custom'].includes(settings.restock_policy)) {
      errors.push('Invalid restock policy');
    }
    
    return errors;
  };

  // Save settings
  const handleSave = async () => {
    const validationErrors = validateSettings();
    if (validationErrors.length > 0) {
      validationErrors.forEach(err => toast.error(err));
      return;
    }
    
    setSaving(true);
    try {
      const response = await saveSettings(settings);
      setSettings(response.settings);
      setHasChanges(false);
      
      // Broadcast settings change to other components
      notifySettingsChange(response.settings);
      
      toast.success(t('settings.settingsSaved'), {
        position: 'top-right',
        autoClose: 2000,
      });
    } catch (err) {
      console.error('Failed to save settings:', err);
      toast.error(`${t('settings.settingsSaveFailed')}: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Reset to defaults
  const handleReset = async () => {
    setSettings(DEFAULT_SETTINGS);
    setHasChanges(true);
    setShowResetConfirm(false);
    toast.info(t('settings.resetToDefaults'), {
      position: 'top-right',
      autoClose: 2000,
    });
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i}>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-2"></div>
                <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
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
          {t('settings.title')}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {t('settings.subtitle')}
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          <button
            onClick={fetchSettings}
            className="mt-2 text-sm text-red-700 dark:text-red-300 underline hover:no-underline"
          >
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* Settings Form */}
      <div className="space-y-6">
        {/* Default Threshold */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('settings.defaultThreshold')}
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {t('settings.defaultThresholdDesc')}
          </p>
          <input
            type="number"
            min="1"
            value={settings.default_threshold}
            onChange={(e) => handleChange('default_threshold', parseInt(e.target.value) || 1)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Auto-create PO */}
        <div>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.auto_create_po}
              onChange={(e) => handleChange('auto_create_po', e.target.checked)}
              className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
            />
            <div className="ml-3">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('settings.autoCreatePO')}
              </span>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {t('settings.autoCreatePODesc')}
              </p>
            </div>
          </label>
        </div>

        {/* Camera Refresh Interval */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('settings.cameraRefresh')}
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {t('settings.cameraRefreshDesc')}
          </p>
          <input
            type="number"
            min="1"
            max="60"
            value={settings.camera_refresh_seconds}
            onChange={(e) => handleChange('camera_refresh_seconds', parseInt(e.target.value) || 5)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Restock Policy */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('settings.restockPolicy')}
          </label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {t('settings.restockPolicyDesc')}
          </p>
          <select
            value={settings.restock_policy}
            onChange={(e) => handleChange('restock_policy', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="minmax">{t('settings.policies.minmax')}</option>
            <option value="eoq">{t('settings.policies.eoq')}</option>
            <option value="custom">{t('settings.policies.custom')}</option>
          </select>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-between">
        <button
          onClick={() => setShowResetConfirm(true)}
          className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
        >
          {t('settings.resetToDefaults')}
        </button>

        <button
          onClick={handleSave}
          disabled={!hasChanges || saving}
          className="px-6 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 dark:bg-blue-500 dark:hover:bg-blue-600 dark:disabled:bg-blue-800 rounded-lg transition-colors flex items-center gap-2"
        >
          {saving ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              {t('common.loading')}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t('settings.saveSettings')}
            </>
          )}
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
              {t('settings.resetToDefaults')}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              {t('settings.confirmReset')}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600 rounded-lg transition-colors"
              >
                {t('common.reset')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPanel;
