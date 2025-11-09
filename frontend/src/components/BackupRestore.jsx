/**
 * BackupRestore Component
 * 
 * Export and import inventory data, settings, and purchase orders
 * Features:
 *  - Export: Download complete backup as JSON with timestamp
 *  - Import: Upload JSON file with validation and preview
 *  - Dry run mode for validation without applying changes
 *  - Preview modal showing backup contents before import
 *  - File validation and error handling
 */

import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { exportBackup, importBackup, validateBackupFile, downloadJSON } from '@/lib/apiSupport';
import { useTranslation } from '@/i18n/config';

const BackupRestore = () => {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  
  // Import state
  const [selectedFile, setSelectedFile] = useState(null);
  const [backupData, setBackupData] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [dryRun, setDryRun] = useState(false);
  const [validationErrors, setValidationErrors] = useState([]);

  // Handle export
  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await exportBackup();
      
      if (response.ok && response.data) {
        const timestamp = new Date().toISOString().split('T')[0];
        const filename = `aims-backup-${timestamp}.json`;
        downloadJSON(response.data, filename);
        
        toast.success(t('backup.export.success'), {
          position: 'top-right',
          autoClose: 3000,
        });
      } else {
        throw new Error('Invalid export response');
      }
    } catch (err) {
      console.error('Export failed:', err);
      toast.error(`${t('backup.export.failed')}: ${err.message}`);
    } finally {
      setExporting(false);
    }
  };

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    setSelectedFile(file);
    setValidationErrors([]);
    
    // Read and parse the file
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        
        // Validate the backup file
        const validation = validateBackupFile(json);
        
        if (validation.valid) {
          setBackupData(json);
          setShowPreview(true);
        } else {
          setValidationErrors(validation.errors);
          toast.error(t('backup.import.invalidFile'));
        }
      } catch (err) {
        console.error('JSON parse error:', err);
        setValidationErrors([t('backup.import.invalidFile') + ': ' + err.message]);
        toast.error(t('backup.import.invalidFile'));
      }
    };
    
    reader.onerror = () => {
      toast.error('Failed to read file');
    };
    
    reader.readAsText(file);
  };

  // Handle import confirmation
  const handleImportConfirm = async () => {
    if (!backupData) return;
    
    setImporting(true);
    try {
      const response = await importBackup(backupData, dryRun);
      
      if (response.ok) {
        if (dryRun) {
          toast.info(`${t('backup.import.dryRun')}: ${response.imported_count} records validated`, {
            position: 'top-right',
            autoClose: 3000,
          });
        } else {
          toast.success(t('backup.import.success', { count: response.imported_count }), {
            position: 'top-right',
            autoClose: 3000,
          });
          
          // Close preview and reset
          setShowPreview(false);
          setBackupData(null);
          setSelectedFile(null);
          
          // Suggest page reload to reflect changes
          setTimeout(() => {
            if (window.confirm('Backup imported successfully. Reload page to see changes?')) {
              window.location.reload();
            }
          }, 1000);
        }
      } else {
        throw new Error('Import failed');
      }
    } catch (err) {
      console.error('Import failed:', err);
      toast.error(`${t('backup.import.failed')}: ${err.message}`);
    } finally {
      setImporting(false);
    }
  };

  // Get preview statistics
  const getPreviewStats = () => {
    if (!backupData) return null;
    
    return {
      items: backupData.items?.length || 0,
      settings: backupData.settings ? 1 : 0,
      orders: backupData.pos?.length || 0,
    };
  };

  const stats = getPreviewStats();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 border border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {t('backup.title')}
        </h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
          {t('backup.subtitle')}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Export Section */}
        <div className="p-5 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2 bg-blue-500 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {t('backup.export.title')}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {t('backup.export.description')}
              </p>
            </div>
          </div>
          
          <button
            onClick={handleExport}
            disabled={exporting}
            className="w-full px-4 py-3 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {exporting ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                {t('common.loading')}
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {t('backup.export.button')}
              </>
            )}
          </button>
        </div>

        {/* Import Section */}
        <div className="p-5 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg border border-green-200 dark:border-green-800">
          <div className="flex items-start gap-3 mb-4">
            <div className="p-2 bg-green-500 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {t('backup.import.title')}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                {t('backup.import.description')}
              </p>
            </div>
          </div>
          
          <input
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
            id="backup-file-input"
          />
          
          <label
            htmlFor="backup-file-input"
            className="w-full px-4 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            {selectedFile ? selectedFile.name : t('backup.import.selectFile')}
          </label>
          
          {/* Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm font-semibold text-red-800 dark:text-red-200 mb-1">
                {t('backup.import.invalidFile')}
              </p>
              <ul className="text-xs text-red-700 dark:text-red-300 list-disc list-inside">
                {validationErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Import Preview Modal */}
      {showPreview && backupData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                {t('backup.import.previewTitle')}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {t('backup.import.previewDesc')}
              </p>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-4">
              {/* Statistics */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.items}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {t('backup.import.items', { count: stats.items })}
                  </p>
                </div>
                
                <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.settings}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {t('backup.import.settings')}
                  </p>
                </div>
                
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.orders}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {t('backup.import.orders', { count: stats.orders })}
                  </p>
                </div>
              </div>

              {/* Warning */}
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  {t('backup.import.warningOverwrite')}
                </p>
              </div>

              {/* Dry Run Toggle */}
              <label className="flex items-center cursor-pointer p-3 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <input
                  type="checkbox"
                  checked={dryRun}
                  onChange={(e) => setDryRun(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="ml-3">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {t('backup.import.dryRun')}
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Validate backup without applying changes
                  </p>
                </div>
              </label>

              {/* Sample Data Preview */}
              {backupData.items && backupData.items.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Sample Items (first 3):
                  </h4>
                  <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3 text-xs overflow-x-auto">
                    <pre className="text-gray-700 dark:text-gray-300">
                      {JSON.stringify(backupData.items.slice(0, 3), null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowPreview(false);
                  setBackupData(null);
                  setSelectedFile(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
              >
                {t('common.cancel')}
              </button>
              
              <button
                onClick={handleImportConfirm}
                disabled={importing}
                className="px-6 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 disabled:bg-green-400 dark:bg-green-500 dark:hover:bg-green-600 rounded-lg transition-colors flex items-center gap-2"
              >
                {importing ? (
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
                    {dryRun ? t('backup.import.dryRun') : t('backup.import.confirmImport')}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BackupRestore;
