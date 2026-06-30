import { View, Text, StyleSheet, SafeAreaView, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { useUserStore } from '@/store/userStore';
import { getAchievements } from '@/services/firestore';
import { auth } from '@/services/firebase';
import type { Achievement } from '@/types';
import Animated, { FadeInDown } from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const CHART_W = width - 56;

type Range = '7D' | '30D' | 'ALL';

export default function ProgressScreen() {
  const { snapshots, profile } = useUserStore();
  const [range, setRange] = useState<Range>('30D');
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    getAchievements(uid).then(setAchievements);
  }, []);

  const rangeMap: Record<Range, number> = { '7D': 7, '30D': 30, ALL: snapshots.length };
  const slice = snapshots.slice(0, rangeMap[range]).reverse();

  const coinData = slice.map((s) => s.worthCoins);
  const labels = slice.map((_, i) => {
    if (i === 0) return 'Start';
    if (i === slice.length - 1) return 'Now';
    return '';
  });

  const catLabels = ['Health', 'Edu', 'Finance', 'Life', 'Social'];
  const catData = snapshots[0]
    ? [
        snapshots[0].health,
        snapshots[0].education,
        snapshots[0].finance,
        snapshots[0].lifestyle,
        snapshots[0].social,
      ]
    : [0, 0, 0, 0, 0];

  const chartConfig = {
    backgroundGradientFrom: '#111',
    backgroundGradientTo: '#111',
    color: (opacity = 1) => `rgba(108, 71, 255, ${opacity})`,
    labelColor: () => '#555',
    strokeWidth: 2,
    decimalPlaces: 0,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading}>Your Progress</Text>

        {/* Range selector */}
        <View style={styles.rangePills}>
          {(['7D', '30D', 'ALL'] as Range[]).map((r) => (
            <TouchableOpacity
              key={r}
              style={[styles.pill, range === r && styles.pillActive]}
              onPress={() => setRange(r)}
            >
              <Text style={[styles.pillText, range === r && styles.pillTextActive]}>{r}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Coin growth chart */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Worth Coin Growth</Text>
          {coinData.length > 1 ? (
            <LineChart
              data={{ labels, datasets: [{ data: coinData }] }}
              width={CHART_W}
              height={160}
              chartConfig={chartConfig}
              bezier
              withDots
              withInnerLines={false}
              withShadow
              style={{ borderRadius: 12, marginLeft: -16 }}
            />
          ) : (
            <Text style={styles.noData}>Complete missions to see your growth chart</Text>
          )}
        </View>

        {/* Category breakdown */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Category Scores</Text>
          <BarChart
            data={{ labels: catLabels, datasets: [{ data: catData }] }}
            width={CHART_W}
            height={160}
            chartConfig={{ ...chartConfig, color: (opacity = 1) => `rgba(0, 201, 167, ${opacity})` }}
            style={{ borderRadius: 12, marginLeft: -16 }}
            yAxisLabel=""
            yAxisSuffix=""
            showValuesOnTopOfBars
          />
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard label="Total Sessions" value={snapshots.length.toString()} />
          <StatCard label="Best Score" value={(Math.max(...snapshots.map((s) => s.totalScore), 0)).toFixed(1)} />
          <StatCard label="Streak" value={`${profile?.streakDays ?? 0}🔥`} />
        </View>

        {/* Achievements */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Achievements ({achievements.length})</Text>
          {achievements.length === 0 ? (
            <Text style={styles.noData}>Complete missions to unlock achievements</Text>
          ) : (
            <View style={styles.badgeGrid}>
              {achievements.map((a, i) => (
                <Animated.View key={a.id} entering={FadeInDown.delay(i * 60)} style={styles.badge}>
                  <Text style={styles.badgeIcon}>{a.icon}</Text>
                  <Text style={styles.badgeTitle}>{a.title}</Text>
                  <Text style={styles.badgeDate}>
                    {a.unlockedAt ? new Date(a.unlockedAt).toLocaleDateString() : ''}
                  </Text>
                </Animated.View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0a' },
  scroll: { padding: 20, gap: 14, paddingBottom: 40 },
  heading: { color: '#fff', fontSize: 28, fontWeight: '800' },
  rangePills: { flexDirection: 'row', gap: 8 },
  pill: {
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#ffffff15',
  },
  pillActive: { backgroundColor: '#6C47FF', borderColor: '#6C47FF' },
  pillText: { color: '#555', fontSize: 13, fontWeight: '600' },
  pillTextActive: { color: '#fff' },
  card: {
    backgroundColor: '#ffffff08',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  noData: { color: '#555', fontSize: 14, textAlign: 'center', paddingVertical: 20 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff08',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  statValue: { color: '#6C47FF', fontSize: 22, fontWeight: '900' },
  statLabel: { color: '#555', fontSize: 12, marginTop: 4, textAlign: 'center' },
  badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  badge: {
    backgroundColor: '#6C47FF15',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    width: (width - 96) / 3,
    borderWidth: 1,
    borderColor: '#6C47FF30',
  },
  badgeIcon: { fontSize: 28 },
  badgeTitle: { color: '#fff', fontSize: 11, fontWeight: '700', textAlign: 'center', marginTop: 6 },
  badgeDate: { color: '#555', fontSize: 10, marginTop: 2 },
});
