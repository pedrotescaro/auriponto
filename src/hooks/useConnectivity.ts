import { useEffect } from 'react';
import * as Network from 'expo-network';
import { useSyncStore } from '@/store/syncStore';
import { useUiStore } from '@/store/uiStore';

export function useConnectivityMonitor() {
  const simulatedOffline = useUiStore((s) => s.simulatedOffline);
  const setOnline = useSyncStore((s) => s.setOnline);

  useEffect(() => {
    let active = true;
    const check = async () => {
      if (simulatedOffline) {
        if (active) setOnline(false);
        return;
      }
      try {
        const state = await Network.getNetworkStateAsync();
        const connected = state.isConnected !== false && state.isInternetReachable !== false;
        if (active) setOnline(connected);
      } catch {
        if (active) setOnline(true);
      }
    };
    check();
    const interval = setInterval(check, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [simulatedOffline, setOnline]);
}
