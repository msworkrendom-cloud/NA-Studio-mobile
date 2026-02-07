export type UserRole = 'admin' | 'employee';

export interface User {
  username: string;
  password: string;
  role: UserRole;
}

export interface CustomFilter {
  id: string;
  name: string;
  prompt: string;
}

export interface ProcessingState {
  isProcessing: boolean;
  error: string | null;
  processedImage: string | null;
}