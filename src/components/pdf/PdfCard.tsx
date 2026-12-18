import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import PdfThumbnail from 'react-native-pdf-thumbnail';
import {
  FileText,
  Lock,
  Share2,
  Star,
  Edit3,
  Trash2,
} from 'lucide-react-native';
import { PdfFile } from '../../types/pdf.types';
import {
  formatDate,
  formatFileSize,
  stripPdfExtension,
} from '../../utils/formatters';

interface PdfCardProps {
  file: PdfFile;
  isFavorite?: boolean;
  onPress: (file: PdfFile) => void;
  onShare: (file: PdfFile) => void;
  onLock: (file: PdfFile) => void;
  onEdit: (file: PdfFile) => void;
  onDelete: (file: PdfFile) => void;
  onToggleFavorite?: (fileId: string) => void;
}

export const PdfCard: React.FC<PdfCardProps> = React.memo(
  ({
    file,
    isFavorite = false,
    onPress,
    onShare,
    onLock,
    onEdit,
    onDelete,
    onToggleFavorite,
  }) => {
    const [thumbUri, setThumbUri] = useState<string | null>(null);

    useEffect(() => {
      let active = true;
      if (file.isLocked) {
        setThumbUri(null);
        return;
      }
      const uri = file.path.startsWith('file://')
        ? file.path
        : `file://${file.path}`;
      PdfThumbnail.generate(uri, 0)
        .then(res => {
          if (active && res?.uri) setThumbUri(res.uri);
        })
        .catch(() => {
          if (active) setThumbUri(null);
        });
      return () => {
        active = false;
      };
    }, [file.path, file.isLocked]);

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => onPress(file)}
        className="mx-5 mb-3.5 rounded-[28px] bg-white dark:bg-[#15151E] border border-zinc-200/70 dark:border-white/[0.07] p-3.5"
      >
        <View className="flex-row items-center">
          {/* Crisp First-Page Preview */}
          <View className="h-[74px] w-[54px] overflow-hidden rounded-2xl bg-rose-50 dark:bg-[#C8013C]/15 border border-rose-200/60 dark:border-[#C8013C]/30 items-center justify-center">
            {thumbUri ? (
              <Image
                source={{ uri: thumbUri }}
                className="h-full w-full"
                resizeMode="cover"
              />
            ) : file.isLocked ? (
              <Lock color="#E11D48" size={20} />
            ) : (
              <FileText color="#E11D48" size={22} />
            )}
          </View>

          {/* Info Column */}
          <View className="flex-1 ml-3.5 pr-1">
            <View className="flex-row items-center justify-between">
              <Text
                className="text-[15px] font-bold text-zinc-900 dark:text-white flex-1 pr-2"
                numberOfLines={1}
              >
                {stripPdfExtension(file.name)}
              </Text>
              {onToggleFavorite ? (
                <TouchableOpacity
                  onPress={() => onToggleFavorite(file.id)}
                  hitSlop={10}
                >
                  <Star
                    size={17}
                    color={isFavorite ? '#F59E0B' : '#A1A1AA'}
                    fill={isFavorite ? '#F59E0B' : 'transparent'}
                  />
                </TouchableOpacity>
              ) : null}
            </View>

            <View className="flex-row items-center gap-2 mt-1.5">
              <View className="rounded-full bg-zinc-100 dark:bg-white/[0.07] px-2.5 py-0.5">
                <Text className="text-[10px] font-semibold text-zinc-600 dark:text-zinc-300">
                  {file.folderName}
                </Text>
              </View>
              <Text className="text-[11px] text-zinc-400">
                {formatFileSize(file.size)} • {formatDate(file.lastModified)}
              </Text>
            </View>

            {/* Sleek Inline Icon Bar */}
            <View className="flex-row items-center justify-between mt-2.5">
              <View className="flex-row items-center gap-2">
                <TouchableOpacity
                  onPress={() => onEdit(file)}
                  className="h-8 w-8 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/[0.07]"
                >
                  <Edit3 size={13} color="#71717A" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onLock(file)}
                  className="h-8 w-8 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/[0.07]"
                >
                  <Lock size={13} color="#71717A" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onShare(file)}
                  className="h-8 w-8 items-center justify-center rounded-full bg-zinc-100 dark:bg-white/[0.07]"
                >
                  <Share2 size={13} color="#71717A" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => onDelete(file)}
                className="h-8 w-8 items-center justify-center rounded-full bg-rose-50 dark:bg-rose-500/15"
              >
                <Trash2 size={13} color="#E11D48" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  },
);
