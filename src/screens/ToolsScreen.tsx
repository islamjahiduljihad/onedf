import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  Lock,
  FolderSearch,
  RefreshCw,
  RotateCw,
  Sun,
  Moon,
  Smartphone,
  Mail,
  Edit3,
  Droplet,
  Code2,
  GitGraph,
} from 'lucide-react-native';

import { RootStackParamList } from '../navigation/types';
import { AppThemeMode, PdfFile } from '../types/pdf.types';
import { usePdfScanner } from '../hooks/usePdfScanner';
import { usePdfActions } from '../hooks/usePdfActions';
import { useSettingsStore } from '../store/useSettingsStore';
import { addImageWatermarkToPdf } from '../services/pdfEditorService';
import { usePdfStore } from '../store/usePdfStore';

import { ScreenWrapper } from '../components/layout/ScreenWrapper';
import { Header } from '../components/layout/Header';
import { LockPdfModal } from '../components/pdf/LockPdfModal';
import { WatermarkModal } from '../components/pdf/WatermarkModal';
import { LoadingOverlay } from '../components/common/LoadingOverlay';
import { ConfirmModal } from '../components/common/ConfirmModal';

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function ToolsScreen() {
  const navigation = useNavigation<NavProp>();

  const { isScanning, runDeviceScan, importPdfManually } = usePdfScanner();
  const { isProcessing, handleLockPdf, handleRotatePdf, handleWatermarkPdf } =
    usePdfActions();
  const addOrUpdateFile = usePdfStore(s => s.addOrUpdateFile);

  const themeMode = useSettingsStore(s => s.themeMode);
  const setThemeMode = useSettingsStore(s => s.setThemeMode);

  const [lockTargetFile, setLockTargetFile] = useState<PdfFile | null>(null);
  const [watermarkTarget, setWatermarkTarget] = useState<PdfFile | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusModal, setStatusModal] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const pickAndRun = async (
    action: 'lock' | 'edit' | 'open' | 'rotate' | 'watermark',
  ) => {
    const picked = await importPdfManually();
    if (!picked) return;

    if (action === 'lock') setLockTargetFile(picked);
    if (action === 'edit') navigation.navigate('PdfEditor', { file: picked });
    if (action === 'open') navigation.navigate('PdfViewer', { file: picked });
    if (action === 'watermark') setWatermarkTarget(picked);
    if (action === 'rotate') {
      const res = await handleRotatePdf(picked);
      if (res) navigation.navigate('PdfViewer', { file: res });
    }
  };

  const TOOLS = [
    {
      label: 'Lock',
      icon: Lock,
      color: '#10B981',
      bg: 'bg-emerald-500/15',
      onPress: () => pickAndRun('lock'),
    },
    {
      label: 'Add Text',
      icon: Edit3,
      color: '#E11D48',
      bg: 'bg-rose-500/15',
      onPress: () => pickAndRun('edit'),
    },
    {
      label: 'Rotate',
      icon: RotateCw,
      color: '#8B5CF6',
      bg: 'bg-violet-500/15',
      onPress: () => pickAndRun('rotate'),
    },
    {
      label: 'Watermark',
      icon: Droplet,
      color: '#F59E0B',
      bg: 'bg-amber-500/15',
      onPress: () => pickAndRun('watermark'),
    },
    {
      label: 'Browse',
      icon: FolderSearch,
      color: '#3B82F6',
      bg: 'bg-blue-500/15',
      onPress: () => pickAndRun('open'),
    },
    {
      label: 'Deep Scan',
      icon: RefreshCw,
      color: '#EC4899',
      bg: 'bg-pink-500/15',
      onPress: runDeviceScan,
    },
  ];

  const THEMES: { mode: AppThemeMode; icon: any; label: string }[] = [
    { mode: 'system', icon: Smartphone, label: 'System' },
    { mode: 'light', icon: Sun, label: 'Light' },
    { mode: 'dark', icon: Moon, label: 'Dark' },
  ];

  return (
    <ScreenWrapper>
      <Header title="Tools" subtitle="Utilities & Settings" />

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
      >
        {/* 3-Column Icon-Driven Grid */}
        <View className="flex-row flex-wrap justify-between gap-y-3.5 mt-2">
          {TOOLS.map(tool => {
            const Icon = tool.icon;
            return (
              <TouchableOpacity
                key={tool.label}
                activeOpacity={0.82}
                onPress={tool.onPress}
                className="w-[31%] aspect-square items-center justify-center rounded-[28px] bg-white dark:bg-[#15151E] border border-zinc-200/80 dark:border-white/[0.08] p-3"
              >
                <View
                  className={`h-12 w-12 items-center justify-center rounded-2xl ${tool.bg} mb-2`}
                >
                  <Icon color={tool.color} size={22} />
                </View>
                <Text className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  {tool.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Appearance Switcher */}
        <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-7 mb-2.5 ml-1">
          Appearance
        </Text>
        <View className="flex-row rounded-3xl bg-zinc-200/70 dark:bg-[#15151E] p-1.5 border border-zinc-200 dark:border-white/10">
          {THEMES.map(({ mode, icon: Icon, label }) => {
            const active = themeMode === mode;
            return (
              <TouchableOpacity
                key={mode}
                onPress={() => setThemeMode(mode)}
                className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl py-2.5 ${
                  active ? 'bg-white dark:bg-[#C8013C]' : ''
                }`}
              >
                <Icon size={15} color={active ? '#E11D48' : '#71717A'} />
                <Text
                  className={`text-xs font-semibold ${
                    active
                      ? 'text-zinc-900 dark:text-white'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Developer Section */}
        <Text className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 mt-7 mb-2.5 ml-1">
          Developer
        </Text>
        <View className="rounded-[28px] bg-white dark:bg-[#15151E] border border-zinc-200/80 dark:border-white/[0.08] p-4 flex-row items-center justify-between">
          <View className="flex-row items-center flex-1 pr-2">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-[#C8013C]/15">
              <Code2 color="#E11D48" size={22} />
            </View>
            <View className="ml-3.5 flex-1">
              <Text
                className="text-sm font-bold text-zinc-900 dark:text-white"
                numberOfLines={1}
              >
                Jahidul Islam Jihad
              </Text>
              <Text className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                OneDF v1.0.0 • Open Source
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={() => Linking.openURL('https://github.com/jahidul2004')}
              className="h-10 w-10 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-white/[0.07]"
            >
              <GitGraph color="#71717A" size={18} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                Linking.openURL('mailto:islamjahiduljihad@gmail.com')
              }
              className="h-10 w-10 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-white/[0.07]"
            >
              <Mail color="#71717A" size={18} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <LockPdfModal
        visible={Boolean(lockTargetFile)}
        fileName={lockTargetFile?.name || ''}
        loading={isProcessing}
        onClose={() => setLockTargetFile(null)}
        onConfirm={async password => {
          if (!lockTargetFile) return;
          const locked = await handleLockPdf(lockTargetFile, password);
          setLockTargetFile(null);
          if (locked)
            navigation.navigate('PdfViewer', {
              file: locked,
              initialPassword: password,
            });
        }}
      />

      <WatermarkModal
        visible={Boolean(watermarkTarget)}
        loading={busy}
        onClose={() => setWatermarkTarget(null)}
        onApplyText={async text => {
          if (!watermarkTarget) return;
          const target = watermarkTarget;
          setWatermarkTarget(null);
          const res = await handleWatermarkPdf(target, text);
          if (res) navigation.navigate('PdfViewer', { file: res });
        }}
        onApplyImage={async (uri, mimeType) => {
          if (!watermarkTarget) return;
          const target = watermarkTarget;
          setWatermarkTarget(null);
          setBusy(true);
          try {
            const res = await addImageWatermarkToPdf(target, uri, mimeType);
            addOrUpdateFile(res);
            navigation.navigate('PdfViewer', { file: res });
          } catch (e: any) {
            setStatusModal({
              title: 'Watermark Failed',
              message: e?.message || 'Could not apply image.',
            });
          } finally {
            setBusy(false);
          }
        }}
      />

      <ConfirmModal
        visible={Boolean(statusModal)}
        type="info"
        title={statusModal?.title || ''}
        message={statusModal?.message || ''}
        confirmLabel="OK"
        onConfirm={() => setStatusModal(null)}
      />

      <LoadingOverlay
        visible={isScanning || isProcessing || busy}
        message="Processing..."
      />
    </ScreenWrapper>
  );
}
