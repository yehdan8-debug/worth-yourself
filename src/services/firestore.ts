import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { UserProfile, WorthSnapshot, Mission, Achievement } from '../types';

// ─── User ─────────────────────────────────────────────────────────────────────

export async function createUserDoc(profile: UserProfile) {
  await setDoc(doc(db, 'users', profile.uid), {
    ...profile,
    createdAt: new Date().toISOString(),
  });
}

export async function getUserDoc(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function updateUserDoc(uid: string, data: Partial<UserProfile>) {
  await updateDoc(doc(db, 'users', uid), data as Record<string, unknown>);
}

// ─── Score Snapshots ──────────────────────────────────────────────────────────

export async function saveSnapshot(uid: string, snapshot: Omit<WorthSnapshot, 'id'>) {
  await addDoc(collection(db, 'users', uid, 'scores'), {
    ...snapshot,
    timestamp: new Date().toISOString(),
  });
}

export async function getRecentSnapshots(uid: string, count = 30): Promise<WorthSnapshot[]> {
  const q = query(
    collection(db, 'users', uid, 'scores'),
    orderBy('timestamp', 'desc'),
    limit(count)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorthSnapshot, 'id'>) }));
}

// ─── Missions ─────────────────────────────────────────────────────────────────

export async function saveMissions(uid: string, missions: Omit<Mission, 'id'>[]) {
  const col = collection(db, 'users', uid, 'missions');
  await Promise.all(missions.map((m) => addDoc(col, m)));
}

export async function getTodayMissions(uid: string): Promise<Mission[]> {
  const today = new Date().toISOString().slice(0, 10);
  const q = query(collection(db, 'users', uid, 'missions'), where('date', '==', today));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Mission, 'id'>) }));
}

export async function completeMission(uid: string, missionId: string) {
  await updateDoc(doc(db, 'users', uid, 'missions', missionId), {
    completed: true,
    completedAt: new Date().toISOString(),
  });
}

// ─── Achievements ─────────────────────────────────────────────────────────────

export async function unlockAchievement(uid: string, achievement: Omit<Achievement, 'unlockedAt'>) {
  await setDoc(doc(db, 'users', uid, 'achievements', achievement.id), {
    ...achievement,
    unlockedAt: new Date().toISOString(),
  });
}

export async function getAchievements(uid: string): Promise<Achievement[]> {
  const snap = await getDocs(collection(db, 'users', uid, 'achievements'));
  return snap.docs.map((d) => d.data() as Achievement);
}
