export interface Level {
  id: number;
  order: number;
  title: string;
  gameType: string;
  wordCount: number;
  passScore: number;
  unlocked: boolean;
  completed: boolean;
  stars: number;
}

export interface LevelSummary {
  id: number;
  order: number;
  gradeLevel: number;
  title: string;
  gameType: string;
  wordCount: number;
  passScore: number;
}

export interface SaveLevel {
  title: string;
  gradeLevel: number;
  gameType: string;
  passScore: number;
  questions: LevelQuestionDraft[];
  order?: number;
}

export interface LevelQuestionDraft {
  textFr: string;
  textEn: string;
  imageUrl: string;
  difficulty: number;
}

export interface Category {
  id: number;
  name: string;
}

export interface SaveCategory {
  name: string;
}
