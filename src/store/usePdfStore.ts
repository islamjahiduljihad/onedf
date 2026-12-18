import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PdfFile, SortOption } from '../types/pdf.types';
import { STORAGE_KEYS } from '../constants/storageKeys';
import { APP_CONFIG } from '../constants/appConfig';

interface PdfStoreState {
  /** All PDF files discovered on the device */
  files: PdfFile[];
  /** Ordered list of recently opened file IDs */
  recentIds: string[];
  /** List of bookmarked/favorite file IDs */
  favoriteIds: string[];
  /** Active sorting preference */
  sortBy: SortOption;
  /** Timestamp of the last completed device scan */
  lastScannedAt: number | null;

  // Actions
  setFiles: (files: PdfFile[]) => void;
  addOrUpdateFile: (file: PdfFile) => void;
  removeFile: (fileId: string) => void;
  markAsRecent: (fileId: string) => void;
  toggleFavorite: (fileId: string) => void;
  updateReadingProgress: (
    fileId: string,
    page: number,
    totalPages?: number,
  ) => void;
  markFileLockStatus: (fileId: string, isLocked: boolean) => void;
  setSortBy: (sortBy: SortOption) => void;
  clearRecents: () => void;
}

export const usePdfStore = create<PdfStoreState>()(
  persist(
    set => ({
      files: [],
      recentIds: [],
      favoriteIds: [],
      sortBy: 'date_desc',
      lastScannedAt: null,

      setFiles: incomingFiles =>
        set(state => {
          // Preserve existing metadata (lastReadPage, totalPages, isLocked) across re-scans
          const existingMap = new Map(state.files.map(f => [f.id, f]));
          const merged = incomingFiles.map(file => {
            const prev = existingMap.get(file.id);
            return prev
              ? {
                  ...file,
                  isLocked: prev.isLocked,
                  lastReadPage: prev.lastReadPage,
                  totalPages: prev.totalPages,
                }
              : file;
          });

          return {
            files: merged,
            lastScannedAt: Date.now(),
          };
        }),

      addOrUpdateFile: file =>
        set(state => {
          const exists = state.files.some(f => f.id === file.id);
          const updatedFiles = exists
            ? state.files.map(f => (f.id === file.id ? { ...f, ...file } : f))
            : [file, ...state.files];
          return { files: updatedFiles };
        }),

      removeFile: fileId =>
        set(state => ({
          files: state.files.filter(f => f.id !== fileId),
          recentIds: state.recentIds.filter(id => id !== fileId),
          favoriteIds: state.favoriteIds.filter(id => id !== fileId),
        })),

      markAsRecent: fileId =>
        set(state => {
          const filtered = state.recentIds.filter(id => id !== fileId);
          return {
            recentIds: [fileId, ...filtered].slice(0, APP_CONFIG.MAX_RECENTS),
          };
        }),

      toggleFavorite: fileId =>
        set(state => {
          const isFav = state.favoriteIds.includes(fileId);
          return {
            favoriteIds: isFav
              ? state.favoriteIds.filter(id => id !== fileId)
              : [fileId, ...state.favoriteIds],
          };
        }),

      updateReadingProgress: (fileId, page, totalPages) =>
        set(state => ({
          files: state.files.map(f =>
            f.id === fileId
              ? {
                  ...f,
                  lastReadPage: page,
                  totalPages: totalPages ?? f.totalPages,
                }
              : f,
          ),
        })),

      markFileLockStatus: (fileId, isLocked) =>
        set(state => ({
          files: state.files.map(f =>
            f.id === fileId ? { ...f, isLocked } : f,
          ),
        })),

      setSortBy: sortBy => set({ sortBy }),

      clearRecents: () => set({ recentIds: [] }),
    }),
    {
      name: STORAGE_KEYS.PDF_STORE,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
