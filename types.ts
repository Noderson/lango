
export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN'
}

export interface AdminPermissions {
  canCreateContent: boolean;
  canEditContent: boolean;
  canDeleteContent: boolean;
  canViewReports: boolean;
  canManageUsers: boolean;
}

export interface User {
  id: string;
  name: string;
  surname?: string;
  email: string;
  avatar: string;
  role: UserRole;
  gender?: 'M' | 'F' | 'OTHER';
  streakDays: number;
  lessonsCompleted: number;
  totalMinutes: number;
  birthDate?: string;
  nativeLanguage?: 'pt' | 'ht';
  targetLanguage?: 'pt' | 'ht';
  
  // Security & Admin fields
  recoveryEmail?: string;
  permissions?: AdminPermissions;
  isBlockedFromPromotion?: boolean;
}

export type QuizType = 'MULTIPLE_CHOICE' | 'FILL_BLANK' | 'WRITING';

export interface Quiz {
  id: string;
  type: QuizType;
  question: string;
  options?: string[];
  correctAnswer: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  youtubeId: string;
  content: string;
  vocabulary: { term: string; translation: string; pronunciation: string }[];
  isCompleted: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  videoId?: string;
  quizzes?: Quiz[];
  lessons: Lesson[];
}

export interface PronunciationResult {
  score: number;
  feedback: string;
  phoneticTips: string;
}

export interface LogEntry {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  user: string; // Who performed the action
  userEmail: string; // Email of who performed
  targetUser?: string; // Who was affected
  severity?: 'INFO' | 'WARNING' | 'CRITICAL';
}

// --- FEED & POLLS TYPES ---

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  imageUrl?: string;
  caption: string;
  timestamp: string; // ISO String
  likes: number;
  likedBy: string[]; // Array of User IDs who liked
  comments: Comment[];
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  title: string;
  options: PollOption[];
  votedUserIds: string[]; // To track who voted (1 vote per user)
  timestamp: string;
}
