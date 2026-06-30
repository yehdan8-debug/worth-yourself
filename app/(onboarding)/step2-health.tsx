import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardingShell } from '@/components/OnboardingShell';
import { SelectOption } from '@/components/SelectOption';
import { useOnboardingStore } from '@/store/onboardingStore';

const FREQ = ['0', '1-2', '3-4', '5+'];
const SLEEP = ['< 5h', '5-6h', '6-7h', '7-8h', '8-9h', '9+h'];
const ALCOHOL = ['None', 'Occasionally', 'Regularly'];

export default function Step2() {
  const router = useRouter();
  const { data, update } = useOnboardingStore();
  const [gym, setGym] = useState('');
  const [run, setRun] = useState('');
  const [sport, setSport] = useState('');
  const [sleep, setSleep] = useState('');
  const [smoking, setSmoking] = useState<boolean | null>(null);
  const [alcohol, setAlcohol] = useState('');

  function freqToNum(v: string) {
    if (v === '0') return 0;
    if (v === '1-2') return 1;
    if (v === '3-4') return 3;
    if (v === '5+') return 5;
    return 0;
  }

  function sleepToNum(v: string) {
    const map: Record<string, number> = { '< 5h': 4, '5-6h': 5.5, '6-7h': 6.5, '7-8h': 7.5, '8-9h': 8.5, '9+h': 9 };
    return map[v] ?? 7;
  }

  function handleNext() {
    update({
      gymFrequency: freqToNum(gym),
      runningFrequency: freqToNum(run),
      sportsFrequency: freqToNum(sport),
      sleepDuration: sleepToNum(sleep),
      smoking: smoking ?? false,
      alcohol: (alcohol.toLowerCase() as any) || 'none',
    });
    router.push('/(onboarding)/step3-education');
  }

  return (
    <OnboardingShell
      title="Your health habits"
      subtitle="Honest answers give you the most accurate Worth Score"
      step={2}
      totalSteps={5}
      onNext={handleNext}
      onBack={() => router.back()}
      canProceed={!!gym && !!sleep && smoking !== null}
    >
      <Row label="Gym sessions per week">
        {FREQ.map((f) => <SelectOption key={f} label={f} selected={gym === f} onPress={() => setGym(f)} />)}
      </Row>
      <Row label="Running sessions per week">
        {FREQ.map((f) => <SelectOption key={f} label={f} selected={run === f} onPress={() => setRun(f)} />)}
      </Row>
      <Row label="Other sports per week">
        {FREQ.map((f) => <SelectOption key={f} label={f} selected={sport === f} onPress={() => setSport(f)} />)}
      </Row>
      <Row label="Average sleep">
        {SLEEP.map((s) => <SelectOption key={s} label={s} selected={sleep === s} onPress={() => setSleep(s)} />)}
      </Row>
      <Row label="Do you smoke?">
        <SelectOption label="Yes" selected={smoking === true} onPress={() => setSmoking(true)} />
        <SelectOption label="No" selected={smoking === false} onPress={() => setSmoking(false)} />
      </Row>
      <Row label="Alcohol consumption">
        {ALCOHOL.map((a) => <SelectOption key={a} label={a} selected={alcohol === a} onPress={() => setAlcohol(a)} />)}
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
