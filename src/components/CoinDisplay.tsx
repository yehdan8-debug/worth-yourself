import { View, Text, StyleSheet } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

interface Props {
  coins: number;
  delta: number;
  tier: string;
}

export function CoinDisplay({ coins, delta, tier }: Props) {
  const up = delta >= 0;
  return (
    <Animated.View entering={FadeIn.duration(600)} style={styles.container}>
      <Text style={styles.tierLabel}>{tier}</Text>
      <Text style={styles.coins}>{coins.toLocaleString()} <Text style={styles.symbol}>WY₵</Text></Text>
      <View style={styles.deltaRow}>
        <Text style={[styles.delta, { color: up ? '#00C9A7' : '#FF4D6D' }]}>
          {up ? '▲' : '▼'} {Math.abs(delta)} WY₵ today
        </Text>
        <View style={[styles.badge, { backgroundColor: up ? '#00C9A720' : '#FF4D6D20' }]}>
          <Text style={[styles.badgeText, { color: up ? '#00C9A7' : '#FF4D6D' }]}>
            {up ? '+' : ''}{delta > 0 ? ((delta / Math.max(coins - delta, 1)) * 100).toFixed(1) : '0.0'}%
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: 16 },
  tierLabel: { color: '#6C47FF', fontSize: 13, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  coins: { fontSize: 48, fontWeight: '900', color: '#fff', marginTop: 4 },
  symbol: { fontSize: 22, color: '#8B8FA8' },
  deltaRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  delta: { fontSize: 15, fontWeight: '700' },
  badge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 13, fontWeight: '700' },
});
