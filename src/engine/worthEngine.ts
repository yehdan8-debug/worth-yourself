import type { UserProfile, CategoryScores, UserTier, WorthSnapshot } from '../types';

// ─── Category Scorers (return 0–100) ─────────────────────────────────────────

export function scoreHealth(p: UserProfile): number {
  let score = 50;
  const gym = p.gymFrequency ?? 0;
  const run = p.runningFrequency ?? 0;
  const sport = p.sportsFrequency ?? 0;
  const sleep = p.sleepDuration ?? 7;

  score += Math.min(gym * 5, 15);
  score += Math.min(run * 4, 10);
  score += Math.min(sport * 3, 8);
  score += sleep >= 7 && sleep <= 9 ? 10 : sleep >= 6 ? 5 : 0;
  if (p.smoking) score -= 15;
  if (p.alcohol === 'regularly') score -= 10;
  else if (p.alcohol === 'occasionally') score -= 3;

  const bmi =
    p.weight && p.height
      ? p.weight / ((p.height / 100) * (p.height / 100))
      : null;
  if (bmi) {
    if (bmi >= 18.5 && bmi <= 24.9) score += 7;
    else if (bmi >= 25 && bmi <= 29.9) score += 2;
    else score -= 5;
  }
  return clamp(score);
}

export function scoreEducation(p: UserProfile): number {
  let score = 30;
  const eduMap: Record<string, number> = {
    'high-school': 10,
    bachelor: 20,
    master: 28,
    phd: 35,
  };
  score += eduMap[p.highestEducation ?? ''] ?? 0;
  score += Math.min((p.booksPerMonth ?? 0) * 5, 15);
  score += Math.min((p.onlineCourses ?? 0) * 3, 10);
  score += Math.min(((p.languagesSpoken ?? 1) - 1) * 5, 10);
  return clamp(score);
}

export function scoreFinance(p: UserProfile): number {
  let score = 30;
  const incomeMap: Record<string, number> = {
    'under-20k': 5,
    '20k-40k': 10,
    '40k-70k': 18,
    '70k-100k': 25,
    'over-100k': 32,
  };
  score += incomeMap[p.incomeRange ?? ''] ?? 0;

  const savingsMap: Record<string, number> = {
    none: 0,
    'under-5k': 4,
    '5k-20k': 8,
    '20k-50k': 14,
    'over-50k': 20,
  };
  score += savingsMap[p.savingsAmount ?? ''] ?? 0;

  const debtMap: Record<string, number> = {
    none: 8,
    'under-10k': 4,
    '10k-50k': 0,
    'over-50k': -8,
  };
  score += debtMap[p.debtAmount ?? ''] ?? 0;

  const investMap: Record<string, number> = {
    none: 0,
    beginner: 4,
    intermediate: 8,
    advanced: 14,
  };
  score += investMap[p.investingExperience ?? ''] ?? 0;
  return clamp(score);
}

export function scoreLifestyle(p: UserProfile): number {
  let score = 40;
  score += Math.min((p.hobbies?.length ?? 0) * 5, 20);
  score += Math.min((p.creativeActivities ?? 0) * 4, 16);
  score += Math.min((p.outdoorActivities ?? 0) * 3, 12);
  score += Math.min((p.personalProjects ?? 0) * 5, 12);
  return clamp(score);
}

export function scoreSocial(p: UserProfile): number {
  let score = 30;
  score += Math.min((p.closeFriends ?? 0) * 5, 20);
  score += Math.min((p.familySupport ?? 5) * 2, 14);
  score += Math.min((p.communityInvolvement ?? 0) * 4, 16);
  score -= Math.min((p.toxicInfluences ?? 0) * 8, 20);
  return clamp(score);
}

// ─── Composite Score ──────────────────────────────────────────────────────────

export function computeWorthScore(scores: CategoryScores): number {
  return (
    scores.health * 0.25 +
    scores.education * 0.2 +
    scores.finance * 0.2 +
    scores.lifestyle * 0.2 +
    scores.social * 0.15
  );
}

export function scoreToCoins(score: number): number {
  return Math.round(score * 100);
}

export function getTier(coins: number): UserTier {
  if (coins >= 15001) return 'Legend';
  if (coins >= 10001) return 'Leader';
  if (coins >= 8001) return 'Strong';
  if (coins >= 6001) return 'Achiever';
  if (coins >= 4001) return 'Builder';
  if (coins >= 2001) return 'Explorer';
  return 'Seed';
}

// ─── Full snapshot from profile ───────────────────────────────────────────────

export function computeSnapshot(profile: UserProfile): Omit<WorthSnapshot, 'id' | 'timestamp'> {
  const scores: CategoryScores = {
    health: scoreHealth(profile),
    education: scoreEducation(profile),
    finance: scoreFinance(profile),
    lifestyle: scoreLifestyle(profile),
    social: scoreSocial(profile),
  };
  const totalScore = computeWorthScore(scores);
  const worthCoins = scoreToCoins(totalScore);
  return { ...scores, totalScore, worthCoins };
}

export function computeDelta(current: number, previous: number): number {
  return current - previous;
}

// ─── Helper ───────────────────────────────────────────────────────────────────

function clamp(n: number): number {
  return Math.min(100, Math.max(0, Math.round(n)));
}
