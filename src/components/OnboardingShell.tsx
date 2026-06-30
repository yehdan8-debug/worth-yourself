import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

interface Props {
  title: string;
  subtitle: string;
  step: number;
  totalSteps: number;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string;
  children: React.ReactNode;
  canProceed?: boolean;
}

export function OnboardingShell({
  title, subtitle, step, totalSteps, onNext, onBack,
  nextLabel = 'Continue', children, canProceed = true,
}: Props) {
  const progress = step / totalSteps;
  return (
    <SafeAreaView style={styles.safe}>
      {/* Progress bar */}
      <View style={styles.progressBg}>
        <Animated.View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <Text style={styles.stepLabel}>Step {step} of {totalSteps}</Text>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Animated.View entering={FadeInRight.duration(400)}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          <View style={styles.body}>{children}</View>
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        {onBack && (
          <TouchableOpacity style={styles.backBtn} onPress={onBack}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[styles.nextBtn, !canProceed && styles.nextBtnDisabled]}
          onPress={onNext}
          disabled={!canProceed}
        >
          <Text style={styles.nextText}>{nextLabel}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0a' },
  progressBg: { height: 3, backgroundColor: '#ffffff10', marginHorizontal: 0 },
  progressFill: { height: 3, backgroundColor: '#6C47FF' },
  stepLabel: { color: '#555', fontSize: 13, marginTop: 12, marginLeft: 24 },
  scroll: { padding: 24, paddingBottom: 0 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', marginTop: 8 },
  subtitle: { fontSize: 15, color: '#8B8FA8', marginTop: 8, marginBottom: 24 },
  body: { gap: 12 },
  footer: {
    flexDirection: 'row',
    padding: 24,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#ffffff08',
  },
  backBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ffffff20',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  backText: { color: '#8B8FA8', fontSize: 16, fontWeight: '600' },
  nextBtn: {
    flex: 2,
    backgroundColor: '#6C47FF',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextBtnDisabled: { backgroundColor: '#6C47FF44' },
  nextText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
