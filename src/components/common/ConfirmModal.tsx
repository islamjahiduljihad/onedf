import React from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react-native';

interface ConfirmModalProps {
  visible: boolean;
  type?: 'danger' | 'success' | 'info';
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  visible,
  type = 'info',
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}) => {
  const iconBg =
    type === 'danger'
      ? 'bg-rose-100 dark:bg-rose-500/20'
      : type === 'success'
      ? 'bg-emerald-100 dark:bg-emerald-500/20'
      : 'bg-blue-100 dark:bg-blue-500/20';

  const confirmBtnBg =
    type === 'danger'
      ? 'bg-[#E11D48]'
      : type === 'success'
      ? 'bg-emerald-600'
      : 'bg-[#C8013C]';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View className="flex-1 items-center justify-center bg-black/65 px-6">
        <View className="w-full rounded-[32px] bg-white dark:bg-[#16161F] border border-zinc-200 dark:border-white/10 p-6 items-center">
          <View
            className={`h-14 w-14 items-center justify-center rounded-3xl ${iconBg} mb-4`}
          >
            {type === 'danger' ? (
              <Trash2 color="#E11D48" size={26} />
            ) : type === 'success' ? (
              <CheckCircle2 color="#10B981" size={26} />
            ) : (
              <AlertTriangle color="#3B82F6" size={26} />
            )}
          </View>

          <Text className="text-lg font-bold text-zinc-900 dark:text-white text-center">
            {title}
          </Text>
          <Text className="text-xs text-zinc-500 dark:text-zinc-400 text-center mt-2 leading-5">
            {message}
          </Text>

          <View className="mt-6 flex-row w-full gap-3">
            {onCancel ? (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={onCancel}
                className="flex-1 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-white/[0.08] py-3.5"
              >
                <Text className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  {cancelLabel}
                </Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onConfirm}
              className={`flex-1 items-center justify-center rounded-2xl py-3.5 ${confirmBtnBg}`}
            >
              <Text className="text-sm font-semibold text-white">
                {confirmLabel}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
