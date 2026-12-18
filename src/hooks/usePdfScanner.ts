import { useState, useCallback } from 'react';
import {
  scanDeviceForPdfs,
  pickPdfManually,
} from '../services/pdfScannerService';
import { usePdfStore } from '../store/usePdfStore';
import { PdfFile } from '../types/pdf.types';

export const usePdfScanner = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const setFiles = usePdfStore(state => state.setFiles);
  const addOrUpdateFile = usePdfStore(state => state.addOrUpdateFile);

  /**
   * Triggers a full recursive scan of the device for PDF files.
   */
  const runDeviceScan = useCallback(async () => {
    setIsScanning(true);
    setScanError(null);
    try {
      const result = await scanDeviceForPdfs();
      setFiles(result.files);
      return result;
    } catch (err: any) {
      setScanError(err?.message || 'Failed to scan device storage.');
      return null;
    } finally {
      setIsScanning(false);
    }
  }, [setFiles]);

  /**
   * Opens the system file picker to manually import a PDF.
   */
  const importPdfManually = useCallback(async (): Promise<PdfFile | null> => {
    try {
      const picked = await pickPdfManually();
      if (picked) {
        addOrUpdateFile(picked);
      }
      return picked;
    } catch (err: any) {
      setScanError(err?.message || 'Failed to pick PDF file.');
      return null;
    }
  }, [addOrUpdateFile]);

  return {
    isScanning,
    scanError,
    runDeviceScan,
    importPdfManually,
  };
};
