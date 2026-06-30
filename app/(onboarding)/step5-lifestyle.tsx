import { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { auth } from '@/services/firebase';
import { updateUserDoc, saveSnapshot } from '@/services/firestore';
import { OnboardingShell } from '@/components/OnboardingShell';
import { SelectOption } from '@/components/SelectOption';
import { useOnboardingStore } from '@/store/onboardingStore';
import { useUserStore } from '@/store/userStore';
import { computeSnapshot, getTier } from '@/engine/worthEngine';
import type { UserProfile } from '@/types';

const FREQ = ['0', '1', '2-3', '4+'];
const FRIENDS = ['0', '1-2', '3-5', '5-10', '10+'];
const SUPPORT = ['Low', 'Medium', 'High'];
const TOXIC = ['None', 'Some', 'Many'];

function freqToNum(v: string) {
  const m: Record<string, number> = { '0': 0, '1': 1, '2-3': 2, '4+': 4 };
  return m[v] ?? 0;
}
function friendsToNum(v: string) {
  const m: Record<string, number> = { '0': 0, '1-2': 1, '3-5': 4, '5-10': 7, '10+': 10 };
  return m[v] ?? 0;
}
function supportToNum(v: string) {
  const m: Record<string, number> = { Low: 2, Medium: 5, High: 9 };
  return m[v] ?? 5;
}
function toxicToNum(v: string) {
  const m: Record<string, number> = { None: 0, Some: 1, Many: 3 };
  return m[v] ?? 0;
}

export default function Step5() {
  const router = useRouter();
  const { data, reset } = useOnboardingStore();
  const { setProfile } = useUserStore();
  const [creative, setCreative] = useState('');
  const [outdoor, setOutdoor] = useState('');
  const [projects, setProjects] = useState('');
  const [friends, setFriends] = useState('');
  const [support, setSupport] = useState('');
  const [toxic, setToxic] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleFinish() {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    setSaving(true);
    try {
      const full: Partial<UserProfile> = {
        ...data,
        creativeActivities: freqToNum(creative),
        outdoorActivities: freqToNum(outdoor),
        personalProjects: freqToNum(projects),
        closeFriends: friendsToNum(friends),
        familySupport: supportToNum(support),
        toxicInfluences: toxicToNum(toxic),
        onboardingComplete: true,
      };
      const snap = computeSnapshot(full as UserProfile);
      full.worthCoins = snap.worthCoins;
      full.worthScore = snap.totalScore;
      full.currentLevel = getTier(snap.worthCoins);
      full.streakDays = 0;

      await updateUserDoc(uid, full);
      await saveSnapshot(uid, { ...snap, timestamp: new Date().toISOString() });
      setProfile({ uid, ...full } as UserProfile);
      reset();
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <OnboardingShell
      title="Lifestyle & social"
      subtitle="Almost there! Last section — let's complete your profile"
      step={5}
      totalSteps={5}
      onNext={handleFinish}
      onBack={() => router.back()}
      nextLabel={saving ? 'Calculating...' : 'Calculate My Worth'}
      canProceed={!saving}
    >
      <Row label="Creative activities per week (art, music, writing)">
        {FREQ.map((f) => <SelectOption key={f} label={f} selected={creative === f} onPress={() => setCreative(f)} />)}
      </Row>
      <Row label="Outdoor activities per week">
        {FREQ.map((f) => <SelectOption key={f} label={f} selected={outdoor === f} onPress={() => setOutdoor(f)} />)}
      </Row>
      <Row label="Personal projects (apps, business, etc.)">
        {FREQ.map((f) => <SelectOption key={f} label={f} selected={projects === f} onPress={() => setProjects(f)} />)}
      </Row>
      <Row label="Close friends">
        {FRIENDS.map((f) => <SelectOption key={f} label={f} selected={friends === f} onPress={() => setFriends(f)} />)}
      </Row>
      <Row label="Family support level">
        {SUPPORT.map((s) => <SelectOption key={s} label={s} selected={support === s} onPress={() => setSupport(s)} />)}
      </Row>
      <Row label="Toxic influences in your life">
        {TOXIC.map((t) => <SelectOption key={t} label={t} selected={toxic === t} onPress={() => setToxic(t)} />)}
      </Row>
    </OnboardingShell>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: '#8B8FA8', fontSize: 13 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
