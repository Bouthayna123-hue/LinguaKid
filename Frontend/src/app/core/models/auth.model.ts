export type UserRole = 'Parent' | 'Admin';

export interface AuthResponse {
  role: UserRole;
  parentId: number | null;
  name: string;
  email: string;
}

export interface RegisterParent {
  name: string;
  email: string;
  password: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}
