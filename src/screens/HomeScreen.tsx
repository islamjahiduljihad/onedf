import React, { useEffect, useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  AppState,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  RefreshCw,
  FolderPlus,
  ShieldAlert,
  ArrowUpDown,
} from 'lucide-react-native';

import { RootStackParamList } from '../navigation/types';
import { PdfFile, SortOption } from '../types/pdf.types';
import { usePdfStore } from '../store/usePdfStore';
import { useStoragePermission } from '../hooks/useStoragePermission';
import { usePdfScanner } from '../hooks/usePdfScanner';
import { usePdfActions } from '../hooks/usePdfActions';
import { sortPdfFiles } from '../utils/fileHelpers';

import { ScreenWrapper } from '../components/layout/ScreenWrapper';
import { Header } from '../components/layout/Header';
import { SearchBar } from '../components/common/SearchBar';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingOverlay } from '../components/common/LoadingOverlay';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PdfCard } from '../components/pdf/PdfCard';
import { LockPdfModal } from '../components/pdf/LockPdfModal';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

const SORT_CYCLE: { value: SortOption; label: string }[] = [
  { value: 'date_desc', label: 'Newest' },
  { value: 'name_asc', label: 'Name A-Z' },
  { value: 'size_desc', label: 'Largest' },
];

export default function HomeScreen() {
  const navigation = useNavigation<NavProp>();

  const files = usePdfStore(s => s.files);
  const favoriteIds = usePdfStore(s => s.favoriteIds);
  const sortBy = usePdfStore(s => s.sortBy);
  const setSortBy = usePdfStore(s => s.setSortBy);
  const toggleFavorite = usePdfStore(s => s.toggleFavorite);

  const { hasPermission, isChecking, checkPermission, requestPermission } =
    useStoragePermission();
  const { isScanning, runDeviceScan, importPdfManually } = usePdfScanner();
  const { isProcessing, handleLockPdf, handleSharePdf, deletePdfFile } =
    usePdfActions();

  const [searchQuery, setSearchQuery] = useState('');
  const [lockTargetFile, setLockTargetFile] = useState<PdfFile | null>(null);
  const [deleteTargetFile, setDeleteTargetFile] = useState<PdfFile | null>(
    null,
  );
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        checkPermission();
      }
    });
    return () => sub.remove();
  }, [checkPermission]);

  useEffect(() => {
    if (hasPermission && files.length === 0) {
      runDeviceScan();
    }
  }, [hasPermission, files.length, runDeviceScan]);

  const filteredFiles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = query
      ? files.filter(
          f =>
            f.name.toLowerCase().includes(query) ||
            f.folderName.toLowerCase().includes(query),
        )
      : files;
    return sortPdfFiles(matched, sortBy);
  }, [files, searchQuery, sortBy]);

  const cycleSort = useCallback(() => {
    const currentIndex = SORT_CYCLE.findIndex(item => item.value === sortBy);
    const next = SORT_CYCLE[(currentIndex + 1) % SORT_CYCLE.length];
    setSortBy(next.value);
  }, [sortBy, setSortBy]);

  const currentSortLabel =
    SORT_CYCLE.find(item => item.value === sortBy)?.label || 'Newest';

  const handleOpenPdf = useCallback(
    (file: PdfFile) => navigation.navigate('PdfViewer', { file }),
    [navigation],
  );

  const handleEditPdf = useCallback(
    (file: PdfFile) => navigation.navigate('PdfEditor', { file }),
    [navigation],
  );

  const handleManualPick = async () => {
    const picked = await importPdfManually();
    if (picked) navigation.navigate('PdfViewer', { file: picked });
  };

  const confirmDelete = async () => {
    if (!deleteTargetFile) return;
    const target = deleteTargetFile;
    setDeleteTargetFile(null);
    const err = await deletePdfFile(target);
    if (err) {
      setErrorModalMessage(err);
    }
  };

  return (
    <ScreenWrapper>
      <Header
        title="OneDF"
        subtitle={`${files.length} PDF ${
          files.length === 1 ? 'file' : 'files'
        }`}
        rightAction={
          <>
            <TouchableOpacity
              onPress={handleManualPick}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-white dark:bg-[#181822] border border-zinc-200 dark:border-white/10"
            >
              <FolderPlus color="#71717A" size={18} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={runDeviceScan}
              disabled={isScanning || !hasPermission}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-[#C8013C]"
            >
              <RefreshCw color="#FFFFFF" size={18} />
            </TouchableOpacity>
          </>
        }
      />

      {!hasPermission && !isChecking ? (
        <EmptyState
          icon={<ShieldAlert color="#E11D48" size={28} />}
          title="Storage Access Needed"
          description="Enable All Files Access in Settings so OneDF can automatically find and manage all PDFs on your device."
          actionLabel="Grant Permission"
          onAction={requestPermission}
        />
      ) : (
        <>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} />

          <View className="flex-row items-center justify-between px-5 mb-2.5">
            <Text className="text-xs text-zinc-500 dark:text-zinc-400">
              {filteredFiles.length}{' '}
              {filteredFiles.length === 1 ? 'document' : 'documents'}
            </Text>
            <TouchableOpacity
              onPress={cycleSort}
              className="flex-row items-center gap-1.5 rounded-xl bg-white dark:bg-[#181822] border border-zinc-200 dark:border-white/10 px-3 py-1.5"
            >
              <ArrowUpDown color="#71717A" size={13} />
              <Text className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                {currentSortLabel}
              </Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={filteredFiles}
            keyExtractor={item => item.id}
            contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
            refreshControl={
              <RefreshControl
                refreshing={isScanning}
                onRefresh={runDeviceScan}
                tintColor="#E11D48"
                colors={['#E11D48']}
              />
            }
            renderItem={({ item }) => (
              <PdfCard
                file={item}
                isFavorite={favoriteIds.includes(item.id)}
                onPress={handleOpenPdf}
                onShare={handleSharePdf}
                onLock={setLockTargetFile}
                onEdit={handleEditPdf}
                onDelete={setDeleteTargetFile}
                onToggleFavorite={toggleFavorite}
              />
            )}
            ListEmptyComponent={
              <EmptyState
                title={searchQuery ? 'No Matching PDFs' : 'No PDFs Found'}
                description={
                  searchQuery
                    ? 'Try a different keyword.'
                    : 'Tap the scan button to refresh or pick a PDF manually.'
                }
                actionLabel={searchQuery ? undefined : 'Scan Device'}
                onAction={searchQuery ? undefined : runDeviceScan}
              />
            }
          />
        </>
      )}

      {/* Lock Modal */}
      <LockPdfModal
        visible={Boolean(lockTargetFile)}
        fileName={lockTargetFile?.name || ''}
        loading={isProcessing}
        onClose={() => setLockTargetFile(null)}
        onConfirm={async password => {
          if (!lockTargetFile) return;
          const locked = await handleLockPdf(lockTargetFile, password);
          setLockTargetFile(null);
          if (locked) {
            navigation.navigate('PdfViewer', {
              file: locked,
              initialPassword: password,
            });
          } else {
            setErrorModalMessage('Could not encrypt this PDF file.');
          }
        }}
      />

      {/* Permanent Delete Confirmation Modal */}
      <ConfirmModal
        visible={Boolean(deleteTargetFile)}
        type="danger"
        title="Delete Permanently?"
        message={`"${
          deleteTargetFile?.name || ''
        }" will be permanently removed from your device storage.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onCancel={() => setDeleteTargetFile(null)}
        onConfirm={confirmDelete}
      />

      {/* Error Info Modal */}
      <ConfirmModal
        visible={Boolean(errorModalMessage)}
        type="info"
        title="Action Failed"
        message={errorModalMessage || ''}
        confirmLabel="OK"
        onConfirm={() => setErrorModalMessage(null)}
      />

      <LoadingOverlay visible={isProcessing} message="Encrypting PDF..." />
    </ScreenWrapper>
  );
}
