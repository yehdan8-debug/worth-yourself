import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '@/services/firebase';
import { useUserStore } from '@/store/userStore';
import { ALL_ACHIEVEMENTS } from '@/utils/achievements';

export default function ProfileScreen() {
  const { profile } = useUserStore();

  const tierProgress: Record<string, { next: number; label: string }> = {
    Seed: { next: 2000, label: 'Explorer' },
    Explorer: { next: 4000, label: 'Builder' },
    Builder: { next: 6000, label: 'Achiever' },
    Achiever: { next: 8000, label: 'Strong' },
    Strong: { next: 10000, label: 'Leader' },
    Leader: { next: 15000, label: 'Legend' },
    Legend: { next: 15001, label: 'Legend' },
  };

  const current = profile?.currentLevel ?? 'Seed';
  const coins = profile?.worthCoins ?? 0;
  const { next, label: nextLabel } = tierProgress[current] ?? { next: 2000, label: 'Explorer' };
  const prevTier = Object.entries(tierProgress).find(([, v]) => v.label === current)?.[0];
  const prevCoins =
    current === 'Seed' ? 0 :
    current === 'Explorer' ? 2001 :
    current === 'Builder' ? 4001 :
    current === 'Achiever' ? 6001 :
    current === 'Strong' ? 8001 :
    current === 'Leader' ? 10001 : 15001;
  const progress = Math.min((coins - prevCoins) / (next - prevCoins), 1);

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => signOut(auth) },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile?.name?.charAt(0).toUpperCase() ?? '?'}</Text>
          </View>
          <Text style={styles.name}>{profile?.name}</Text>
          <Text style={styles.email}>{profile?.email}</Text>
        </View>

        {/* Tier card */}
        <View style={styles.tierCard}>
          <View style={styles.tierRow}>
            <View>
              <Text style={styles.tierLabel}>Current Tier</Text>
              <Text style={styles.tierName}>{current}</Text>
            </View>
            <View style={styles.coinsBox}>
              <Text style={styles.coinsValue}>{coins.toLocaleString()}</Text>
              <Text style={styles.coinsSymbol}>WY₵</Text>
            </View>
          </View>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          <Text style={styles.progressLabel}>
            {coins.toLocaleString()} / {next.toLocaleString()} WY₵ → {nextLabel}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          <StatBox label="Streak" value={`${profile?.streakDays ?? 0}🔥`} />
          <StatBox label="Worth Score" value={(profile?.worthScore ?? 0).toFixed(1)} />
          <StatBox label="Country" value={profile?.country ?? '—'} />
          <StatBox label="Age" value={profile?.age?.toString() ?? '—'} />
        </View>

        {/* All achievements preview */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Achievement Wall</Text>
          <View style={styles.achGrid}>
            {ALL_ACHIEVEMENTS.map((a) => (
              <View key={a.id} style={styles.achItem}>
                <Text style={[styles.achIcon, { opacity: 0.3 }]}>{a.icon}</Text>
                <Text style={styles.achTitle} numberOfLines={1}>{a.title}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.achHint}>Complete missions to unlock these</Text>
        </View>

        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0a' },
  scroll: { padding: 20, gap: 16, paddingBottom: 40 },
  avatarSection: { alignItems: 'center', paddingVertical: 16 },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: '#6C47FF', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 36, fontWeight: '800' },
  name: { color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 10 },
  email: { color: '#555', fontSize: 14, marginTop: 4 },
  tierCard: {
    backgroundColor: '#6C47FF15', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: '#6C47FF30', gap: 12,
  },
  tierRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  tierLabel: { color: '#8B8FA8', fontSize: 13 },
  tierName: { color: '#6C47FF', fontSize: 24, fontWeight: '900' },
  coinsBox: { alignItems: 'flex-end' },
  coinsValue: { color: '#fff', fontSize: 24, fontWeight: '900' },
  coinsSymbol: { color: '#555', fontSize: 13 },
  progressBg: { height: 6, backgroundColor: '#ffffff15', borderRadius: 3 },
  progressFill: { height: 6, backgroundColor: '#6C47FF', borderRadius: 3 },
  progressLabel: { color: '#555', fontSize: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statBox: {
    flex: 1, minWidth: '45%', backgroundColor: '#ffffff08',
    borderRadius: 14, padding: 16, alignItems: 'center',
    borderWidth: 1, borderColor: '#ffffff10',
  },
  statValue: { color: '#fff', fontSize: 20, fontWeight: '800' },
  statLabel: { color: '#555', fontSize: 12, marginTop: 4 },
  card: {
    backgroundColor: '#ffffff08', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: '#ffffff10',
  },
  sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  achGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  achItem: { alignItems: 'center', width: 56 },
  achIcon: { fontSize: 28 },
  achTitle: { color: '#555', fontSize: 9, textAlign: 'center', marginTop: 4 },
  achHint: { color: '#555', fontSize: 12, marginTop: 12, textAlign: 'center' },
  signOutBtn: {
    borderWidth: 1, borderColor: '#FF4D6D40', borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
  },
  signOutText: { color: '#FF4D6D', fontSize: 16, fontWeight: '700' },
});
