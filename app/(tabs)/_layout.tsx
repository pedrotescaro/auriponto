import React from 'react';
import { Tabs } from 'expo-router';
import { AuriFloatingTabBar } from '@/components/navigation/AuriFloatingTabBar';
import { useTranslation } from '@/i18n';

export default function TabsLayout() {
  const { t } = useTranslation();

  return (
    <Tabs
      tabBar={(props) => <AuriFloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.tabs.home,
          tabBarAccessibilityLabel: t.tabs.home,
        }}
      />
      <Tabs.Screen
        name="atlas"
        options={{
          title: t.tabs.atlas,
          tabBarAccessibilityLabel: t.tabs.atlas,
        }}
      />
      <Tabs.Screen
        name="patients"
        options={{
          title: t.tabs.patients,
          tabBarAccessibilityLabel: t.tabs.patients,
        }}
      />
      <Tabs.Screen
        name="protocols"
        options={{
          title: t.tabs.protocols,
          tabBarAccessibilityLabel: t.tabs.protocols,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t.tabs.profile,
          tabBarAccessibilityLabel: t.tabs.profile,
        }}
      />
    </Tabs>
  );
}
