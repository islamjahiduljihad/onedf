import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Super-rounded reusable action button with variant support.
 */
export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  className = '',
}) => {
  const variantStyles: Record<string, string> = {
    primary: 'bg-[#C8013C]',
    secondary: 'bg-[#1D1D26] border border-white/10',
    ghost: 'bg-transparent',
    danger: 'bg-red-600/20 border border-red-500/40',
  };

  const textStyles: Record<string, string> = {
    primary: 'text-white',
    secondary: 'text-zinc-100',
    ghost: 'text-zinc-300',
    danger: 'text-red-400',
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled || loading}
      onPress={onPress}
      className={`flex-row items-center justify-center rounded-2xl px-4 py-3.5 ${
        variantStyles[variant]
      } ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#FFFFFF" />
      ) : (
        <View className="flex-row items-center gap-2">
          {icon}
          <Text className={`text-sm font-semibold ${textStyles[variant]}`}>
            {label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};
