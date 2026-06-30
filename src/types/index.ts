export type UserTier =
  | 'Seed'
  | 'Explorer'
  | 'Builder'
  | 'Achiever'
  | 'Strong'
  | 'Leader'
  | 'Legend';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  createdAt: string;
  // personal
  age?: number;
  country?: string;
  gender?: string;
  // health
  weight?: number;
  height?: number;
  gymFrequency?: number;
  runningFrequency?: number;
  sportsFrequency?: number;
  sleepDuration?: number;
  smoking?: boolean;
  alcohol?: 'none' | 'occasionally' | 'regularly';
  // education
  highestEducation?: string;
  currentEducation?: string;
  booksPerMonth?: number;
  onlineCourses?: number;
  languagesSpoken?: number;
  // finance
  employmentStatus?: string;
  incomeRange?: string;
  savingsAmount?: string;
  debtAmount?: string;
  investingExperience?: string;
  // lifestyle
  hobbies?: string[];
  creativeActivities?: number;
  outdoorActivities?: number;
  personalProjects?: number;
  // social
  closeFriends?: number;
  familySupport?: number;
  communityInvolvement?: number;
  toxicInfluences?: number;
  // stats
  worthCoins?: number;
  worthScore?: number;
  currentLevel?: UserTier;
  streakDays?: number;
  onboardingComplete?: boolean;
}

export interface CategoryScores {
  health: number;
  education: number;
  finance: number;
  lifestyle: number;
  social: number;
}

export interface WorthSnapshot {
  id?: string;
  health: number;
  education: number;
  finance: number;
  lifestyle: number;
  social: number;
  totalScore: number;
  worthCoins: number;
  timestamp?: string;
}

export interface Mission {
  id?: string;
  title: string;
  description: string;
  category: keyof CategoryScores;
  reward: number;
  completed: boolean;
  completedAt?: string;
  date: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
}
