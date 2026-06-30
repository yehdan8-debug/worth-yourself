import type { Achievement } from '../types';

export const ALL_ACHIEVEMENTS: Omit<Achievement, 'unlockedAt'>[] = [
  { id: 'first_coins', title: 'First Worth', description: 'Earn your first Worth Coins', icon: '🪙' },
  { id: 'coins_1000', title: 'Rising Star', description: 'Reach 1,000 WY₵', icon: '⭐' },
  { id: 'coins_5000', title: 'High Achiever', description: 'Reach 5,000 WY₵', icon: '🏆' },
  { id: 'coins_10000', title: 'Elite', description: 'Reach 10,000 WY₵', icon: '💎' },
  { id: 'streak_7', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: '🔥' },
  { id: 'streak_30', title: 'Monthly Legend', description: 'Maintain a 30-day streak', icon: '🌟' },
  { id: 'mission_10', title: 'Mission Driven', description: 'Complete 10 missions', icon: '✅' },
  { id: 'mission_50', title: 'Mission Master', description: 'Complete 50 missions', icon: '🎯' },
  { id: 'tier_explorer', title: 'Explorer', description: 'Reach Explorer tier', icon: '🧭' },
  { id: 'tier_builder', title: 'Builder', description: 'Reach Builder tier', icon: '🔨' },
  { id: 'tier_legend', title: 'Legend', description: 'Reach Legend tier', icon: '👑' },
];

export function checkAchievements(
  coins: number,
  streak: number,
  totalMissionsCompleted: number,
  existingIds: string[]
): Omit<Achievement, 'unlockedAt'>[] {
  const unlocked: Omit<Achievement, 'unlockedAt'>[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !existingIds.includes(id)) {
      const a = ALL_ACHIEVEMENTS.find((x) => x.id === id);
      if (a) unlocked.push(a);
    }
  };

  check('first_coins', coins > 0);
  check('coins_1000', coins >= 1000);
  check('coins_5000', coins >= 5000);
  check('coins_10000', coins >= 10000);
  check('streak_7', streak >= 7);
  check('streak_30', streak >= 30);
  check('mission_10', totalMissionsCompleted >= 10);
  check('mission_50', totalMissionsCompleted >= 50);
  check('tier_explorer', coins >= 2001);
  check('tier_builder', coins >= 4001);
  check('tier_legend', coins >= 15001);

  return unlocked;
}
