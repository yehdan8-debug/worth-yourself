import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <LinearGradient colors={['#0a0a0a', '#0d1117', '#0a0a18']} style={styles.container}>
      {/* Decorative circles */}
      <View style={[styles.glow, { top: -80, right: -60, backgroundColor: '#6C47FF22' }]} />
      <View style={[styles.glow, { bottom: 100, left: -80, backgroundColor: '#00C9A722' }]} />

      <Animated.View entering={FadeInUp.delay(200).duration(800)} style={styles.hero}>
        <Text style={styles.coin}>WY₵</Text>
        <Text style={styles.headline}>Discover Your Worth.</Text>
        <Text style={styles.headline}>Build Your Future.</Text>
        <Text style={styles.sub}>
          Track your life like a stock portfolio.{'\n'}Invest in yourself every day.
        </Text>
      </Animated.View>

      {/* Ticker preview */}
      <Animated.View entering={FadeInDown.delay(400).duration(800)} style={styles.ticker}>
        <TickerRow label="Health" value="+12.4%" up />
        <TickerRow label="Education" value="+8.1%" up />
        <TickerRow label="Finance" value="-2.3%" up={false} />
        <TickerRow label="Lifestyle" value="+5.7%" up />
        <TickerRow label="Social" value="+3.2%" up />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(600).duration(800)} style={styles.buttons}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => router.push('/(auth)/register')}
        >
          <Text style={styles.primaryBtnText}>Get Started</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={styles.secondaryBtnText}>Sign In</Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

function TickerRow({ label, value, up }: { label: string; value: string; up: boolean }) {
  return (
    <View style={styles.tickerRow}>
      <Text style={styles.tickerLabel}>{label}</Text>
      <Text style={[styles.tickerValue, { color: up ? '#00C9A7' : '#FF4D6D' }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 28, justifyContent: 'space-between', paddingVertical: 60 },
  glow: { position: 'absolute', width: 260, height: 260, borderRadius: 130 },
  hero: { marginTop: 40 },
  coin: { fontSize: 48, fontWeight: '900', color: '#6C47FF', marginBottom: 16 },
  headline: { fontSize: 34, fontWeight: '800', color: '#FFFFFF', lineHeight: 42 },
  sub: { marginTop: 16, fontSize: 16, color: '#8B8FA8', lineHeight: 24 },
  ticker: {
    backgroundColor: '#ffffff08',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ffffff12',
  },
  tickerRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  tickerLabel: { color: '#8B8FA8', fontSize: 14 },
  tickerValue: { fontSize: 14, fontWeight: '700' },
  buttons: { gap: 12 },
  primaryBtn: {
    backgroundColor: '#6C47FF',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#ffffff20',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#8B8FA8', fontSize: 17, fontWeight: '600' },
});
