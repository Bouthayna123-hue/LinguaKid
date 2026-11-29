export interface GameStat {
  gameType: string;
  attempts: number;
  successRate: number;
}

export interface DayActivity {
  day: string;
  attempts: number;
}

export interface ChildStats {
  childId: number;
  name: string;
  totalStars: number;
  sessionsPlayed: number;
  totalAttempts: number;
  successRate: number;
  wordsLearned: number;
  byGame: GameStat[];
  activity: DayActivity[];
}
