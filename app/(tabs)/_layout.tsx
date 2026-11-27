import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs, useLocalSearchParams } from 'expo-router';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Platform, Pressable, StyleSheet } from 'react-native'
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';

import React from 'react';
import colors from '../../assets/colors/colors'

// On web, React Navigation renders each tab as <a role="link"> inside a
// role="tablist" container. ARIA only allows role="tab" children there, so
// screen readers can't announce the tabs correctly (axe: aria-required-children).
// This web-only button gives each tab a proper tab role. iOS and Android keep
// React Navigation's default button.
function WebTabBarButton({
  children,
  style,
  onPress,
  onLongPress,
  accessibilityLabel,
  accessibilityState,
  testID,
}: BottomTabBarButtonProps) {
  return (
    <Pressable
      role="tab"
      aria-selected={accessibilityState?.selected ?? false}
      aria-label={accessibilityLabel}
      onPress={onPress}
      onLongPress={onLongPress}
      testID={testID}
      style={style}
    >
      {children}
    </Pressable>
  );
}

export default function TabLayout() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: 'white',
        tabBarInactiveTintColor: 'black',
        tabBarStyle: styles.tabBar,
        ...(Platform.OS === 'web'
          ? { tabBarButton: (props: BottomTabBarButtonProps) => <WebTabBarButton {...props} /> }
          : {}),
      }}
    >
      <Tabs.Screen
        name="events"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Events',
          headerShown: false,
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={28} name="calendar" color={color} />,
        }}
        initialParams={{userId}}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Community',
          headerShown: false,
          tabBarIcon: ({ color }) => <Ionicons size={28} name="location-outline" color={color} />,
        }}
        initialParams={{userId}}
      />
      <Tabs.Screen
        name="create-event"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="Home"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Home',
          headerShown: false,
          tabBarIcon: ({ color }) => <FontAwesome size={28} name="home" color={color} />,
        }}
        initialParams={{userId}}
      />
      <Tabs.Screen
        name="alert"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Alerts',
          headerShown: false,
          tabBarIcon: ({ color }) => <MaterialCommunityIcons size={28} name="alert-outline" color={color} />,
        }}
        initialParams={{userId}}
      />
      <Tabs.Screen
        name="time_entry"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Time entry',
          headerShown: false,
          tabBarIcon: ({ color }) => <MaterialIcons size={28} name="more-time" color={color} />,
        }}
        initialParams={{userId}}
      />
      <Tabs.Screen
        name="relationships"
        options={{
          title: '',
          tabBarAccessibilityLabel: 'Relationships',
          headerShown: false,
          tabBarIcon: ({ color }) => <MaterialIcons size={28} name="people" color={color} />,
        }}
        initialParams={{userId}}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.light_blue,
    height: '10%',
  },
});
