import { installWebScroll } from '@/theme/webScroll';
import { useFonts } from 'expo-font';
import React, { useEffect } from 'react';
import { View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { IntroGate } from '@/components/brand/Intro';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ConnectivityBanner, ToastOverlay } from '@/components/ui';
import { SideNav, useSideNav } from '@/components/navigation/SideNav';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { useConnectivityMonitor } from '@/hooks/useConnectivity';
import { useTranslation } from '@/i18n';
import { useAuthStore } from '@/store/authStore';
import { usePreferencesReady } from '@/store/uiStore';
import { ThemeProvider, useTheme } from '@/theme/ThemeProvider';

// A tela nativa fica até a abertura desenhar o primeiro quadro.
SplashScreen.preventAutoHideAsync().catch(() => undefined);
SplashScreen.setOptions({ duration: 180, fade: true });

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
    },
  },
});

function RootNavigator() {
  const { colors, isDark } = useTheme();
  const [fontsLoaded, fontError] = useFonts([{
    fontFamily: 'Nunito',
    fontDefinitions: [
      { path: require('@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf'), weight: 400 },
      { path: require('@expo-google-fonts/nunito/500Medium/Nunito_500Medium.ttf'), weight: 500 },
      { path: require('@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf'), weight: 600 },
      { path: require('@expo-google-fonts/nunito/700Bold/Nunito_700Bold.ttf'), weight: 700 },
      { path: require('@expo-google-fonts/nunito/800ExtraBold/Nunito_800ExtraBold.ttf'), weight: 800 },
    ],
  }, {
    // Só o nome da marca usa esta letra.
    fontFamily: 'Outfit',
    fontDefinitions: [{ path: require('@expo-google-fonts/outfit/500Medium/Outfit_500Medium.ttf'), weight: 500 }],
  }]);
  const router = useRouter();
  const segments: string[] = useSegments();
  const profile = useAuthStore((s) => s.profile);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const prefsReady = usePreferencesReady();
  const mfaVerified = useAuthStore((s) => s.mfaVerified);
  const hydrate = useAuthStore((s) => s.hydrate);

  const { t } = useTranslation();
  const sideNav = useSideNav();
  useConnectivityMonitor();

  useEffect(() => {
    if (typeof document === 'undefined') return;
    // O título da aba nunca inclui nomes de pacientes ou dados da sessão.
    const tab = segments[0] === '(tabs)' ? segments[1] ?? 'home' : undefined;
    const title = tab && Object.hasOwn(t.tabs, tab) ? t.tabs[tab as keyof typeof t.tabs] : t.tagline;
    document.title = t.appName + ' • ' + title;
  }, [segments, t]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isHydrated) return;
    const inAuthGroup = segments[0] === '(auth)';

    if (!profile && (!inAuthGroup || segments[1] === 'mfa')) {
      router.replace('/(auth)/login');
    } else if (profile && !mfaVerified && segments[1] !== 'mfa') {
      router.replace('/(auth)/mfa');
    } else if (profile && mfaVerified && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isHydrated, profile, mfaVerified, segments, router]);

  return (
    <IntroGate ready={isHydrated && prefsReady && (fontsLoaded || Boolean(fontError))} short={Boolean(profile) && mfaVerified}>
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark || ['(tabs)', 'agenda', 'points'].includes(segments[0]) || segments[1] === 'login' ? 'light' : 'dark'} />
      <ConnectivityBanner>
      <View style={{ flex: 1, flexDirection: 'row' }}>
      {sideNav && <SideNav />}
      <View key="content" style={{ flex: 1, minWidth: 0 }}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="patients/new" />
        <Stack.Screen name="patients/[id]" />
        <Stack.Screen name="points/[id]" />
        <Stack.Screen name="protocols/new" />
        <Stack.Screen name="protocols/[id]" />
        <Stack.Screen name="protocols/[id]/edit" />
        <Stack.Screen name="anamnesis/[patientId]" />
        <Stack.Screen name="sessions/index" />
        <Stack.Screen name="sessions/new" />
        <Stack.Screen name="sessions/[id]" />
        <Stack.Screen name="agenda/index" />
        <Stack.Screen name="reports/index" />
        <Stack.Screen name="references/index" />
        <Stack.Screen name="assistant/index" />
        <Stack.Screen name="settings/index" />
        <Stack.Screen name="quick-modal" />
      </Stack>
      </View>
      </View>
      </ConnectivityBanner>
      <ToastOverlay />
    </View>
    </IntroGate>
  );
}

installWebScroll();

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <ErrorBoundary>
              <RootNavigator />
            </ErrorBoundary>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
