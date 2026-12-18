/**
 * Global configuration constants for OneDF.
 */
export const APP_CONFIG = {
  NAME: 'OneDF',
  VERSION: '1.0.0',
  OUTPUT_FOLDER_NAME: 'OneDF',
  MAX_RECENTS: 25,
  /**
   * Directories to skip during recursive device scanning for performance
   * and to avoid Android scoped-storage permission errors.
   */
  IGNORED_DIRECTORIES: [
    'Android',
    '.Trash',
    '.thumbnails',
    '.cache',
    'cache',
    'LOST.DIR',
    'DCIM/.thumbnails',
  ],
} as const;
