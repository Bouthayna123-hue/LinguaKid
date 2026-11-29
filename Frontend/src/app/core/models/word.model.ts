export interface Word {
  id: number;
  textFr: string;
  textEn: string;
  imageUrl: string;
  categoryId?: number;
  difficulty?: number;
}

export interface SaveWord {
  categoryId: number;
  textFr: string;
  textEn: string;
  imageUrl: string;
  difficulty: number;
}
