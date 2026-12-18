import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Search, X } from 'lucide-react-native';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search PDFs or folders...',
}) => {
  return (
    <View className="mx-5 mb-3 flex-row items-center rounded-2xl bg-white dark:bg-[#16161F] border border-zinc-200 dark:border-white/10 px-4 py-1">
      <Search color="#71717A" size={18} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#71717A"
        className="flex-1 ml-3 py-2.5 text-sm text-zinc-900 dark:text-white"
        returnKeyType="search"
      />
      {value.length > 0 ? (
        <TouchableOpacity onPress={() => onChangeText('')} hitSlop={8}>
          <X color="#71717A" size={18} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
};
