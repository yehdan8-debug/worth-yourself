import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import Animated, { FadeInDown, useSharedValue, withSpring } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useMissionStore } from '@/store/missionStore';
import { useUserStore } from '@/store/userStore';
import { completeMission, updateUserDoc, saveSnapshot } from '@/services/firestore';
import { auth } from '@/services/firebase';
import { computeSnapshot, getTier } from '@/engine/worthEngine';
import { checkAchievements } from '@/utils/achievements';
import { unlockAchievement, getAchievements } from '@/services/firestore';
import type { UserProfile } from '@/types';

const CATEGORY_COLORS: Record<string, string> = {
  health: '#FF6B35',
  education: '#00C9A7',
  finance: '#FFD166',
  lifestyle: '#6C47FF',
  social: '#FF4D6D',
};

export default function MissionsScreen() {
  const { missions, completeMission: completeLocal } = useMissionStore();
  const { profile, updateProfile, snapshots, setSnapshots } = useUserStore();

  async function handleComplete(missionId: string, reward: number) {
    const uid = auth.currentUser?.uid;
    if (!uid || !profile) return;
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      completeLocal(missionId);
      await completeMission(uid, missionId);

      const newCoins = (profile.worthCoins ?? 0) + reward;
      const snap = computeSnapshot(profile);
      snap.worthCoins = newCoins;
      const newTier = getTier(newCoins);

      await updateUserDoc(uid, {
        worthCoins: newCoins,
        currentLevel: newTier,
        streakDays: (profile.streakDays ?? 0) + 1,
      });
      await saveSnapshot(uid, { ...snap, worthCoins: newCoins, timestamp: new Date().toISOString() });
      updateProfile({ worthCoins: newCoins, currentLevel: newTier });

      const existing = await getAchievements(uid);
      const existingIds = existing.map((a) => a.id);
      const newAch = checkAchievements(newCoins, profile.streakDays ?? 0, 0, existingIds);
      for (const ach of newAch) {
        await unlockAchievement(uid, ach);
        Alert.alert('🏆 Achievement Unlocked!', `${ach.icon} ${ach.title}\n${ach.description}`);
      }
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  }

  const pending = missions.filter((m) => !m.completed);
  const completed = missions.filter((m) => m.completed);
  const totalReward = pending.reduce((sum, m) => sum + m.reward, 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading}>Daily Missions</Text>
        <Text style={styles.sub}>Complete missions to earn Worth Coins</Text>

        {pending.length > 0 && (
          <View style={styles.potentialCard}>
            <Text style={styles.potentialLabel}>Potential today</Text>
            <Text style={styles.potentialValue}>+{totalReward} WY₵</Text>
          </View>
        )}

        {pending.map((m, i) => (
          <Animated.View key={m.id} entering={FadeInDown.delay(i * 80).duration(400)}>
            <TouchableOpacity
              style={[styles.card, { borderLeftColor: CATEGORY_COLORS[m.category] ?? '#6C47FF' }]}
              onPress={() => m.id && handleComplete(m.id, m.reward)}
              activeOpacity={0.7}
            >
              <View style={styles.cardTop}>
                <View style={styles.cardInfo}>
                  <View style={[styles.catBadge, { backgroundColor: `${CATEGORY_COLORS[m.category]}20` }]}>
                    <Text style={[styles.catText, { color: CATEGORY_COLORS[m.category] ?? '#6C47FF' }]}>
                      {m.category.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.missionTitle}>{m.title}</Text>
                  <Text style={styles.missionDesc}>{m.description}</Text>
                </View>
                <View style={styles.rewardBadge}>
                  <Text style={styles.rewardText}>+{m.reward}</Text>
                  <Text style={styles.rewardSymbol}>WY₵</Text>
                </View>
              </View>
              <View style={styles.completeBtn}>
                <Text style={styles.completeBtnText}>Mark Complete</Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        ))}

        {completed.length > 0 && (
          <>
            <Text style={styles.completedHeader}>Completed ({completed.length})</Text>
            {completed.map((m) => (
              <View key={m.id} style={[styles.card, styles.cardDone, { borderLeftColor: '#555' }]}>
                <View style={styles.cardTop}>
                  <Text style={styles.doneIcon}>✅</Text>
                  <Text style={styles.missionTitleDone}>{m.title}</Text>
                  <Text style={styles.rewardDone}>+{m.reward} WY₵</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {missions.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Loading your missions...</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#0a0a0a' },
  scroll: { padding: 20, gap: 12, paddingBottom: 40 },
  heading: { color: '#fff', fontSize: 28, fontWeight: '800' },
  sub: { color: '#555', fontSize: 14 },
  potentialCard: {
    backgroundColor: '#6C47FF18',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6C47FF30',
  },
  potentialLabel: { color: '#8B8FA8', fontSize: 14 },
  potentialValue: { color: '#6C47FF', fontSize: 20, fontWeight: '800' },
  card: {
    backgroundColor: '#ffffff08',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ffffff10',
    borderLeftWidth: 3,
    gap: 12,
  },
  cardDone: { opacity: 0.5 },
  cardTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  cardInfo: { flex: 1, gap: 4 },
  catBadge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  catText: { fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  missionTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  missionDesc: { color: '#555', fontSize: 13 },
  rewardBadge: { alignItems: 'center' },
  rewardText: { color: '#6C47FF', fontSize: 20, fontWeight: '900' },
  rewardSymbol: { color: '#6C47FF', fontSize: 10, fontWeight: '700' },
  completeBtn: {
    backgroundColor: '#6C47FF20',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6C47FF40',
  },
  completeBtnText: { color: '#6C47FF', fontSize: 14, fontWeight: '700' },
  completedHeader: { color: '#555', fontSize: 14, fontWeight: '700', marginTop: 8 },
  doneIcon: { fontSize: 20 },
  missionTitleDone: { flex: 1, color: '#555', fontSize: 15, textDecorationLine: 'line-through' },
  rewardDone: { color: '#555', fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { color: '#555', fontSize: 16 },
});
