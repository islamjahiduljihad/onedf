import React from 'react';
import { View, Text } from 'react-native';
import { FileText } from 'lucide-react-native';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

/**
 * Centered empty state card with optional CTA button.
 */
export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}) => {
  return (
    <View className="flex-1 items-center justify-center px-8 py-12">
      <View className="h-16 w-16 items-center justify-center rounded-3xl bg-[#181822] border border-white/10 mb-4">
        {icon || <FileText color="#E11D48" size={28} />}
      </View>
      <Text className="text-lg font-bold text-white text-center">{title}</Text>
      <Text className="text-sm text-zinc-400 text-center mt-1.5 leading-5">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} className="mt-6 px-6" />
      ) : null}
    </View>
  );
};
