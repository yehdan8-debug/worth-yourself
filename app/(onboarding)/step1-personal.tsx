import { useState } from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { OnboardingShell } from '@/components/OnboardingShell';
import { SelectOption } from '@/components/SelectOption';
import { useOnboardingStore } from '@/store/onboardingStore';

const GENDERS = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

export default function Step1() {
  const router = useRouter();
  const { data, update } = useOnboardingStore();
  const [age, setAge] = useState(data.age?.toString() ?? '');
  const [country, setCountry] = useState(data.country ?? '');
  const [gender, setGender] = useState(data.gender ?? '');

  function handleNext() {
    update({ age: parseInt(age) || undefined, country, gender });
    router.push('/(onboarding)/step2-health');
  }

  return (
    <OnboardingShell
      title="Tell us about yourself"
      subtitle="This helps us personalize your Worth journey"
      step={1}
      totalSteps={5}
      onNext={handleNext}
      canProceed={!!age && !!country}
    >
      <Text style={styles.label}>Age</Text>
      <TextInput
        style={styles.input}
        placeholder="Your age"
        placeholderTextColor="#555"
        keyboardType="number-pad"
        value={age}
        onChangeText={setAge}
        maxLength={3}
      />

      <Text style={styles.label}>Country</Text>
      <TextInput
        style={styles.input}
        placeholder="Your country"
        placeholderTextColor="#555"
        value={country}
        onChangeText={setCountry}
      />

      <Text style={styles.label}>Gender (optional)</Text>
      <View style={styles.grid}>
        {GENDERS.map((g) => (
          <SelectOption key={g} label={g} selected={gender === g} onPress={() => setGender(g)} />
        ))}
      </View>
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  label: { color: '#8B8FA8', fontSize: 13, marginBottom: 6, marginTop: 4 },
  input: {
    backgroundColor: '#ffffff0a',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ffffff15',
  },
  grid: { gap: 8 },
});
