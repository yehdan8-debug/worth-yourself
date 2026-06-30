import type { CategoryScores, Mission } from '../types';

const MISSION_POOL: Record<keyof CategoryScores, Array<{ title: string; description: string; reward: number }>> = {
  health: [
    { title: 'Walk 8,000 steps', description: 'Hit your daily step goal today', reward: 50 },
    { title: 'Workout session', description: 'Complete any workout for 30+ minutes', reward: 70 },
    { title: 'Sleep 8 hours', description: 'Get a full night of quality sleep', reward: 40 },
    { title: 'Drink 2L of water', description: 'Stay hydrated all day', reward: 30 },
    { title: 'Eat a healthy meal', description: 'Cook or choose a nutritious meal', reward: 35 },
  ],
  education: [
    { title: 'Read 20 pages', description: 'Make progress in your current book', reward: 30 },
    { title: 'Complete a lesson', description: 'Finish one online course lesson', reward: 60 },
    { title: 'Learn 10 new words', description: 'Expand your vocabulary today', reward: 25 },
    { title: 'Watch a documentary', description: 'Learn something new in an engaging way', reward: 35 },
    { title: 'Practice a language', description: 'Spend 15 min on language learning', reward: 40 },
  ],
  finance: [
    { title: 'Track your spending', description: 'Log all expenses for today', reward: 30 },
    { title: 'Review your savings', description: 'Check and update your savings goals', reward: 40 },
    { title: 'Read a finance article', description: 'Stay informed about investing or economy', reward: 25 },
    { title: 'Skip an impulse buy', description: 'Pause before spending on something non-essential', reward: 50 },
    { title: 'Set a savings goal', description: 'Define or adjust a financial milestone', reward: 45 },
  ],
  lifestyle: [
    { title: 'Practice an instrument', description: 'Spend 20+ min on a musical instrument', reward: 40 },
    { title: 'Creative work session', description: 'Art, writing, design — any creative output', reward: 45 },
    { title: 'Nature walk', description: 'Spend 30 min outdoors in nature', reward: 35 },
    { title: 'Work on a project', description: 'Make meaningful progress on a personal project', reward: 55 },
    { title: 'Digital detox hour', description: 'One hour away from screens', reward: 40 },
  ],
  social: [
    { title: 'Call a friend', description: 'Reconnect with someone you care about', reward: 40 },
    { title: 'Quality family time', description: 'Spend meaningful time with family', reward: 35 },
    { title: 'Help someone', description: 'Do a kind act for another person today', reward: 50 },
    { title: 'Join a community event', description: 'Participate in a local or online community', reward: 45 },
    { title: 'Compliment three people', description: 'Spread positivity to those around you', reward: 25 },
  ],
};

export function generateMissions(scores: CategoryScores, count = 5): Omit<Mission, 'id'>[] {
  const today = new Date().toISOString().slice(0, 10);

  const sorted = (Object.entries(scores) as [keyof CategoryScores, number][])
    .sort(([, a], [, b]) => a - b);

  const missions: Omit<Mission, 'id'>[] = [];
  let i = 0;
  while (missions.length < count) {
    const [category] = sorted[i % sorted.length];
    const pool = MISSION_POOL[category];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const alreadyAdded = missions.some((m) => m.title === pick.title);
    if (!alreadyAdded) {
      missions.push({ ...pick, category, completed: false, date: today });
    }
    i++;
    if (i > 50) break;
  }
  return missions;
}
