import React from 'react';
import { View, Text } from 'react-native';

interface HeaderProps {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  rightAction,
}) => {
  return (
    <View className="flex-row items-center justify-between px-5 pt-4 pb-3">
      <View className="flex-row items-center flex-1 pr-3">
        <View className="h-9 w-2 rounded-full bg-[#C8013C] mr-3" />
        <View className="flex-1">
          <Text className="text-[22px] font-extrabold tracking-tight text-zinc-900 dark:text-white">
            {title}
          </Text>
          {subtitle ? (
            <Text
              className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
              numberOfLines={1}
            >
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>
      {rightAction ? (
        <View className="flex-row items-center gap-2.5">{rightAction}</View>
      ) : null}
    </View>
  );
};
