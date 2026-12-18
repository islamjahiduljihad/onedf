import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { Lock, Eye, EyeOff } from 'lucide-react-native';

interface PasswordPromptModalProps {
  visible: boolean;
  fileName: string;
  errorMessage?: string | null;
  onSubmit: (password: string) => void;
  onCancel: () => void;
}

export const PasswordPromptModal: React.FC<PasswordPromptModalProps> = ({
  visible,
  fileName,
  errorMessage,
  onSubmit,
  onCancel,
}) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleConfirm = () => {
    if (!password.trim()) return;
    onSubmit(password);
    setPassword('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center bg-black/65 px-6">
        <View className="w-full rounded-[32px] bg-white dark:bg-[#16161F] border border-zinc-200 dark:border-white/10 p-6">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 dark:bg-[#C8013C]/20 mb-4">
            <Lock color="#E11D48" size={22} />
          </View>

          <Text className="text-lg font-bold text-zinc-900 dark:text-white">
            Protected PDF
          </Text>
          <Text
            className="text-xs text-zinc-500 dark:text-zinc-400 mt-1"
            numberOfLines={2}
          >
            Enter password for "{fileName}"
          </Text>

          <View className="mt-4 flex-row items-center rounded-2xl bg-zinc-100 dark:bg-[#0E0E14] border border-zinc-200 dark:border-white/10 px-4">
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#71717A"
              secureTextEntry={!showPassword}
              autoFocus
              className="flex-1 py-3.5 text-sm text-zinc-900 dark:text-white"
              onSubmitEditing={handleConfirm}
            />
            <TouchableOpacity onPress={() => setShowPassword(prev => !prev)}>
              {showPassword ? (
                <EyeOff color="#71717A" size={18} />
              ) : (
                <Eye color="#71717A" size={18} />
              )}
            </TouchableOpacity>
          </View>

          {errorMessage ? (
            <Text className="mt-2 text-xs text-rose-500">{errorMessage}</Text>
          ) : null}

          <View className="mt-5 flex-row gap-3">
            <TouchableOpacity
              onPress={onCancel}
              className="flex-1 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-white/[0.08] py-3.5"
            >
              <Text className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleConfirm}
              className="flex-1 items-center justify-center rounded-2xl bg-[#C8013C] py-3.5"
            >
              <Text className="text-sm font-semibold text-white">Unlock</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
