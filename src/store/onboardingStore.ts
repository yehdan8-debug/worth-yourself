import { create } from 'zustand';
import type { UserProfile } from '../types';

type OnboardingData = Partial<UserProfile>;

interface OnboardingState {
  data: OnboardingData;
  update: (fields: OnboardingData) => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  data: {},
  update: (fields) => set((s) => ({ data: { ...s.data, ...fields } })),
  reset: () => set({ data: {} }),
}));
