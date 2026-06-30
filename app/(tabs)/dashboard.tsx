import { useEffect, useMemo } from 'react';
import { ScrollView, View, Text, StyleSheet, SafeAreaView, Dimensions } from 'react-native';
import { useUserStore } from '@/store/userStore';
import { useMissionStore } from '@/store/missionStore';
import { getTodayMissions, saveMissions } from '@/services/firestore';
import { generateMissions } from '@/utils/missions';
import { computeDelta } from '@/engine/worthEngine';
import { CoinDisplay } from '@/components/CoinDisplay';
import { RadarChart } from '@/components/RadarChart';
import type { CategoryScores } from '@/types';
import { auth } from '@/services/firebase';
import { LineChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { profile, snapshots } = useUserStore();
  const { missions, setMissions } = useMissionStore();

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid || !profile?.onboardingComplete) return;
    (async () => {
      let today = await getTodayMissions(uid);
      if (today.length === 0) {
        const scores: CategoryScores = {
          health: snapshots[0]?.health ?? 50,
          education: snapshots[0]?.education ?? 50,
          finance: snapshots[0]?.finance ?? 50,
          lifestyle: snapshots[0]?.lifestyle ?? 50,
          social: snapshots[0]?.social ?? 50,
        };
        const generated = generateMissions(scores);
        await saveMissions(uid, generated);
        today = await getTodayMissions(uid);
      }
      setMissions(today);
    })();
  }, [profile?.uid]);

  const coins = profile?.worthCoins ?? 0;
  const tier = profile?.currentLevel ?? 'Seed';
  const streak = profile?.streakDays ?? 0;

  const delta = useMemo(() => {
    if (snapshots.length < 2) return 0;
    return computeDelta(snapshots[0].worthCoins, snapshots[1].worthCoins);
  }, [snapshots]);

  const scores: CategoryScores = {
    health: snapshots[0]?.health ?? 50,
    education: snapshots[0]?.education ?? 50,
    finance: snapshots[0]?.finance ?? 50,
    lifestyle: snapshots[0]?.lifestyle ?? 50,
    social: snapshots[0]?.social ?? 50,
  };

  const sparkData = snapshots
    .slice(0, 7)
    .reverse()
    .map((s) => s.worthCoins);

  const completedToday = missions.filter((m) => m.completed).length;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Good {getTimeOfDay()}, {profile?.name?.split(' ')[0]} 👋</Text>
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>🔥 {streak}</Text>
          </View>
        </View>

        {/* Coin display */}
        <View style={styles.card}>
          <CoinDisplay coins={coins} delta={delta} tier={tier} />
        </View>

        {/* Sparkline */}
        {sparkData.length > 1 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>7-Day Chart</Text>
            <LineChart
              data={{
                labels: sparkData.map((_, i) => i === 0 ? 'Mon' : i === sparkData.length - 1 ? 'Today' : ''),
                datasets: [{ data: sparkData }],
              }}
              width={width - 56}
              height={120}
              withDots={false}
              withInnerLines={false}
              withOuterLines={false}
              withShadow
              chartConfig={{
                backgroundGradientFrom: '#0d0d0d',
                backgroundGradientTo: '#0d0d0d',
                color: (opacity = 1) => `rgba(108, 71, 255, ${opacity})`,
                labelColor: () => '#555',
                strokeWidth: 2,
              }}
              bezier
              style={{ borderRadius: 12, marginLeft: -16 }}
            />
          </View>
        )}

        {/* Radar */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Life Categories</Text>
          <RadarChart scores={scores} />
          <View style={styles.scoreRow}>
            {(Object.entries(scores) as [keyof CategoryScores, number][]).map(([k, v]) => (
              <View key={k} style={styles.scoreItem}>
                <Text style={styles.scoreValue}>{v}</Text>
                <Text style={styles.scoreLabel}>{k.slice(0, 3).toUpperCase()}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Today's missions preview */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Today's Missions</Text>
          <Text style={styles.missionSub}>{completedToday}/{missions.length} completed</Text>
          {missions.slice(0, 3).map((m) => (
            <View key={m.id} style={[styles.missionRow, m.completed && styles.missionDone]}>
              <Text style={styles.missionEmoji}>{m.completed ? '✅' : '⭕'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[styles.missionTitle, m.completed && styles.missionTitleDone]}>{m.title}</Text>
              </View>
              <Text style={styles.missionReward}>+{m.reward} WY₵</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0a' },
  scroll: { padding: 20, gap: 14, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  greeting: { color: '#8B8FA8', fontSize: 16 },
  streakBadge: {
    backgroundColor: '#FF6B3520',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  streakText: { color: '#FF6B35', fontWeight: '700', fontSize: 14 },
  card: {
    backgroundColor: '#ffffff08',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8 },
  scoreItem: { alignItems: 'center' },
  scoreValue: { color: '#6C47FF', fontSize: 18, fontWeight: '800' },
  scoreLabel: { color: '#555', fontSize: 11 },
  missionSub: { color: '#555', fontSize: 13, marginBottom: 10 },
  missionRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#ffffff08' },
  missionDone: { opacity: 0.5 },
  missionEmoji: { fontSize: 18 },
  missionTitle: { color: '#fff', fontSize: 14, fontWeight: '600' },
  missionTitleDone: { textDecorationLine: 'line-through', color: '#555' },
  missionReward: { color: '#6C47FF', fontSize: 13, fontWeight: '700' },
});
