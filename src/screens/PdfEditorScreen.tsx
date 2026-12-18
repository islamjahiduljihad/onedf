import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Pdf from 'react-native-pdf';
import { ArrowLeft, Type } from 'lucide-react-native';

import { RootStackParamList } from '../navigation/types';
import { usePdfActions } from '../hooks/usePdfActions';

import { ScreenWrapper } from '../components/layout/ScreenWrapper';
import { TextEditModal } from '../components/pdf/TextEditModal';
import { LoadingOverlay } from '../components/common/LoadingOverlay';

type EditorRouteProp = RouteProp<RootStackParamList, 'PdfEditor'>;
type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function PdfEditorScreen() {
  const route = useRoute<EditorRouteProp>();
  const navigation = useNavigation<NavProp>();
  const { file, password } = route.params;

  const { isProcessing, handleAddText } = usePdfActions();

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showTextModal, setShowTextModal] = useState(false);

  const handleSaveText = async (
    text: string,
    fontSize: number,
    colorHex: string,
  ) => {
    setShowTextModal(false);
    const editedFile = await handleAddText(
      file,
      {
        text,
        pageNumber: currentPage,
        xPercent: 12,
        yPercent: 15,
        fontSize,
        colorHex,
      },
      password,
    );

    if (editedFile) {
      navigation.replace('PdfViewer', { file: editedFile });
    }
  };

  return (
    <ScreenWrapper>
      {/* Editor Header */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-[#13131A] border-b border-white/10">
        <View className="flex-row items-center flex-1">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06] mr-3"
          >
            <ArrowLeft color="#FFFFFF" size={18} />
          </TouchableOpacity>
          <View>
            <Text className="text-sm font-bold text-white">
              Basic PDF Editor
            </Text>
            <Text className="text-[11px] text-zinc-400">
              Page {currentPage} of {totalPages}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setShowTextModal(true)}
          className="flex-row items-center gap-1.5 rounded-xl bg-[#C8013C] px-3.5 py-2"
        >
          <Type color="#FFFFFF" size={15} />
          <Text className="text-xs font-semibold text-white">Add Text</Text>
        </TouchableOpacity>
      </View>

      {/* Preview Canvas */}
      <View className="flex-1 bg-[#0B0B0F]">
        <Pdf
          source={{ uri: `file://${file.path}`, cache: false }}
          password={password}
          style={{
            flex: 1,
            width: Dimensions.get('window').width,
            backgroundColor: '#0B0B0F',
          }}
          onLoadComplete={pages => setTotalPages(pages)}
          onPageChanged={page => setCurrentPage(page)}
        />
      </View>

      <TextEditModal
        visible={showTextModal}
        pageNumber={currentPage}
        loading={isProcessing}
        onClose={() => setShowTextModal(false)}
        onSave={handleSaveText}
      />

      <LoadingOverlay visible={isProcessing} message="Saving edited PDF..." />
    </ScreenWrapper>
  );
}
