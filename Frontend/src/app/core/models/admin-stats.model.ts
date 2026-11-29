export interface GradePopulation {
  gradeLevel: number;
  childCount: number;
}

export interface TopQuestionStat {
  textEn: string;
  textFr: string;
  correct: number;
  attempts: number;
  successRate: number;
}

export interface AdminOverviewStats {
  childCount: number;
  totalAttempts: number;
  successRate: number;
  mostPopulatedGrade: number | null;
  childrenInMostPopulatedGrade: number;
  childrenByGrade: GradePopulation[];
  mostCorrectQuestion: TopQuestionStat | null;
  mostCorrectQuestions: TopQuestionStat[];
}

export interface AdminParent {
  id: number;
  name: string;
  email: string;
  children: {
    id: number;
    name: string;
    avatar: string;
    gradeLevel: number;
    totalStars: number;
  }[];
}
