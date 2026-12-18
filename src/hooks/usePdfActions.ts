import { useState, useCallback } from 'react';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { PdfFile, TextAnnotationPayload } from '../types/pdf.types';
import { lockPdfWithPassword } from '../services/pdfSecurityService';
import {
  addTextToPdf,
  rotatePdfAllPages,
  addWatermarkToPdf,
} from '../services/pdfEditorService';
import { sharePdfFile } from '../services/pdfShareService';
import { usePdfStore } from '../store/usePdfStore';

export const usePdfActions = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const addOrUpdateFile = usePdfStore(state => state.addOrUpdateFile);
  const removeFile = usePdfStore(state => state.removeFile);

  const handleLockPdf = useCallback(
    async (file: PdfFile, password: string): Promise<PdfFile | null> => {
      setIsProcessing(true);
      try {
        const lockedFile = await lockPdfWithPassword(file, password);
        addOrUpdateFile(lockedFile);
        return lockedFile;
      } catch {
        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    [addOrUpdateFile],
  );

  const handleAddText = useCallback(
    async (
      file: PdfFile,
      payload: TextAnnotationPayload,
      password?: string,
    ): Promise<PdfFile | null> => {
      setIsProcessing(true);
      try {
        const editedFile = await addTextToPdf(file, payload, password);
        addOrUpdateFile(editedFile);
        return editedFile;
      } catch {
        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    [addOrUpdateFile],
  );

  const handleRotatePdf = useCallback(
    async (file: PdfFile): Promise<PdfFile | null> => {
      setIsProcessing(true);
      try {
        const rotated = await rotatePdfAllPages(file);
        addOrUpdateFile(rotated);
        return rotated;
      } catch {
        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    [addOrUpdateFile],
  );

  const handleWatermarkPdf = useCallback(
    async (file: PdfFile, text = 'OneDF'): Promise<PdfFile | null> => {
      setIsProcessing(true);
      try {
        const marked = await addWatermarkToPdf(file, text);
        addOrUpdateFile(marked);
        return marked;
      } catch {
        return null;
      } finally {
        setIsProcessing(false);
      }
    },
    [addOrUpdateFile],
  );

  const handleSharePdf = useCallback(async (file: PdfFile) => {
    try {
      await sharePdfFile(file);
    } catch {
      // Ignore share cancellation
    }
  }, []);

  /**
   * Permanently deletes a PDF file from device storage and removes it from store.
   * Returns an error message string if deletion fails, or null on success.
   */
  const deletePdfFile = useCallback(
    async (file: PdfFile): Promise<string | null> => {
      try {
        const exists = await ReactNativeBlobUtil.fs.exists(file.path);
        if (exists) {
          await ReactNativeBlobUtil.fs.unlink(file.path);
        }
        removeFile(file.id);
        return null;
      } catch (error: any) {
        return (
          error?.message || 'Permission denied. Could not delete this file.'
        );
      }
    },
    [removeFile],
  );

  return {
    isProcessing,
    handleLockPdf,
    handleAddText,
    handleRotatePdf,
    handleWatermarkPdf,
    handleSharePdf,
    deletePdfFile,
  };
};
