/**
 * Formatting utilities for file sizes, timestamps, and strings.
 */

/**
 * Converts bytes into a human-readable string (e.g., "2.4 MB").
 */
export const formatFileSize = (bytes: number): string => {
  if (!bytes || bytes <= 0) return '0 B';

  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / Math.pow(1024, exponent);

  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
};

/**
 * Formats a timestamp into a concise date string (e.g., "Nov 23, 2026").
 */
export const formatDate = (timestamp: number): string => {
  if (!timestamp) return 'Unknown date';

  const date = new Date(timestamp);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/**
 * Strips the `.pdf` extension for cleaner card titles when needed.
 */
export const stripPdfExtension = (fileName: string): string => {
  return fileName.replace(/\.pdf$/i, '');
};
