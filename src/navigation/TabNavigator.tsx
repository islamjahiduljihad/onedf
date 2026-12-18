import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useColorScheme } from 'nativewind';
import { FolderOpen, Clock, Wrench } from 'lucide-react-native';
import { RootTabParamList } from './types';
import HomeScreen from '../screens/HomeScreen';
import RecentsScreen from '../screens/RecentsScreen';
import ToolsScreen from '../screens/ToolsScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

export const TabNavigator: React.FC = () => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#E11D48',
        tabBarInactiveTintColor: '#71717A',
        tabBarStyle: {
          backgroundColor: isDark ? '#13131A' : '#FFFFFF',
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.08)' : '#E4E4E7',
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'All PDFs',
          tabBarIcon: ({ color, size }) => (
            <FolderOpen color={color} size={size - 2} />
          ),
        }}
      />
      <Tab.Screen
        name="RecentsTab"
        component={RecentsScreen}
        options={{
          title: 'Library',
          tabBarIcon: ({ color, size }) => (
            <Clock color={color} size={size - 2} />
          ),
        }}
      />
      <Tab.Screen
        name="ToolsTab"
        component={ToolsScreen}
        options={{
          title: 'Tools',
          tabBarIcon: ({ color, size }) => (
            <Wrench color={color} size={size - 2} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
