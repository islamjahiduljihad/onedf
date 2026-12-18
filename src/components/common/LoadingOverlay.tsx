import React from 'react';
import { Modal, View, Text, ActivityIndicator } from 'react-native';

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible,
  message = 'Processing...',
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center bg-black/60 px-8">
        <View className="items-center rounded-[28px] bg-white dark:bg-[#16161F] border border-zinc-200 dark:border-white/10 px-8 py-6">
          <ActivityIndicator size="large" color="#E11D48" />
          <Text className="mt-3.5 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
            {message}
          </Text>
        </View>
      </View>
    </Modal>
  );
};
