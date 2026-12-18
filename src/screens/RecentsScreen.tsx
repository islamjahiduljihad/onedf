import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Trash2, Clock, Star } from 'lucide-react-native';

import { RootStackParamList } from '../navigation/types';
import { PdfFile } from '../types/pdf.types';
import { usePdfStore } from '../store/usePdfStore';
import { usePdfActions } from '../hooks/usePdfActions';

import { ScreenWrapper } from '../components/layout/ScreenWrapper';
import { Header } from '../components/layout/Header';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { LoadingOverlay } from '../components/common/LoadingOverlay';
import { PdfCard } from '../components/pdf/PdfCard';
import { LockPdfModal } from '../components/pdf/LockPdfModal';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function RecentsScreen() {
  const navigation = useNavigation<NavProp>();

  const files = usePdfStore(s => s.files);
  const recentIds = usePdfStore(s => s.recentIds);
  const favoriteIds = usePdfStore(s => s.favoriteIds);
  const toggleFavorite = usePdfStore(s => s.toggleFavorite);
  const clearRecents = usePdfStore(s => s.clearRecents);

  const { isProcessing, handleLockPdf, handleSharePdf, deletePdfFile } =
    usePdfActions();

  const [activeSegment, setActiveSegment] = useState<'recents' | 'favorites'>(
    'recents',
  );
  const [lockTargetFile, setLockTargetFile] = useState<PdfFile | null>(null);
  const [deleteTargetFile, setDeleteTargetFile] = useState<PdfFile | null>(
    null,
  );
  const [showClearRecentsModal, setShowClearRecentsModal] = useState(false);
  const [errorModalMessage, setErrorModalMessage] = useState<string | null>(
    null,
  );

  const displayedFiles = useMemo(() => {
    const fileMap = new Map(files.map(f => [f.id, f]));
    const targetIds = activeSegment === 'recents' ? recentIds : favoriteIds;
    return targetIds
      .map(id => fileMap.get(id))
      .filter((f): f is PdfFile => Boolean(f));
  }, [files, recentIds, favoriteIds, activeSegment]);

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
        title="Library"
        subtitle={
          activeSegment === 'recents' ? 'Recent reads' : 'Starred documents'
        }
        rightAction={
          activeSegment === 'recents' && recentIds.length > 0 ? (
            <TouchableOpacity
              onPress={() => setShowClearRecentsModal(true)}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-white dark:bg-[#181822] border border-zinc-200 dark:border-white/10"
            >
              <Trash2 color="#71717A" size={18} />
            </TouchableOpacity>
          ) : null
        }
      />

      <View className="mx-5 mb-4 flex-row rounded-2xl bg-zinc-200/70 dark:bg-[#15151E] p-1 border border-zinc-200 dark:border-white/10">
        <TouchableOpacity
          onPress={() => setActiveSegment('recents')}
          className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 ${
            activeSegment === 'recents' ? 'bg-white dark:bg-[#C8013C]' : ''
          }`}
        >
          <Clock
            size={14}
            color={activeSegment === 'recents' ? '#E11D48' : '#71717A'}
          />
          <Text
            className={`text-xs font-semibold ${
              activeSegment === 'recents'
                ? 'text-zinc-900 dark:text-white'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Recents ({recentIds.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveSegment('favorites')}
          className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl py-2.5 ${
            activeSegment === 'favorites' ? 'bg-white dark:bg-[#C8013C]' : ''
          }`}
        >
          <Star
            size={14}
            color={activeSegment === 'favorites' ? '#E11D48' : '#71717A'}
          />
          <Text
            className={`text-xs font-semibold ${
              activeSegment === 'favorites'
                ? 'text-zinc-900 dark:text-white'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Favorites ({favoriteIds.length})
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={displayedFiles}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
        renderItem={({ item }) => (
          <PdfCard
            file={item}
            isFavorite={favoriteIds.includes(item.id)}
            onPress={file => navigation.navigate('PdfViewer', { file })}
            onShare={handleSharePdf}
            onLock={setLockTargetFile}
            onEdit={file => navigation.navigate('PdfEditor', { file })}
            onDelete={setDeleteTargetFile}
            onToggleFavorite={toggleFavorite}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title={
              activeSegment === 'recents'
                ? 'No Recent Files'
                : 'No Favorites Yet'
            }
            description={
              activeSegment === 'recents'
                ? 'PDFs you open will appear here.'
                : 'Star any PDF card to save it here.'
            }
          />
        }
      />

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

      <ConfirmModal
        visible={showClearRecentsModal}
        type="danger"
        title="Clear Recent History?"
        message="This will only clear your recent list. Your actual PDF files will remain safe."
        confirmLabel="Clear"
        cancelLabel="Cancel"
        onCancel={() => setShowClearRecentsModal(false)}
        onConfirm={() => {
          clearRecents();
          setShowClearRecentsModal(false);
        }}
      />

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
