export type PartType = 'PART_1' | 'PART_2';

export interface Part1Topic {
  id: string;
  topicTitle: string;
  subtitle?: string;
  tags: string[];
  questions: string[];
  frequency: 'HIGH' | 'CORE' | 'PREDICTED_2026';
  isQuarterlyForecast: boolean;
  source?: string;
}

export interface Part2Topic {
  id: string;
  topicTitle: string;
  cueCard: {
    prompt: string;
    points: string[];
  };
  tags: string[];
  part3Questions: string[];
  vocabularyHints?: string[];
  frequency: 'HIGH' | 'CORE' | 'PREDICTED_2026';
  isQuarterlyForecast: boolean;
  source?: string;
}

export interface SavedQuestion {
  id: string;
  part: PartType;
  topicTitle: string;
  tags: string[];
  questions: string[]; // For Part 1, all questions; For Part 2, the prompt + bullet points
  cuePrompt?: string;
  cuePoints?: string[];
  part3Questions?: string[];
  savedAt: number;
  notes?: string;
  practicedCount: number;
  lastPracticed?: number;
  isQuarterlyForecast?: boolean;
  source?: string;
}

export interface RollHistoryItem {
  id: string;
  part: PartType;
  topicTitle: string;
  timestamp: number;
}

export type LcdColorTheme = 'AMBER' | 'GREEN' | 'MONO';

export type UserRole = 'admin' | 'student';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
}

export interface AudioRecordingItem {
  id: string;
  blobUrl?: string; // in local memory (URL.createObjectURL)
  fileName: string;
  mimeType: string;
  durationSeconds: number;
  createdAt: number;
  topicTitle: string;
  part: PartType;
  // Google Drive upload info
  driveFileId?: string;
  driveWebViewLink?: string;
  driveFolderId?: string;
  uploadedAt?: number;
  userEmail?: string;
  userName?: string;
  userId?: string;
  // Shared with admin status
  isSharedWithAdmin?: boolean;
}
