export interface Child {
  id: number;
  name: string;
  avatar: string;
  gradeLevel: number;
  totalStars: number;
}

export interface CreateChild {
  name: string;
  avatar: string;
  gradeLevel: number;
}
