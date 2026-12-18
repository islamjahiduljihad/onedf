import React from 'react';
import {
  NavigationContainer,
  DarkTheme,
  DefaultTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useColorScheme } from 'nativewind';
import { RootStackParamList } from './types';
import { TabNavigator } from './TabNavigator';
import PdfViewerScreen from '../screens/PdfViewerScreen';
import PdfEditorScreen from '../screens/PdfEditorScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const theme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: '#0B0B0F',
          card: '#13131A',
          primary: '#E11D48',
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: '#F8F8FA',
          card: '#FFFFFF',
          primary: '#E11D48',
        },
      };

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="MainTabs" component={TabNavigator} />
        <Stack.Screen name="PdfViewer" component={PdfViewerScreen} />
        <Stack.Screen name="PdfEditor" component={PdfEditorScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
