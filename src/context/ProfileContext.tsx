import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Profile = { name: string; photoUri: string | null };

const PROFILE_KEY = '@profile';

type Ctx = {
  profile: Profile;
  setProfile: (p: Profile) => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  refresh: () => Promise<void>;
  ready: boolean;
};

const ProfileContext = createContext<Ctx | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, _setProfile] = useState<Profile>({ name: '', photoUri: null });
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as Profile;
        _setProfile({ name: p?.name || '', photoUri: p?.photoUri || null });
      }
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setProfile = useCallback(async (p: Profile) => {
    _setProfile(p);
    try { await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p)); } catch {}
  }, []);

  const updateProfile = useCallback(async (patch: Partial<Profile>) => {
    await setProfile({ ...profile, ...patch });
  }, [profile, setProfile]);

  return (
    <ProfileContext.Provider value={{ profile, setProfile, updateProfile, refresh, ready }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used within ProfileProvider');
  return ctx;
}
