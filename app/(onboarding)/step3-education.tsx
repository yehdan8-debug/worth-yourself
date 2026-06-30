import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardingShell } from '@/components/OnboardingShell';
import { SelectOption } from '@/components/SelectOption';
import { useOnboardingStore } from '@/store/onboardingStore';

const EDU = ['High School', 'Bachelor', 'Master', 'PhD', 'Self-taught'];
const BOOKS = ['0', '1', '2-3', '4+'];
const COURSES = ['0', '1', '2-3', '4+'];
const LANGS = ['1', '2', '3', '4+'];

function optToNum(v: string, map: Record<string, number>) {
  return map[v] ?? 0;
}

export default function Step3() {
  const router = useRouter();
  const { update } = useOnboardingStore();
  const [edu, setEdu] = useState('');
  const [books, setBooks] = useState('');
  const [courses, setCourses] = useState('');
  const [langs, setLangs] = useState('');

  const booksMap: Record<string, number> = { '0': 0, '1': 1, '2-3': 2, '4+': 4 };
  const coursesMap: Record<string, number> = { '0': 0, '1': 1, '2-3': 2, '4+': 4 };
  const langsMap: Record<string, number> = { '1': 1, '2': 2, '3': 3, '4+': 4 };
  const eduToKey: Record<string, string> = {
    'High School': 'high-school',
    Bachelor: 'bachelor',
    Master: 'master',
    PhD: 'phd',
    'Self-taught': 'high-school',
  };

  function handleNext() {
    update({
      highestEducation: eduToKey[edu] ?? 'high-school',
      booksPerMonth: booksMap[books] ?? 0,
      onlineCourses: coursesMap[courses] ?? 0,
      languagesSpoken: langsMap[langs] ?? 1,
    });
    router.push('/(onboarding)/step4-finance');
  }

  return (
    <OnboardingShell
      title="Education & learning"
      subtitle="Knowledge is a direct investment in yourself"
      step={3}
      totalSteps={5}
      onNext={handleNext}
      onBack={() => router.back()}
      canProceed={!!edu}
    >
      <Row label="Highest education level">
        {EDU.map((e) => <SelectOption key={e} label={e} selected={edu === e} onPress={() => setEdu(e)} />)}
      </Row>
      <Row label="Books read per month">
        {BOOKS.map((b) => <SelectOption key={b} label={b} selected={books === b} onPress={() => setBooks(b)} />)}
      </Row>
      <Row label="Online courses this year">
        {COURSES.map((c) => <SelectOption key={c} label={c} selected={courses === c} onPress={() => setCourses(c)} />)}
      </Row>
      <Row label="Languages you speak">
        {LANGS.map((l) => <SelectOption key={l} label={l} selected={langs === l} onPress={() => setLangs(l)} />)}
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
