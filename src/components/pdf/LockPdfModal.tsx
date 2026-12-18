import React, { useState } from 'react';
import { Modal, View, Text, TextInput, TouchableOpacity } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';

interface LockPdfModalProps {
  visible: boolean;
  fileName: string;
  loading?: boolean;
  onConfirm: (password: string) => void;
  onClose: () => void;
}

export const LockPdfModal: React.FC<LockPdfModalProps> = ({
  visible,
  fileName,
  loading = false,
  onConfirm,
  onClose,
}) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLock = () => {
    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError(null);
    onConfirm(password);
    setPassword('');
    setConfirmPassword('');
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
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-500/20 mb-4">
            <ShieldCheck color="#10B981" size={24} />
          </View>

          <Text className="text-lg font-bold text-zinc-900 dark:text-white">
            Lock PDF
          </Text>
          <Text
            className="text-xs text-zinc-500 dark:text-zinc-400 mt-1"
            numberOfLines={2}
          >
            Protect "{fileName}" with a password.
          </Text>

          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="New password (min 4 chars)"
            placeholderTextColor="#71717A"
            secureTextEntry
            className="mt-4 rounded-2xl bg-zinc-100 dark:bg-[#0E0E14] border border-zinc-200 dark:border-white/10 px-4 py-3.5 text-sm text-zinc-900 dark:text-white"
          />

          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm password"
            placeholderTextColor="#71717A"
            secureTextEntry
            className="mt-3 rounded-2xl bg-zinc-100 dark:bg-[#0E0E14] border border-zinc-200 dark:border-white/10 px-4 py-3.5 text-sm text-zinc-900 dark:text-white"
          />

          {error ? (
            <Text className="mt-2 text-xs text-rose-500">{error}</Text>
          ) : null}

          <View className="mt-5 flex-row gap-3">
            <TouchableOpacity
              onPress={onClose}
              className="flex-1 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-white/[0.08] py-3.5"
            >
              <Text className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              disabled={loading}
              onPress={handleLock}
              className="flex-1 items-center justify-center rounded-2xl bg-[#C8013C] py-3.5"
            >
              <Text className="text-sm font-semibold text-white">Lock PDF</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
