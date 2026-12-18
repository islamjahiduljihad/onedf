import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Type } from 'lucide-react-native';
import { Button } from '../common/Button';

const COLOR_PRESETS = ['#000000', '#C8013C', '#2563EB', '#059669', '#D97706'];

interface TextEditModalProps {
  visible: boolean;
  pageNumber: number;
  loading?: boolean;
  onSave: (text: string, fontSize: number, colorHex: string) => void;
  onClose: () => void;
}

/**
 * Modal for configuring a basic text annotation before embedding it into a PDF page.
 */
export const TextEditModal: React.FC<TextEditModalProps> = ({
  visible,
  pageNumber,
  loading = false,
  onSave,
  onClose,
}) => {
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState(16);
  const [selectedColor, setSelectedColor] = useState(COLOR_PRESETS[0]);

  const handleApply = () => {
    if (!text.trim()) return;
    onSave(text.trim(), fontSize, selectedColor);
    setText('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
    >
      <View className="flex-1 justify-end bg-black/75">
        <View className="rounded-t-3xl bg-[#16161F] border-t border-white/10 p-6">
          <View className="flex-row items-center gap-2 mb-4">
            <Type color="#E11D48" size={20} />
            <Text className="text-lg font-bold text-white">
              Add Text to Page {pageNumber}
            </Text>
          </View>

          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write your text here..."
            placeholderTextColor="#71717A"
            multiline
            className="min-h-[84px] rounded-2xl bg-[#0E0E14] border border-white/10 px-4 py-3 text-sm text-white"
          />

          {/* Font Size Selector */}
          <View className="mt-4 flex-row items-center justify-between">
            <Text className="text-xs font-medium text-zinc-400">
              Font Size: {fontSize}pt
            </Text>
            <View className="flex-row gap-2">
              {[12, 16, 22, 28].map(size => (
                <TouchableOpacity
                  key={size}
                  onPress={() => setFontSize(size)}
                  className={`rounded-xl px-3 py-1.5 ${
                    fontSize === size ? 'bg-[#C8013C]' : 'bg-white/[0.06]'
                  }`}
                >
                  <Text className="text-xs font-semibold text-white">
                    {size}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Color Picker */}
          <View className="mt-4 flex-row items-center justify-between">
            <Text className="text-xs font-medium text-zinc-400">
              Text Color
            </Text>
            <View className="flex-row gap-2.5">
              {COLOR_PRESETS.map(hex => (
                <TouchableOpacity
                  key={hex}
                  onPress={() => setSelectedColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`h-7 w-7 rounded-full border-2 ${
                    selectedColor === hex ? 'border-white' : 'border-white/20'
                  }`}
                />
              ))}
            </View>
          </View>

          <View className="mt-6 flex-row gap-3">
            <Button
              label="Cancel"
              variant="secondary"
              onPress={onClose}
              className="flex-1"
            />
            <Button
              label="Save to PDF"
              loading={loading}
              onPress={handleApply}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};
