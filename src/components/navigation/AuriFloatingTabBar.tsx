import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { BookMarked, Ear, Home, User, Users } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { useResponsive } from '@/hooks/useResponsive';
import { useTheme } from '@/theme/ThemeProvider';
import { motion } from '@/theme/motion';

const TAB_ICONS: Record<string, typeof Home> = {
  index: Home,
  atlas: Ear,
  patients: Users,
  protocols: BookMarked,
  profile: User,
};

const DOCK_HEIGHT = 64;
const PADDING = 6;
const PILL = 52;
const dockOffset = (inset: number) => Math.max(inset, Platform.OS === 'ios' ? 18 : 14);

/** Espaço que o fim da lista deixa para a barra: altura dela mais a área segura. */
export function useDockSpace() {
  const { bottom } = useSafeAreaInsets();
  const { isDesktop } = useResponsive();
  return isDesktop ? bottom + 24 : dockOffset(bottom) + DOCK_HEIGHT + 20;
}

/** Barra flutuante até 1023 de largura. A partir de 1024 quem navega é o `SideNav`, em todas as telas. */
export const AuriFloatingTabBar: React.FC<BottomTabBarProps> = (props) => {
  const { isDesktop } = useResponsive();
  return isDesktop ? null : <Dock {...props} />;
};

function useTabs({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const reduced = useReducedMotion();
  // Começa já na aba atual. Só a troca é animada.
  const position = useSharedValue(state.index);
  useEffect(() => {
    position.set(reduced ? state.index : withTiming(state.index, motion.slide));
  }, [state.index, position, reduced]);
  const items = state.routes.map((route, index) => {
    const focused = state.index === index;
    const { options } = descriptors[route.key] ?? { options: {} };
    return {
      key: route.key, index, position, focused,
      label: options.tabBarAccessibilityLabel ?? options.title ?? route.name,
      Icon: TAB_ICONS[route.name] ?? Home,
      onLongPress: () => { emitter.emit({ type: 'tabLongPress', target: route.key }); },
      onPress: () => {
        const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
        if (focused || event.defaultPrevented) return;
        if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => undefined);
        navigateToTab(route.key);
      },
    };
  });
  return { position, items };
}

function Dock(props: BottomTabBarProps) {
  const { colors, shadows } = useTheme();
  const safeInsets = useSafeAreaInsets();
  const bottom = dockOffset((props.insets ?? safeInsets).bottom);
  const { position, items } = useTabs(props);
  const [width, setWidth] = useState(0);
  const item = Math.max(0, width - PADDING * 2) / Math.max(1, items.length);
  const pill = useAnimatedStyle(() => ({
    opacity: item > 0 ? 1 : 0,
    transform: [{ translateX: PADDING + position.get() * item + (item - PILL) / 2 }],
  }), [item]);

  return (
    <View pointerEvents="box-none" style={[styles.outer, { paddingBottom: bottom }]}>
      <View pointerEvents="none" style={styles.fade}>
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs><LinearGradient id="dock-fade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.background} stopOpacity={0} />
            <Stop offset="0.4" stopColor={colors.background} stopOpacity={0.96} />
            <Stop offset="1" stopColor={colors.background} stopOpacity={1} />
          </LinearGradient></Defs>
          <Rect width="100%" height="100%" fill="url(#dock-fade)" />
        </Svg>
      </View>
      <View onLayout={e => setWidth(e.nativeEvent.layout.width)} accessibilityRole="tablist"
        style={[styles.dock, { backgroundColor: colors.tabBarBg }, shadows.lg]}>
        <Animated.View pointerEvents="none" style={[styles.pill, { backgroundColor: colors.tabBarPill }, pill]}>
          <View style={[styles.line, { backgroundColor: colors.lime }]} />
        </Animated.View>
        {items.map(({ key, ...tab }) => <TabItem key={key} {...tab} />)}
      </View>
    </View>
  );
}

function TabItem({ index, position, focused, label, Icon, onPress, onLongPress, }: {
  index: number; position: SharedValue<number>; focused: boolean; label: string; Icon: typeof Home;
  onPress: () => void; onLongPress: () => void;
}) {
  const { colors } = useTheme();
  const press = useSharedValue(1);
  // Cada ícone clareia conforme a cápsula se aproxima, sem um segundo relógio.
  const icon = useAnimatedStyle(() => {
    const near = Math.max(0, 1 - Math.abs(position.get() - index));
    return { opacity: 0.62 + near * 0.38, transform: [{ translateY: near * -2 }, { scale: press.get() }] };
  });
  return (
    <Pressable accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected: focused }}
      onPress={onPress} onLongPress={onLongPress}
      onPressIn={() => press.set(withTiming(0.92, motion.press))}
      onPressOut={() => press.set(withTiming(1, motion.release))} style={styles.item}>
      <Animated.View style={[{ alignItems: 'center', gap: 4 }, icon]}>
        <Icon size={23} color={colors.onHeader} strokeWidth={2.1} />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  outer: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 20, zIndex: 50 },
  fade: { position: 'absolute', left: 0, right: 0, top: -34, bottom: 0 },
  dock: { width: '100%', maxWidth: 400, height: DOCK_HEIGHT, borderRadius: 24, flexDirection: 'row', alignItems: 'center', paddingHorizontal: PADDING },
  pill: {
    position: 'absolute', left: 0, top: 6, width: PILL, height: DOCK_HEIGHT - 12, borderRadius: 19,
    alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6,
  },
  line: { width: 16, height: 3, borderRadius: 2 },
  item: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'center' },
});
