import { useAssistantStore } from '@/store/assistantStore';
import { create } from 'zustand';
import { DEMO_PROFILES } from '@/data/demoClinicalSeed';
import { getSecureItem, removeSecureItem, setSecureItem } from '@/services/security/encryptedStorage';
import { isSupabaseConfigured, supabase } from '@/services/supabase/client';
import { Profile, UserRole } from '@/types/domain';

/**
 * Versão de teste (APK para quem vai experimentar): abre direto, sem login.
 * Só vale sem servidor configurado, para nunca abrir dados reais sem senha.
 */
export const isTesterBuild = process.env.EXPO_PUBLIC_TESTER_BUILD === 'true' && !isSupabaseConfigured;

const TESTER_PROFILE: Profile = {
  ...DEMO_PROFILES.professional,
  full_name: 'Profissional',
  email: '',
  phone: '',
  professional_registry: 'Versão de teste',
  mfa_enabled: false,
};

const SESSION_KEY = 'auri_active_profile_v1';

interface AuthState {
  profile: Profile | null;
  isHydrated: boolean;
  isLoading: boolean;
  isDemoMode: boolean;
  mfaVerified: boolean;
  pendingEmailVerification: string | null;

  hydrate: () => Promise<void>;
  signInDemo: (role: UserRole) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerWithEmail: (
    fullName: string,
    email: string,
    password: string,
    role: UserRole,
    registry?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  verifyMfaCode: (code: string) => boolean;
  toggleMfaEnabled: (enabled: boolean) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  profile: null,
  isHydrated: false,
  isLoading: false,
  isDemoMode: true,
  mfaVerified: true,
  pendingEmailVerification: null,

  hydrate: async () => {
    if (isTesterBuild) {
      set({ profile: TESTER_PROFILE, isDemoMode: true, isHydrated: true, mfaVerified: true });
      return;
    }
    try {
      if (isSupabaseConfigured && supabase) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.session.user.id)
            .single();
          if (prof) {
            set({
              profile: {
                ...prof,
                email_verified: Boolean(data.session.user.email_confirmed_at),
                clinic_id: DEMO_PROFILES.professional.clinic_id,
              } as Profile,
              isDemoMode: false,
              isHydrated: true,
              mfaVerified: !prof.mfa_enabled,
            });
            return;
          }
        }
      }

      const raw = await getSecureItem(SESSION_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Profile;
        const demo = Object.values(DEMO_PROFILES).find(p => p.id === saved.id);
        if (demo && saved.email?.endsWith('@auri.demo')) saved.email = demo.email;
        set({
          profile: saved,
          isDemoMode: true,
          isHydrated: true,
          mfaVerified: true,
        });
        return;
      }
    } catch {
      // Sem sessão prévia
    }
    set({ isHydrated: true });
  },

  signInDemo: async (role) => {
    const profile = DEMO_PROFILES[role];
    await setSecureItem(SESSION_KEY, JSON.stringify(profile));
    set({ profile, isDemoMode: true, mfaVerified: true, pendingEmailVerification: null });
  },

  signInWithEmail: async (email, password) => {
    set({ isLoading: true });
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          set({ isLoading: false });
          return { ok: false, error: error.message };
        }
        const { data: prof } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        const profile: Profile = prof
          ? ({
              ...prof,
              email_verified: Boolean(data.user.email_confirmed_at),
              clinic_id: DEMO_PROFILES.professional.clinic_id,
            } as Profile)
          : {
              ...DEMO_PROFILES.professional,
              id: data.user.id,
              email: data.user.email ?? email,
              full_name: email.split('@')[0],
              email_verified: Boolean(data.user.email_confirmed_at),
            };
        set({
          profile,
          isDemoMode: false,
          isLoading: false,
          mfaVerified: !profile.mfa_enabled,
        });
        return { ok: true };
      }

      // Modo demonstrativo local persistente
      const matched = Object.values(DEMO_PROFILES).find(
        (p) => p.email.toLowerCase() === email.trim().toLowerCase().replace(/@(auri|pinnalume)\.demo$/, '@auriponto.demo')
      );
      const profile: Profile = matched ?? {
        ...DEMO_PROFILES.professional,
        id: `local-${Date.now()}`,
        full_name: email.split('@')[0].replace(/[._-]/g, ' '),
        email: email.trim().toLowerCase(),
        mfa_enabled: false,
      };
      await setSecureItem(SESSION_KEY, JSON.stringify(profile));
      set({ profile, isDemoMode: true, isLoading: false, mfaVerified: true });
      return { ok: true };
    } catch (err) {
      set({ isLoading: false });
      return { ok: false, error: err instanceof Error ? err.message : 'Erro ao autenticar.' };
    }
  },

  registerWithEmail: async (fullName, email, password, role, registry) => {
    set({ isLoading: true });
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, role, professional_registry: registry ?? '' },
          },
        });
        if (error) {
          set({ isLoading: false });
          return { ok: false, error: error.message };
        }
        set({
          isLoading: false,
          pendingEmailVerification: data.user?.email ?? email,
        });
        return { ok: true };
      }

      const profile: Profile = {
        ...DEMO_PROFILES[role],
        id: `local-${Date.now()}`,
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        professional_registry: registry?.trim() || DEMO_PROFILES[role].professional_registry,
        email_verified: false,
        mfa_enabled: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      await setSecureItem(SESSION_KEY, JSON.stringify(profile));
      set({
        profile,
        isDemoMode: true,
        isLoading: false,
        mfaVerified: true,
        pendingEmailVerification: profile.email,
      });
      return { ok: true };
    } catch (err) {
      set({ isLoading: false });
      return { ok: false, error: err instanceof Error ? err.message : 'Erro ao cadastrar.' };
    }
  },

  verifyMfaCode: (code) => {
    const clean = code.replace(/\D/g, '');
    if (clean.length === 6) {
      set({ mfaVerified: true });
      return true;
    }
    return false;
  },

  toggleMfaEnabled: async (enabled) => {
    const current = get().profile;
    if (!current) return;
    const next = { ...current, mfa_enabled: enabled, updated_at: new Date().toISOString() };
    await setSecureItem(SESSION_KEY, JSON.stringify(next));
    set({ profile: next });
  },

  signOut: async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => undefined);
    }
    await removeSecureItem(SESSION_KEY);
    useAssistantStore.getState().reset(null);
    set({ profile: null, mfaVerified: true, pendingEmailVerification: null });
  },
}));
