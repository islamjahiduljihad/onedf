/**
 * Core TypeScript definitions for OneDF PDF Reader & Editor.
 */

export interface PdfFile {
  /** Unique identifier derived from normalized file path */
  id: string;
  /** Display name including .pdf extension */
  name: string;
  /** Absolute file path on the Android filesystem */
  path: string;
  /** File size in bytes */
  size: number;
  /** Last modified timestamp in milliseconds */
  lastModified: number;
  /** Parent directory name for quick UI grouping (e.g., "Download", "Documents") */
  folderName: string;
  /** Whether the PDF is currently password-protected (detected lazily or after locking) */
  isLocked?: boolean;
  /** Last read page number (1-indexed) for resume reading */
  lastReadPage?: number;
  /** Total number of pages (populated once opened) */
  totalPages?: number;
}

export type SortOption =
  | 'date_desc'
  | 'date_asc'
  | 'name_asc'
  | 'name_desc'
  | 'size_desc';

export type AppThemeMode = 'dark' | 'light' | 'system';

export interface TextAnnotationPayload {
  /** Text content to inject into the PDF */
  text: string;
  /** 1-indexed page number where text will be placed */
  pageNumber: number;
  /** Horizontal position (0 to 100 percentage of page width) */
  xPercent: number;
  /** Vertical position (0 to 100 percentage of page height from top) */
  yPercent: number;
  /** Font size in points */
  fontSize: number;
  /** Hex color string (e.g., "#000000", "#C8013C") */
  colorHex: string;
}

export interface ScanResult {
  files: PdfFile[];
  scannedCount: number;
  durationMs: number;
}
