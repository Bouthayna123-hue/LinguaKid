export type UserRole = 'Child' | 'Admin';
export type AccountStatus = 'Active' | 'Inactive';

export interface ThemeAnswerRecord {
  questionId: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  answeredAt: number;
}

export interface ThemeQuizProgress {
  sessionId: string;
  userId: number;
  themeId: string;
  questionIds: string[];
  answers: ThemeAnswerRecord[];
  score: number;
  startedAt: number;
  updatedAt: number;
  completed: boolean;
}

export interface QuizHistoryEntry {
  quizId: string;
  userId: number;
  themeId: string;
  themeName: string;
  score: number;
  correctAnswers: number;
  incorrectAnswers: number;
  percentage: number;
  stars: number;
  completedAt: number;
  answers?: unknown[];
}

export interface AdminUser {
  id: number;
  name: string;
  firstName?: string;
  lastName?: string;
  username?: string;
  email: string;
  password: string;
  age?: number;
  avatar?: string;
  role: UserRole;
  registeredAt: string;
  status: AccountStatus;
  quizHistory: QuizHistoryEntry[];
  quizProgress?: Record<string, ThemeQuizProgress>;
}

export interface AdminTheme {
  id: string;
  name: string;
  icon: string;
  description: string;
  questionCount: number;
  status: AccountStatus;
}

export interface AdminQuestion {
  id: number;
  themeId: string;
  image: string;
  frenchWord: string;
  arabicWord: string;
  englishWord: string;
  questionLanguage: 'fr' | 'ar' | 'en';
  targetLanguage: 'fr' | 'ar' | 'en';
  options: string[];
  correctAnswer: string;
}
