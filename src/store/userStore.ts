import { create } from 'zustand';
import type { UserProfile, WorthSnapshot } from '../types';

interface UserState {
  profile: UserProfile | null;
  snapshots: WorthSnapshot[];
  isLoading: boolean;
  setProfile: (profile: UserProfile | null) => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  setSnapshots: (snapshots: WorthSnapshot[]) => void;
  setLoading: (v: boolean) => void;
}

export const useUserStore = create<UserState>((set) => ({
  profile: null,
  snapshots: [],
  isLoading: false,
  setProfile: (profile) => set({ profile }),
  updateProfile: (data) =>
    set((s) => ({ profile: s.profile ? { ...s.profile, ...data } : null })),
  setSnapshots: (snapshots) => set({ snapshots }),
  setLoading: (isLoading) => set({ isLoading }),
}));
