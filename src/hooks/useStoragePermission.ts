import { useState, useCallback, useEffect, useRef } from 'react';
import {
  PermissionsAndroid,
  Platform,
  NativeModules,
  Linking,
} from 'react-native';

const { AllFilesPermission } = NativeModules;

export const useStoragePermission = () => {
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isChecking, setIsChecking] = useState<boolean>(true);
  const promptedOnLaunch = useRef<boolean>(false);

  const checkPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      setHasPermission(true);
      setIsChecking(false);
      return true;
    }

    try {
      const apiLevel = Number(Platform.Version);

      if (apiLevel >= 30) {
        if (AllFilesPermission?.hasAllFilesAccess) {
          const granted: boolean = await AllFilesPermission.hasAllFilesAccess();
          setHasPermission(granted);
          return granted;
        }
        setHasPermission(false);
        return false;
      } else {
        const readGranted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        );
        const writeGranted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        );
        const granted = readGranted && writeGranted;
        setHasPermission(granted);
        return granted;
      }
    } catch {
      setHasPermission(false);
      return false;
    } finally {
      setIsChecking(false);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;

    const apiLevel = Number(Platform.Version);

    if (apiLevel >= 30) {
      if (AllFilesPermission?.openAllFilesAccessSettings) {
        AllFilesPermission.openAllFilesAccessSettings();
      } else {
        Linking.openSettings();
      }
      return false;
    }

    try {
      const result = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      ]);

      const granted =
        result[PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        result[PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE] ===
          PermissionsAndroid.RESULTS.GRANTED;

      setHasPermission(granted);
      return granted;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const granted = await checkPermission();
      if (!granted && !promptedOnLaunch.current) {
        promptedOnLaunch.current = true;
        requestPermission();
      }
    };
    init();
  }, [checkPermission, requestPermission]);

  return {
    hasPermission,
    isChecking,
    checkPermission,
    requestPermission,
  };
};
