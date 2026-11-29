export type QuizLanguage = 'fr' | 'ar' | 'en';

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  themeId: string;
  emoji: string;
  imageUrl?: string;
  frenchWord: string;
  arabicWord: string;
  englishWord: string;
  questionLanguage: QuizLanguage;
  questionText: string;
  correctAnswerId: string;
  options: QuizOption[];
}

export interface AnswerReview {
  questionId: string;
  emoji: string;
  questionText: string;
  selectedAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  frenchWord: string;
  arabicWord: string;
  englishWord: string;
}

export interface QuizResult {
  quizId?: string;
  levelId?: number;
  userId?: number;
  themeId: string;
  themeName: string;
  themeIcon: string;
  score: number;
  correctAnswers: number;
  incorrectAnswers: number;
  percentage: number;
  stars: number;
  answers: AnswerReview[];
  completedAt: number;
}
