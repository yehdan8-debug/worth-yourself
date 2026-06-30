import { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardingShell } from '@/components/OnboardingShell';
import { SelectOption } from '@/components/SelectOption';
import { useOnboardingStore } from '@/store/onboardingStore';

const INCOME = ['Under $20k', '$20k–$40k', '$40k–$70k', '$70k–$100k', 'Over $100k'];
const INCOME_KEYS = ['under-20k', '20k-40k', '40k-70k', '70k-100k', 'over-100k'];
const SAVINGS = ['None', 'Under $5k', '$5k–$20k', '$20k–$50k', 'Over $50k'];
const SAVINGS_KEYS = ['none', 'under-5k', '5k-20k', '20k-50k', 'over-50k'];
const DEBT = ['None', 'Under $10k', '$10k–$50k', 'Over $50k'];
const DEBT_KEYS = ['none', 'under-10k', '10k-50k', 'over-50k'];
const INVEST = ['None', 'Beginner', 'Intermediate', 'Advanced'];
const INVEST_KEYS = ['none', 'beginner', 'intermediate', 'advanced'];

export default function Step4() {
  const router = useRouter();
  const { update } = useOnboardingStore();
  const [income, setIncome] = useState('');
  const [savings, setSavings] = useState('');
  const [debt, setDebt] = useState('');
  const [invest, setInvest] = useState('');

  function handleNext() {
    update({
      incomeRange: income ? INCOME_KEYS[INCOME.indexOf(income)] : undefined,
      savingsAmount: savings ? SAVINGS_KEYS[SAVINGS.indexOf(savings)] : undefined,
      debtAmount: debt ? DEBT_KEYS[DEBT.indexOf(debt)] : undefined,
      investingExperience: invest ? INVEST_KEYS[INVEST.indexOf(invest)] : undefined,
    });
    router.push('/(onboarding)/step5-lifestyle');
  }

  return (
    <OnboardingShell
      title="Financial picture"
      subtitle="Understanding your finances helps calculate your true worth"
      step={4}
      totalSteps={5}
      onNext={handleNext}
      onBack={() => router.back()}
      canProceed={!!income}
    >
      <Row label="Annual income (approximate)">
        {INCOME.map((i) => <SelectOption key={i} label={i} selected={income === i} onPress={() => setIncome(i)} />)}
      </Row>
      <Row label="Current savings">
        {SAVINGS.map((s) => <SelectOption key={s} label={s} selected={savings === s} onPress={() => setSavings(s)} />)}
      </Row>
      <Row label="Total debt">
        {DEBT.map((d) => <SelectOption key={d} label={d} selected={debt === d} onPress={() => setDebt(d)} />)}
      </Row>
      <Row label="Investing experience">
        {INVEST.map((i) => <SelectOption key={i} label={i} selected={invest === i} onPress={() => setInvest(i)} />)}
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
