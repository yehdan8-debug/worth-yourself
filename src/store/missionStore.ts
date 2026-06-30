import { create } from 'zustand';
import type { Mission } from '../types';

interface MissionState {
  missions: Mission[];
  setMissions: (missions: Mission[]) => void;
  completeMission: (id: string) => void;
}

export const useMissionStore = create<MissionState>((set) => ({
  missions: [],
  setMissions: (missions) => set({ missions }),
  completeMission: (id) =>
    set((s) => ({
      missions: s.missions.map((m) =>
        m.id === id ? { ...m, completed: true, completedAt: new Date().toISOString() } : m
      ),
    })),
}));
