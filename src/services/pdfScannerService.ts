import ReactNativeBlobUtil from 'react-native-blob-util';
import {
  pick,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import { PdfFile, ScanResult } from '../types/pdf.types';
import { APP_CONFIG } from '../constants/appConfig';
import { extractFolderName, normalizePath } from '../utils/fileHelpers';

const ROOT_STORAGE_PATH = '/storage/emulated/0';

/**
 * Checks whether a directory name should be excluded from scanning.
 */
const isIgnoredDirectory = (dirName: string): boolean => {
  if (dirName.startsWith('.')) return true;
  return (APP_CONFIG.IGNORED_DIRECTORIES as readonly string[]).includes(
    dirName,
  );
};

/**
 * Recursively traverses directories to collect all `.pdf` files.
 * Silently skips unreadable system directories to prevent crashes.
 */
const scanDirectoryRecursive = async (
  dirPath: string,
  collector: PdfFile[],
): Promise<void> => {
  try {
    const entries = await ReactNativeBlobUtil.fs.lstat(dirPath);

    const subDirPromises: Promise<void>[] = [];

    for (const entry of entries) {
      const { filename, path, type, size, lastModified } = entry;

      if (type === 'directory') {
        if (!isIgnoredDirectory(filename)) {
          subDirPromises.push(scanDirectoryRecursive(path, collector));
        }
      } else if (type === 'file' && filename.toLowerCase().endsWith('.pdf')) {
        const cleanPath = normalizePath(path);
        collector.push({
          id: cleanPath,
          name: filename,
          path: cleanPath,
          size: Number(size) || 0,
          lastModified: Number(lastModified) || Date.now(),
          folderName: extractFolderName(cleanPath),
        });
      }
    }

    // Traverse subdirectories concurrently for faster scanning
    if (subDirPromises.length > 0) {
      await Promise.all(subDirPromises);
    }
  } catch {
    // Ignore restricted/inaccessible system folders
  }
};

/**
 * Scans the entire Android external storage for PDF documents.
 */
export const scanDeviceForPdfs = async (): Promise<ScanResult> => {
  const startTime = Date.now();
  const discoveredFiles: PdfFile[] = [];

  await scanDirectoryRecursive(ROOT_STORAGE_PATH, discoveredFiles);

  // Deduplicate by normalized path
  const uniqueMap = new Map<string, PdfFile>();
  for (const file of discoveredFiles) {
    uniqueMap.set(file.id, file);
  }

  const files = Array.from(uniqueMap.values());
  return {
    files,
    scannedCount: files.length,
    durationMs: Date.now() - startTime,
  };
};

/**
 * Opens the native Android document picker so the user can manually select a PDF.
 * Copies content:// URIs to app cache if needed so react-native-pdf & pdf-lib can read them.
 */
export const pickPdfManually = async (): Promise<PdfFile | null> => {
  try {
    const [result] = await pick({
      type: [types.pdf],
      allowMultiSelection: false,
    });

    if (!result || !result.uri) return null;

    const fileName = result.name || `document_${Date.now()}.pdf`;
    let resolvedPath = result.uri;

    // Resolve content:// URI to a real local file path
    if (resolvedPath.startsWith('content://')) {
      const destPath = `${
        ReactNativeBlobUtil.fs.dirs.CacheDir
      }/${Date.now()}_${fileName}`;
      await ReactNativeBlobUtil.fs.cp(resolvedPath, destPath);
      resolvedPath = destPath;
    }

    const cleanPath = normalizePath(resolvedPath);
    const stat = await ReactNativeBlobUtil.fs.stat(cleanPath);

    return {
      id: cleanPath,
      name: fileName,
      path: cleanPath,
      size: Number(stat.size) || result.size || 0,
      lastModified: Number(stat.lastModified) || Date.now(),
      folderName: extractFolderName(cleanPath),
    };
  } catch (error) {
    if (
      isErrorWithCode(error) &&
      error.code === errorCodes.OPERATION_CANCELED
    ) {
      return null;
    }
    throw error;
  }
};
