/* eslint-disable react-native/no-inline-styles */
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Pdf from 'react-native-pdf';
import { ArrowLeft, Lock, Share2, Edit3, Columns } from 'lucide-react-native';

import { RootStackParamList } from '../navigation/types';
import { usePdfStore } from '../store/usePdfStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { usePdfActions } from '../hooks/usePdfActions';
import { stripPdfExtension } from '../utils/formatters';

import { ScreenWrapper } from '../components/layout/ScreenWrapper';
import { PasswordPromptModal } from '../components/pdf/PasswordPromptModal';
import { LockPdfModal } from '../components/pdf/LockPdfModal';
import { LoadingOverlay } from '../components/common/LoadingOverlay';

type ViewerRouteProp = RouteProp<RootStackParamList, 'PdfViewer'>;
type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function PdfViewerScreen() {
  const route = useRoute<ViewerRouteProp>();
  const navigation = useNavigation<NavProp>();
  const { file, initialPassword } = route.params;

  const markAsRecent = usePdfStore(s => s.markAsRecent);
  const updateReadingProgress = usePdfStore(s => s.updateReadingProgress);
  const markFileLockStatus = usePdfStore(s => s.markFileLockStatus);

  const horizontalScroll = useSettingsStore(s => s.horizontalScroll);
  const enablePaging = useSettingsStore(s => s.enablePaging);
  const toggleHorizontalScroll = useSettingsStore(
    s => s.toggleHorizontalScroll,
  );

  const { isProcessing, handleLockPdf, handleSharePdf } = usePdfActions();

  const [password, setPassword] = useState<string>(initialPassword || '');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [showLockModal, setShowLockModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(file.lastReadPage || 1);
  const [totalPages, setTotalPages] = useState(file.totalPages || 0);
  const [controlsVisible, setControlsVisible] = useState(true);

  useEffect(() => {
    markAsRecent(file.id);
  }, [file.id, markAsRecent]);

  const handlePdfError = (error: any) => {
    const message = String(error?.message || error || '').toLowerCase();
    if (message.includes('password')) {
      markFileLockStatus(file.id, true);
      setPasswordError(
        password ? 'Incorrect password. Please try again.' : null,
      );
      setShowPasswordModal(true);
    }
  };

  return (
    <ScreenWrapper>
      {/* Floating Top Bar */}
      {controlsVisible ? (
        <View className="flex-row items-center justify-between px-4 py-3 bg-[#13131A] border-b border-white/10">
          <View className="flex-row items-center flex-1 pr-3">
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] mr-3"
            >
              <ArrowLeft color="#FFFFFF" size={18} />
            </TouchableOpacity>
            <Text
              className="text-sm font-semibold text-white flex-1"
              numberOfLines={1}
            >
              {stripPdfExtension(file.name)}
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('PdfEditor', { file, password })
              }
              className="h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06]"
            >
              <Edit3 color="#E4E4E7" size={16} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowLockModal(true)}
              className="h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06]"
            >
              <Lock color="#E4E4E7" size={16} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleSharePdf(file)}
              className="h-9 w-9 items-center justify-center rounded-xl bg-[#C8013C]"
            >
              <Share2 color="#FFFFFF" size={16} />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* PDF Canvas */}
      <View className="flex-1 bg-[#0B0B0F]">
        <Pdf
          key={`${file.path}-${password}`}
          source={{ uri: `file://${file.path}`, cache: false }}
          password={password}
          page={currentPage}
          horizontal={horizontalScroll}
          enablePaging={enablePaging}
          trustAllCerts={false}
          style={{
            flex: 1,
            width: Dimensions.get('window').width,
            backgroundColor: '#0B0B0F',
          }}
          onLoadComplete={numberOfPages => {
            setTotalPages(numberOfPages);
            setShowPasswordModal(false);
            setPasswordError(null);
            updateReadingProgress(file.id, currentPage, numberOfPages);
          }}
          onPageChanged={(page, numberOfPages) => {
            setCurrentPage(page);
            setTotalPages(numberOfPages);
            updateReadingProgress(file.id, page, numberOfPages);
          }}
          onPageSingleTap={() => setControlsVisible(prev => !prev)}
          onError={handlePdfError}
        />
      </View>

      {/* Floating Bottom Bar */}
      {controlsVisible && totalPages > 0 ? (
        <View className="flex-row items-center justify-between px-5 py-3 bg-[#13131A] border-t border-white/10">
          <View className="rounded-xl bg-white/[0.06] px-3 py-1.5">
            <Text className="text-xs font-semibold text-zinc-200">
              Page {currentPage} / {totalPages}
            </Text>
          </View>

          <TouchableOpacity
            onPress={toggleHorizontalScroll}
            className="flex-row items-center gap-1.5 rounded-xl bg-white/[0.06] px-3 py-1.5"
          >
            <Columns color="#E4E4E7" size={14} />
            <Text className="text-xs font-medium text-zinc-200">
              {horizontalScroll ? 'Horizontal' : 'Vertical'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <PasswordPromptModal
        visible={showPasswordModal}
        fileName={file.name}
        errorMessage={passwordError}
        onCancel={() => {
          setShowPasswordModal(false);
          navigation.goBack();
        }}
        onSubmit={enteredPassword => {
          setPassword(enteredPassword);
          setShowPasswordModal(false);
        }}
      />

      <LockPdfModal
        visible={showLockModal}
        fileName={file.name}
        loading={isProcessing}
        onClose={() => setShowLockModal(false)}
        onConfirm={async newPassword => {
          const locked = await handleLockPdf(file, newPassword);
          setShowLockModal(false);
          if (locked) {
            navigation.replace('PdfViewer', {
              file: locked,
              initialPassword: newPassword,
            });
          }
        }}
      />

      <LoadingOverlay visible={isProcessing} message="Locking PDF..." />
    </ScreenWrapper>
  );
}
