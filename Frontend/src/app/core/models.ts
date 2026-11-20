export interface ChildProfile {
  firstName: string;
  avatar: string;
  totalPoints: number;
  gamesPlayed: number;
  correctAnswers: number;
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}
