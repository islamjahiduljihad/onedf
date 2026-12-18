import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  pick,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import { Type, Image as ImageIcon, Upload } from 'lucide-react-native';

interface WatermarkModalProps {
  visible: boolean;
  loading?: boolean;
  onApplyText: (text: string, colorHex: string) => void;
  onApplyImage: (imageUri: string, mimeType: string) => void;
  onClose: () => void;
}

const COLORS = ['#C8013C', '#18181B', '#2563EB', '#059669', '#D97706'];

export const WatermarkModal: React.FC<WatermarkModalProps> = ({
  visible,
  loading = false,
  onApplyText,
  onApplyImage,
  onClose,
}) => {
  const [mode, setMode] = useState<'text' | 'image'>('text');
  const [text, setText] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [pickedImage, setPickedImage] = useState<{
    uri: string;
    type: string;
    name: string;
  } | null>(null);

  const handlePickImage = async () => {
    try {
      const [res] = await pick({
        type: [types.images],
        allowMultiSelection: false,
      });
      if (res?.uri) {
        setPickedImage({
          uri: res.uri,
          type: res.type || 'image/png',
          name: res.name || 'watermark.png',
        });
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED)
        return;
    }
  };

  const handleConfirm = () => {
    if (mode === 'text') {
      if (!text.trim()) return;
      onApplyText(text.trim(), color);
      setText('');
    } else if (pickedImage) {
      onApplyImage(pickedImage.uri, pickedImage.type);
      setPickedImage(null);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      <View className="flex-1 justify-end bg-black/65">
        <View className="rounded-t-[36px] bg-white dark:bg-[#16161F] border-t border-zinc-200 dark:border-white/10 p-6">
          <View className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 self-center mb-5" />
          <Text className="text-lg font-bold text-zinc-900 dark:text-white mb-4">
            Custom Watermark
          </Text>

          {/* Mode Switcher */}
          <View className="flex-row rounded-2xl bg-zinc-100 dark:bg-[#0E0E14] p-1 mb-5">
            <TouchableOpacity
              onPress={() => setMode('text')}
              className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl py-2.5 ${
                mode === 'text' ? 'bg-white dark:bg-[#C8013C]' : ''
              }`}
            >
              <Type size={15} color={mode === 'text' ? '#E11D48' : '#71717A'} />
              <Text
                className={`text-xs font-semibold ${
                  mode === 'text'
                    ? 'text-zinc-900 dark:text-white'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                Text
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setMode('image')}
              className={`flex-1 flex-row items-center justify-center gap-2 rounded-xl py-2.5 ${
                mode === 'image' ? 'bg-white dark:bg-[#C8013C]' : ''
              }`}
            >
              <ImageIcon
                size={15}
                color={mode === 'image' ? '#E11D48' : '#71717A'}
              />
              <Text
                className={`text-xs font-semibold ${
                  mode === 'image'
                    ? 'text-zinc-900 dark:text-white'
                    : 'text-zinc-500 dark:text-zinc-400'
                }`}
              >
                Image
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'text' ? (
            <>
              <TextInput
                value={text}
                onChangeText={setText}
                placeholder="Type watermark text (e.g. CONFIDENTIAL)"
                placeholderTextColor="#71717A"
                className="rounded-2xl bg-zinc-100 dark:bg-[#0E0E14] border border-zinc-200 dark:border-white/10 px-4 py-3.5 text-sm text-zinc-900 dark:text-white"
              />
              <View className="flex-row items-center justify-between mt-4">
                <Text className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  Color
                </Text>
                <View className="flex-row gap-2.5">
                  {COLORS.map(hex => (
                    <TouchableOpacity
                      key={hex}
                      onPress={() => setColor(hex)}
                      style={{ backgroundColor: hex }}
                      className={`h-7 w-7 rounded-full border-2 ${
                        color === hex
                          ? 'border-zinc-900 dark:border-white'
                          : 'border-transparent'
                      }`}
                    />
                  ))}
                </View>
              </View>
            </>
          ) : (
            <TouchableOpacity
              onPress={handlePickImage}
              className="items-center justify-center rounded-3xl border border-dashed border-zinc-300 dark:border-white/20 bg-zinc-50 dark:bg-[#0E0E14] py-6 px-4"
            >
              {pickedImage ? (
                <View className="items-center">
                  <Image
                    source={{ uri: pickedImage.uri }}
                    className="h-20 w-20 rounded-2xl mb-2"
                    resizeMode="contain"
                  />
                  <Text
                    className="text-xs font-medium text-zinc-700 dark:text-zinc-300"
                    numberOfLines={1}
                  >
                    {pickedImage.name}
                  </Text>
                </View>
              ) : (
                <>
                  <Upload color="#E11D48" size={24} />
                  <Text className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mt-2">
                    Tap to select PNG / JPG image
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}

          <View className="mt-6 flex-row gap-3">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-white/[0.08] py-3.5"
            >
              <Text className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={
                loading || (mode === 'text' ? !text.trim() : !pickedImage)
              }
              onPress={handleConfirm}
              className="flex-1 items-center justify-center rounded-2xl bg-[#C8013C] py-3.5"
            >
              <Text className="text-sm font-semibold text-white">Apply</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
