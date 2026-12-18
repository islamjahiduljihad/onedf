import { PdfFile, SortOption } from '../types/pdf.types';

/**
 * Removes `file://` prefix if present to ensure consistent filesystem paths.
 */
export const normalizePath = (rawPath: string): string => {
  return rawPath.replace(/^file:\/\//i, '');
};

/**
 * Extracts the immediate parent directory name from an absolute file path.
 * Example: "/storage/emulated/0/Download/book.pdf" -> "Download"
 */
export const extractFolderName = (filePath: string): string => {
  const normalized = normalizePath(filePath);
  const segments = normalized.split('/').filter(Boolean);
  if (segments.length < 2) return 'Internal Storage';
  return segments[segments.length - 2];
};

/**
 * Generates a unique, deterministic output filename for locked or edited PDFs.
 * Example: "invoice.pdf" + "locked" -> "invoice_locked_1732350000.pdf"
 */
export const generateOutputFileName = (
  originalName: string,
  suffix: 'locked' | 'edited',
): string => {
  const baseName = originalName.replace(/\.pdf$/i, '');
  const timestamp = Math.floor(Date.now() / 1000);
  return `${baseName}_${suffix}_${timestamp}.pdf`;
};

/**
 * Sorts an array of PdfFile objects without mutating the original array.
 */
export const sortPdfFiles = (
  files: PdfFile[],
  sortBy: SortOption,
): PdfFile[] => {
  return [...files].sort((a, b) => {
    switch (sortBy) {
      case 'date_desc':
        return b.lastModified - a.lastModified;
      case 'date_asc':
        return a.lastModified - b.lastModified;
      case 'name_asc':
        return a.name.localeCompare(b.name);
      case 'name_desc':
        return b.name.localeCompare(a.name);
      case 'size_desc':
        return b.size - a.size;
      default:
        return 0;
    }
  });
};
